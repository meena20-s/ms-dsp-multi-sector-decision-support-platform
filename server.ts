/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';
import { villages } from './src/data/villages.ts';
import {
  getDb,
  getAllVillagesFromDb,
  getVillageByIdFromDb,
  getBenefitRegistryFromDb,
  logBundleSimulation,
  getOverlapsBySimId,
  getRecentBundleSimulations,
} from './serverDb.ts';
import {
  runBundleSimulation,
  runWorkedExample,
  type CorrectionMode,
  type BundleSectorRequest,
} from './src/utils/doubleBenefitEngine.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const CANDIDATE_MODELS = ['gemini-4-hydrogen', 'gemini-3.5-flash-lite'] as const;

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function buildVoiceExtractionSystemInstruction(): string {
  const villageNamesList = villages
    .map((v) => `${v.name} (${v.district} district, ${v.panchayat})`)
    .join(', ');

  return `You are a voice assistant for a Karnataka rural infrastructure SROI simulation form.
The user speaks in Kannada (ಕನ್ನಡ), Hindi (हिंदी), English, or code-switched / mixed language.
Your job is to extract 4 form fields from their speech:
1. "village": One of the Karnataka Gram Panchayats / villages in the directory: ${villageNamesList}. If the user mentions a village in Kannada, Hindi, or English, extract the closest standard English name from this list.
2. "sector": Intervention sector (e.g. "Rural Roads", "Drinking Water", "Micro-Irrigation", "Solar Microgrids", "Cold Storage", "Health Centers", "Primary Schools", "Vocational Training", or user-stated sector).
3. "budget_lakhs": Numeric investment budget in ₹ Lakhs (e.g. 50, 25, 100, 200). Convert any spoken Indian denomination (e.g. "50 lakh", "ಐವತ್ತು ಲಕ್ಷ", "पचास लाख", "1 crore" = 100) to number in lakhs. Range is 1 to 500.
4. "financial_year": The financial year string, e.g. "2026-2027", "2025-2026", "2027-2028".

Rules:
- Extract null for any field that was NOT mentioned in the audio.
- Determine the detected_language as "kn-IN" for Kannada, "hi-IN" for Hindi, or "en-IN" for English.
- Provide a brief, natural spoken_summary in the SAME detected language that reads back the extracted fields clearly and invites confirmation (e.g. in English: "Village: Belatur, Sector: Drinking Water, Budget: 50 lakhs, Year: 2026-2027. Say confirm or tap Run Simulation to proceed.", in Kannada: "ಗ್ರಾಮ: ಬೇಲತೂರು, ವಲಯ: ಕುಡಿಯುವ ನೀರು, ಬಜೆಟ್: 50 ಲಕ್ಷ, ವರ್ಷ: 2026-2027. ಮುಂದುವರಿಯಲು ರನ್ ಸಿಮ್ಯುಲೇಶನ್ ಒತ್ತಿರಿ.", or in Hindi: "ग्राम: बेलातूर, क्षेत्र: पेयजल, बजट: 50 लाख, वर्ष: 2026-2027. आगे बढ़ने के लिए रन सिमुलेशन पर टैप करें.").`;
}

