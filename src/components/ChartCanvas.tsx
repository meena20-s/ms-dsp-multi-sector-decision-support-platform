/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef } from 'react';
import {
  Chart,
  BarController,
  BarElement,
  LineController,
  LineElement,
  PointElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
  Filler,
  ChartConfiguration,
  ChartType,
} from 'chart.js';

Chart.register(
  BarController,
  BarElement,
  LineController,
  LineElement,
  PointElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
  Filler
);

interface ChartCanvasProps<T extends ChartType = ChartType> {
  config: ChartConfiguration<T>;
  className?: string;
  onChartReady?: (chart: Chart<T> | null) => void;
}

export function ChartCanvas<T extends ChartType = ChartType>({
  config,
  className = 'w-full h-full',
  onChartReady,
}: ChartCanvasProps<T>) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartInstanceRef = useRef<Chart<T> | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (chartInstanceRef.current) {
      chartInstanceRef.current.destroy();
    }

    const chart = new Chart(canvas, config);
    chartInstanceRef.current = chart;
    if (onChartReady) {
      onChartReady(chart);
    }

    return () => {
      chart.destroy();
      chartInstanceRef.current = null;
      if (onChartReady) {
        onChartReady(null);
      }
    };
  }, [config, onChartReady]);

  return (
    <div className={className}>
      <canvas ref={canvasRef} />
    </div>
  );
}
