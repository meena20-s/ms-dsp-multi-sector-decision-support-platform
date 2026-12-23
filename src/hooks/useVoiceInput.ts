/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, useCallback } from 'react';
import { extractParametersFromTranscript } from '../utils/fuzzyMatch';

export interface ExtractedVoiceData {
  village: string | null;
  sector: string | null;
  budget_lakhs: number | null;
  financial_year: string | null;
  detected_language?: 'kn-IN' | 'hi-IN' | 'en-IN' | string | null;
  spoken_summary?: string | null;
}

export interface UseVoiceInputReturn {
  isRecording: boolean;
  isProcessing: boolean;
  error: string | null;
  extractedData: ExtractedVoiceData | null;
  detectedLanguage: string | null;
  startRecording: () => Promise<void>;
  stopRecording: () => void;
  speakFeedback: (text: string, langCode?: string) => void;
  clearError: () => void;
}

export function useVoiceInput(
  onSuccess?: (data: ExtractedVoiceData) => void
): UseVoiceInputReturn {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [extractedData, setExtractedData] = useState<ExtractedVoiceData | null>(null);
  const [detectedLanguage, setDetectedLanguage] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const speechRecognitionRef = useRef<any>(null);
  const localTranscriptRef = useRef<string>('');

  // Helper to convert Blob to base64 string
  const blobToBase64 = (blob: Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        const base64 = result.split(',')[1];
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  };

  // Text-to-speech helper with voice selection
  const speakFeedback = useCallback((text: string, langCode: string = 'en-IN') => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }

    try {
      window.speechSynthesis.cancel(); // Stop previous utterances

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.95;
      utterance.pitch = 1.0;

      const setVoiceAndSpeak = () => {
        const voices = window.speechSynthesis.getVoices();
        const normalizedTarget = langCode.toLowerCase().replace('_', '-');
        const langPrefix = normalizedTarget.slice(0, 2);

        // Find voice preference: exact match -> language prefix match -> en-IN -> en-US -> first available
        const matchedVoice =
          voices.find(v => v.lang.toLowerCase().replace('_', '-') === normalizedTarget) ||
          voices.find(v => v.lang.toLowerCase().replace('_', '-').startsWith(langPrefix)) ||
          voices.find(v => v.lang.toLowerCase().replace('_', '-') === 'en-in') ||
          voices.find(v => v.lang.toLowerCase().startsWith('en')) ||
          voices[0];

        if (matchedVoice) {
          utterance.voice = matchedVoice;
          utterance.lang = matchedVoice.lang;
        } else {
          utterance.lang = langCode;
        }

        window.speechSynthesis.speak(utterance);
      };

      const voices = window.speechSynthesis.getVoices();
      if (voices.length > 0) {
        setVoiceAndSpeak();
      } else {
        window.speechSynthesis.onvoiceschanged = () => {
          setVoiceAndSpeak();
          window.speechSynthesis.onvoiceschanged = null;
        };
        // Fallback speak in case onvoiceschanged does not fire
        setTimeout(() => {
          if (!window.speechSynthesis.speaking) {
            window.speechSynthesis.speak(utterance);
          }
        }, 150);
      }
    } catch (e) {
      console.warn('Speech synthesis failed:', e);
    }
  }, []);

  const processAudioWithServer = async (audioBlob: Blob, mimeType: string) => {
    setIsProcessing(true);
    setError(null);

    const base64Data = await blobToBase64(audioBlob);

    let extracted: ExtractedVoiceData | null = null;
    let lastErrorMessage = '';
    let lastErrorStatus = 0;

    try {
      const response = await fetch('/api/voice/extract', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          audioBase64: base64Data,
          mimeType: mimeType || 'audio/webm',
        }),
      });

      const payload = await response.json().catch(() => ({}));

      if (response.ok && payload?.extracted) {
        extracted = payload.extracted as ExtractedVoiceData;
      } else {
        lastErrorStatus = response.status;
        lastErrorMessage = payload?.error || `Server responded with status ${response.status}`;
      }
    } catch (err: any) {
      lastErrorMessage = err?.message || 'Network error calling voice extraction API';
    }

    // If AI extraction encountered high demand or failed, attempt local browser transcript fallback
    if (!extracted && localTranscriptRef.current.trim().length > 0) {
      const localResult = extractParametersFromTranscript(localTranscriptRef.current);
      if (localResult.village || localResult.sector || localResult.budget_lakhs || localResult.financial_year) {
        extracted = localResult;
      }
    }

    if (extracted) {
      setExtractedData(extracted);
      const lang = extracted.detected_language || 'en-IN';
      setDetectedLanguage(lang);
      if (onSuccess) {
        onSuccess(extracted);
      }
      setIsProcessing(false);
      return;
    }

    // Surface clear error messages to the user
    setIsProcessing(false);
    if (
      lastErrorStatus === 403 ||
      lastErrorStatus === 400 ||
      lastErrorMessage.includes('PERMISSION_DENIED') ||
      lastErrorMessage.includes('API_KEY_INVALID') ||
      lastErrorMessage.includes('API key')
    ) {
      setError('Voice recognition could not authenticate with the AI service. Please verify your API key in Settings > Secrets, or enter parameters manually.');
    } else if (
      lastErrorStatus === 503 ||
      lastErrorStatus === 429 ||
      lastErrorMessage.includes('503') ||
      lastErrorMessage.includes('high demand') ||
      lastErrorMessage.includes('UNAVAILABLE') ||
      lastErrorMessage.includes('RESOURCE_EXHAUSTED') ||
      lastErrorMessage.includes('429')
    ) {
      setError('The AI voice recognition service is currently experiencing temporary high demand. Please speak again in a moment, or select parameters using the form fields below.');
    } else {
      setError('Could not detect simulation parameters from audio. Please speak clearly (e.g., "Village Gubbi, Sector Solar Microgrids, Budget 40 Lakhs") or enter manually.');
    }
  };

  const startRecording = async () => {
    setError(null);
    setExtractedData(null);
    localTranscriptRef.current = '';

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setError('Microphone access is not supported by your browser.');
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });

      streamRef.current = stream;
      audioChunksRef.current = [];

      let mimeType = 'audio/webm';
      if (typeof MediaRecorder !== 'undefined') {
        if (MediaRecorder.isTypeSupported('audio/webm;codecs=opus')) {
          mimeType = 'audio/webm;codecs=opus';
        } else if (MediaRecorder.isTypeSupported('audio/webm')) {
          mimeType = 'audio/webm';
        } else if (MediaRecorder.isTypeSupported('audio/mp4')) {
          mimeType = 'audio/mp4';
        } else if (MediaRecorder.isTypeSupported('audio/ogg')) {
          mimeType = 'audio/ogg';
        }
      }

      const recorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event: BlobEvent) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = async () => {
        // Stop speech recognition if running
        if (speechRecognitionRef.current) {
          try {
            speechRecognitionRef.current.stop();
          } catch (e) {
            // Ignore
          }
        }

        // Stop all audio tracks
        if (streamRef.current) {
          streamRef.current.getTracks().forEach(track => track.stop());
          streamRef.current = null;
        }

        const audioBlob = new Blob(audioChunksRef.current, { type: mimeType });
        if (audioBlob.size < 400 && !localTranscriptRef.current) {
          setError('Recording was too short or silent. Please try speaking again.');
          return;
        }

        await processAudioWithServer(audioBlob, mimeType);
      };

      // Also start browser speech recognition in parallel as a live resilient fallback
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        try {
          const recognition = new SpeechRecognition();
          recognition.continuous = true;
          recognition.interimResults = true;
          recognition.lang = 'en-IN';

          recognition.onresult = (event: any) => {
            let current = '';
            for (let i = 0; i < event.results.length; i++) {
              current += event.results[i][0].transcript + ' ';
            }
            localTranscriptRef.current = current;
          };

          recognition.onerror = () => {
            // Silently ignore browser recognition errors as it is a fallback
          };

          recognition.start();
          speechRecognitionRef.current = recognition;
        } catch (e) {
          // Ignore SpeechRecognition startup error
        }
      }

      recorder.start();
      setIsRecording(true);
    } catch (err: any) {
      console.error('Microphone permission error:', err);
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setError('Microphone permission denied. Please allow microphone access in browser settings.');
      } else {
        setError(`Unable to access microphone: ${err.message || 'Unknown error'}`);
      }
      setIsRecording(false);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      try {
        mediaRecorderRef.current.stop();
      } catch (e) {
        console.warn('Error stopping MediaRecorder:', e);
      }
      setIsRecording(false);
    }
  };

  const clearError = () => {
    setError(null);
  };

  return {
    isRecording,
    isProcessing,
    error,
    extractedData,
    detectedLanguage,
    startRecording,
    stopRecording,
    speakFeedback,
    clearError,
  };
}