async function createAppServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '25mb' }));

  // Initialize SQLite schema & seed village/benefit registries on startup
  getDb();

  // Village Data endpoint (SQLite-backed)
  app.get('/api/villages', (_req, res) => {
    try {
      res.json({ villages: getAllVillagesFromDb() });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to read Village_Data.' });
    }
  });

  // Benefit Registry endpoint (Benefit_Variable, Sector_Benefit_Map, Overlap_Coefficient)
  app.get('/api/benefit-registry', (_req, res) => {
    try {
      res.json(getBenefitRegistryFromDb());
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to read benefit registry.' });
    }
  });

  // Recent bundle simulations from SQLite Simulation_History
  app.get('/api/simulations', (req, res) => {
    try {
      const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 25));
      res.json({ simulations: getRecentBundleSimulations(limit) });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to read Simulation_History.' });
    }
  });

  // Worked example endpoint for verification & academic demos
  app.get('/api/worked-example', (_req, res) => {
    res.json(runWorkedExample());
  });

  // Cross-Sector Double-Benefit Detection & Bundle SROI simulation endpoint
  app.post('/api/simulate-bundle', (req, res) => {
    try {
      const { village_id, sectors, horizon, discount_rate, mode } = req.body ?? {};

      if (!village_id || typeof village_id !== 'string') {
        res.status(400).json({ error: 'village_id is required.' });
        return;
      }

      const village = getVillageByIdFromDb(village_id);
      if (!village) {
        res.status(404).json({ error: `Village not found: ${village_id}` });
        return;
      }

      if (!Array.isArray(sectors) || sectors.length === 0) {
        res.status(400).json({ error: 'sectors must be a non-empty array of { name, investment }.' });
        return;
      }

      const normalizedSectors: BundleSectorRequest[] = sectors
        .map((s: { name?: unknown; investment?: unknown }) => ({
          name: typeof s?.name === 'string' ? s.name.trim() : '',
          investment: Number(s?.investment),
        }))
        .filter((s: BundleSectorRequest) => s.name && Number.isFinite(s.investment) && s.investment > 0);

      if (normalizedSectors.length === 0) {
        res.status(400).json({ error: 'Provide at least one sector with a positive investment.' });
        return;
      }

      const safeMode: CorrectionMode =
        mode === 'coefficient_matrix' ? 'coefficient_matrix' : 'cap_and_prorate';
      const safeHorizon = Number.isFinite(Number(horizon)) ? Number(horizon) : 5;
      const safeDiscountRate = Number.isFinite(Number(discount_rate)) ? Number(discount_rate) : 0.035;

      // Read any configured pairwise overlap coefficients from SQLite
      const registry = getBenefitRegistryFromDb();
      const dbCoefficients = (registry.coefficients as Array<Record<string, unknown>>).map((c) => ({
        sectorA: String(c.sector_a),
        sectorB: String(c.sector_b),
        variable: String(c.variable),
        coefficient: Number(c.coefficient),
      }));

      const result = runBundleSimulation(village, normalizedSectors, {
        horizon: safeHorizon,
        discountRate: safeDiscountRate,
        mode: safeMode,
        coefficients: dbCoefficients,
      });

      const { simId, createdAt } = logBundleSimulation(result);
      res.json({
        ...result,
        simId,
        createdAt,
        // snake_case aliases matching the REST contract
        sim_id: simId,
        per_sector: result.perSector.map((p) => ({
          sector: p.sector,
          investment: p.investment,
          naive_sroi: p.naiveSroi,
          adjusted_sroi: p.adjustedSroi,
          naive_pv: p.naivePv,
          adjusted_pv: p.adjustedPv,
        })),
        bundle_summary: {
          naive_sroi: result.bundle.naiveSroi,
          adjusted_sroi: result.bundle.adjustedSroi,
          inflation_pct: result.bundle.inflationPct,
        },
      });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Bundle simulation failed.' });
    }
  });

  // Stored Overlap_Log rows for a given sim_id
  app.get('/api/overlaps/:simId', (req, res) => {
    try {
      const simId = String(req.params.simId || '').trim();
      if (!simId) {
        res.status(400).json({ error: 'simId is required.' });
        return;
      }
      res.json({ sim_id: simId, overlaps: getOverlapsBySimId(simId) });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to fetch overlap logs.' });
    }
  });

  // Voice parameter extraction endpoint (server-side Gemini API)
  app.post('/api/voice/extract', async (req, res) => {
    const { audioBase64, mimeType } = req.body ?? {};

    if (!audioBase64 || typeof audioBase64 !== 'string') {
      res.status(400).json({ error: 'Missing audioBase64 payload.' });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured on the server. Please check Settings > Secrets.',
        code: 'API_KEY_MISSING',
      });
      return;
    }

    const systemInstruction = buildVoiceExtractionSystemInstruction();
    const safeMimeType =
      typeof mimeType === 'string' && mimeType.trim() ? mimeType.trim() : 'audio/webm';

    let lastError: unknown = null;

    for (const model of CANDIDATE_MODELS) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: [
            {
              inlineData: {
                mimeType: safeMimeType,
                data: audioBase64,
              },
            },
            {
              text: 'Extract the simulation parameters from this voice recording according to the schema.',
            },
          ],
          config: {
            systemInstruction,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                village: { type: Type.STRING, nullable: true },
                sector: { type: Type.STRING, nullable: true },
                budget_lakhs: { type: Type.NUMBER, nullable: true },
                financial_year: { type: Type.STRING, nullable: true },
                detected_language: { type: Type.STRING, nullable: true },
                spoken_summary: { type: Type.STRING, nullable: true },
              },
            },
          },
        });

        const responseText = response.text?.trim();
        if (responseText) {
          const parsed = JSON.parse(responseText) as {
            village?: string | null;
            sector?: string | null;
            budget_lakhs?: number | null;
            financial_year?: string | null;
            detected_language?: string | null;
            spoken_summary?: string | null;
          };

          const hasAny =
            Boolean(parsed.village) ||
            Boolean(parsed.sector) ||
            (parsed.budget_lakhs !== null && parsed.budget_lakhs !== undefined) ||
            Boolean(parsed.financial_year);

          if (hasAny) {
            res.json({ extracted: parsed });
            return;
          }
        }
      } catch (err: unknown) {
        lastError = err;
        const msg = err instanceof Error ? err.message : String(err);
        console.warn(`Gemini model ${model} unavailable or failed:`, msg);
        await new Promise((resolve) => setTimeout(resolve, 400));
      }
    }

    if (lastError) {
      const errObj = lastError as { status?: number; message?: string };
      const errString = errObj?.message || JSON.stringify(lastError);
      const status =
        typeof errObj?.status === 'number' && errObj.status >= 400 && errObj.status < 600
          ? errObj.status
          : errString.includes('503') || errString.includes('UNAVAILABLE')
            ? 503
            : errString.includes('429') || errString.includes('RESOURCE_EXHAUSTED')
              ? 429
              : errString.includes('403') || errString.includes('PERMISSION_DENIED')
                ? 403
                : errString.includes('400') || errString.includes('API_KEY_INVALID')
                  ? 400
                  : 502;

      res.status(status).json({
        error: errString,
      });
      return;
    }

    res.status(422).json({
      error: 'Could not detect simulation parameters from audio.',
    });
  });

  // Project files JSON export endpoint (used by offline extractor in Home)
  app.get('/api/project-files', (_req, res) => {
    const files: Record<string, string> = {};

    const collectFiles = (dir: string) => {
      if (!fs.existsSync(dir)) return;
      const list = fs.readdirSync(dir);
      list.forEach((file) => {
        const fullPath = path.join(dir, file);
        const stat = fs.statSync(fullPath);
        if (stat.isDirectory()) {
          if (file !== 'node_modules' && file !== '.git' && file !== 'dist' && file !== 'public') {
            collectFiles(fullPath);
          }
        } else {
          const relativePath = path.relative(process.cwd(), fullPath).replace(/\\/g, '/');
          files[relativePath] = fs.readFileSync(fullPath, 'utf8');
        }
      });
    };

    const rootFiles = [
      'package.json',
      'tsconfig.json',
      'vite.config.ts',
      'server.ts',
      'serverDb.ts',
      'index.html',
      '.gitignore',
      '.env.example',
    ];
    rootFiles.forEach((file) => {
      const fullPath = path.join(process.cwd(), file);
      if (fs.existsSync(fullPath)) {
        files[file] = fs.readFileSync(fullPath, 'utf8');
      }
    });

    collectFiles(path.join(process.cwd(), 'src'));
    collectFiles(path.join(process.cwd(), 'python_backend'));

    res.setHeader('Access-Control-Allow-Origin', '*');
    res.json(files);
  });

  // Download pre-built project zip archive
  app.get('/api/download-zip', (_req, res) => {
    const zipPath = path.join(process.cwd(), 'public', 'government-karnataka-app.zip');
    const rootZipPath = path.join(process.cwd(), 'government-karnataka-app.zip');
    const targetPath = fs.existsSync(zipPath)
      ? zipPath
      : fs.existsSync(rootZipPath)
        ? rootZipPath
        : null;

    if (!targetPath) {
      res.status(404).send('Zip file not found. Please regenerate or build again.');
      return;
    }

    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', 'attachment; filename="government-karnataka-app.zip"');
    fs.createReadStream(targetPath).pipe(res);
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${port}`);
  });
}

createAppServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
