import React from 'react';
import { Line, Bar, Radar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  RadarController,
  Filler,
  Tooltip,
  Legend,
} from 'chart.js';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  RadarController,
  Filler,
  Tooltip,
  Legend
);

interface GreeksHistoryEntry {
  date: Date;
  theta: number;
  gamma: number;
  vega: number;
  rho: number;
  daysToExpiration: number;
}

interface GreeksChartsProps {
  greeksHistory: GreeksHistoryEntry[];
  currentTheta: number;
  currentGamma: number;
  currentVega: number;
  currentRho: number;
  thetaScore: number;
  gammaScore: number;
  vegaScore: number;
}

export function GreeksCharts({
  greeksHistory,
  currentTheta,
  currentGamma,
  currentVega,
  currentRho,
  thetaScore,
  gammaScore,
  vegaScore,
}: GreeksChartsProps) {
  // تحضير بيانات الرسم البياني التاريخي
  const historicalDates = greeksHistory.map((entry) =>
    new Date(entry.date).toLocaleDateString('ar-SA')
  );

  const thetaData = greeksHistory.map((entry) => entry.theta);
  const gammaData = greeksHistory.map((entry) => entry.gamma);
  const vegaData = greeksHistory.map((entry) => entry.vega);

  // رسم بياني للتطور التاريخي
  const historicalChartData = {
    labels: historicalDates,
    datasets: [
      {
        label: 'Theta (تضاؤل الوقت)',
        data: thetaData,
        borderColor: '#f59e0b',
        backgroundColor: 'rgba(245, 158, 11, 0.1)',
        tension: 0.4,
        fill: true,
      },
      {
        label: 'Gamma (سرعة الدلتا)',
        data: gammaData,
        borderColor: '#3b82f6',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.4,
        fill: true,
      },
      {
        label: 'Vega (حساسية IV)',
        data: vegaData,
        borderColor: '#a855f7',
        backgroundColor: 'rgba(168, 85, 247, 0.1)',
        tension: 0.4,
        fill: true,
      },
    ],
  };

  const historicalChartOptions = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: {
        labels: {
          color: '#9ca3af',
        },
      },
    },
    scales: {
      y: {
        ticks: {
          color: '#9ca3af',
        },
        grid: {
          color: 'rgba(107, 114, 128, 0.1)',
        },
      },
      x: {
        ticks: {
          color: '#9ca3af',
        },
        grid: {
          color: 'rgba(107, 114, 128, 0.1)',
        },
      },
    },
  };

  // رسم بياني للدرجات الحالية
  const scoresChartData = {
    labels: ['Theta', 'Gamma', 'Vega'],
    datasets: [
      {
        label: 'الدرجات الحالية (0-100)',
        data: [thetaScore, gammaScore, vegaScore],
        backgroundColor: [
          'rgba(245, 158, 11, 0.6)',
          'rgba(59, 130, 246, 0.6)',
          'rgba(168, 85, 247, 0.6)',
        ],
        borderColor: ['#f59e0b', '#3b82f6', '#a855f7'],
        borderWidth: 2,
      },
    ],
  };

  const scoresChartOptions = {
    responsive: true,
    maintainAspectRatio: true,
    indexAxis: 'y' as const,
    plugins: {
      legend: {
        labels: {
          color: '#9ca3af',
        },
      },
    },
    scales: {
      x: {
        max: 100,
        ticks: {
          color: '#9ca3af',
        },
        grid: {
          color: 'rgba(107, 114, 128, 0.1)',
        },
      },
      y: {
        ticks: {
          color: '#9ca3af',
        },
        grid: {
          color: 'rgba(107, 114, 128, 0.1)',
        },
      },
    },
  };

  // رسم بياني رادار للمقارنة
  const radarChartData = {
    labels: ['Theta', 'Gamma', 'Vega'],
    datasets: [
      {
        label: 'الدرجات الحالية',
        data: [thetaScore, gammaScore, vegaScore],
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.2)',
        borderWidth: 2,
        pointBackgroundColor: '#10b981',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
      },
      {
        label: 'الهدف المثالي',
        data: [80, 80, 80],
        borderColor: '#6b7280',
        backgroundColor: 'rgba(107, 114, 128, 0.1)',
        borderWidth: 1,
        borderDash: [5, 5],
        pointBackgroundColor: '#6b7280',
        pointBorderColor: '#fff',
        pointBorderWidth: 1,
      },
    ],
  };

  const radarChartOptions = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: {
        labels: {
          color: '#9ca3af',
        },
      },
    },
    scales: {
      r: {
        max: 100,
        ticks: {
          color: '#9ca3af',
          stepSize: 20,
        },
        grid: {
          color: 'rgba(107, 114, 128, 0.2)',
        },
      },
    },
  };

  return (
    <div className="space-y-6">
      {/* رسم بياني رادار */}
      <Card className="trading-card bg-gradient-to-r from-slate-800 to-slate-900 border-slate-700">
        <CardHeader>
          <CardTitle>📊 مقارنة الدرجات (Radar Chart)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-80 w-full">
            <Radar data={radarChartData} options={radarChartOptions} />
          </div>
        </CardContent>
      </Card>

      {/* رسم بياني للدرجات */}
      <Card className="trading-card bg-gradient-to-r from-slate-800 to-slate-900 border-slate-700">
        <CardHeader>
          <CardTitle>📈 الدرجات الحالية</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64 w-full">
            <Bar data={scoresChartData} options={scoresChartOptions} />
          </div>
        </CardContent>
      </Card>

      {/* رسم بياني التاريخي */}
      {greeksHistory && greeksHistory.length > 1 && (
        <Card className="trading-card bg-gradient-to-r from-slate-800 to-slate-900 border-slate-700">
          <CardHeader>
            <CardTitle>📉 التطور التاريخي لمعايير اليونانيات</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80 w-full">
              <Line data={historicalChartData} options={historicalChartOptions} />
            </div>
          </CardContent>
        </Card>
      )}

      {/* ملخص القيم الحالية */}
      <Card className="trading-card bg-gradient-to-r from-slate-800 to-slate-900 border-slate-700">
        <CardHeader>
          <CardTitle>📋 ملخص القيم الحالية</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-3 bg-slate-800 rounded-lg border border-amber-500/30">
              <div className="text-sm text-muted-foreground mb-1">Theta</div>
              <div className="text-lg font-bold text-amber-400">
                {currentTheta.toFixed(4)}
              </div>
              <div className="text-xs text-muted-foreground">تغير يومي</div>
            </div>
            <div className="p-3 bg-slate-800 rounded-lg border border-blue-500/30">
              <div className="text-sm text-muted-foreground mb-1">Gamma</div>
              <div className="text-lg font-bold text-blue-400">
                {currentGamma.toFixed(4)}
              </div>
              <div className="text-xs text-muted-foreground">تسارع الدلتا</div>
            </div>
            <div className="p-3 bg-slate-800 rounded-lg border border-purple-500/30">
              <div className="text-sm text-muted-foreground mb-1">Vega</div>
              <div className="text-lg font-bold text-purple-400">
                {currentVega.toFixed(4)}
              </div>
              <div className="text-xs text-muted-foreground">لكل 1% IV</div>
            </div>
            <div className="p-3 bg-slate-800 rounded-lg border border-cyan-500/30">
              <div className="text-sm text-muted-foreground mb-1">Rho</div>
              <div className="text-lg font-bold text-cyan-400">
                {currentRho.toFixed(4)}
              </div>
              <div className="text-xs text-muted-foreground">حساسية الفائدة</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
