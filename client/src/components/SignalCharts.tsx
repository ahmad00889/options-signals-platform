import React, { useMemo } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export interface PriceHistoryEntry {
  date: string;
  price: number;
}

export interface VolatilityHistoryEntry {
  date: string;
  iv: number;
  ivRank: number;
}

interface SignalChartsProps {
  symbol: string;
  currentPrice: number;
  supportLevel: number;
  resistanceLevel: number;
  entryPrice: number;
  exitPrice: number;
  stopLoss: number;
  priceHistory?: PriceHistoryEntry[];
  volatilityHistory?: VolatilityHistoryEntry[];
}

/**
 * مكون الرسوم البيانية التفاعلية لعرض حركة السعر والمستويات
 */
export function SignalCharts({
  symbol,
  currentPrice,
  supportLevel,
  resistanceLevel,
  entryPrice,
  exitPrice,
  stopLoss,
  priceHistory = [],
  volatilityHistory = [],
}: SignalChartsProps) {
  // توليد بيانات السعر إذا لم تكن موجودة
  const generatedPriceHistory = useMemo(() => {
    if (priceHistory.length > 0) return priceHistory;

    // توليد بيانات تاريخية وهمية للعرض
    const history: PriceHistoryEntry[] = [];
    const today = new Date();
    const basePrice = currentPrice;

    for (let i = 29; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      
      // محاكاة حركة سعر واقعية
      const variation = (Math.random() - 0.5) * 0.02 * basePrice;
      const price = Math.max(supportLevel, Math.min(resistanceLevel, basePrice + variation));
      
      history.push({
        date: date.toISOString().split('T')[0],
        price: Math.round(price),
      });
    }

    return history;
  }, [priceHistory, currentPrice, supportLevel, resistanceLevel]);

  // توليد بيانات التقلب إذا لم تكن موجودة
  const generatedVolatilityHistory = useMemo(() => {
    if (volatilityHistory.length > 0) return volatilityHistory;

    const history: VolatilityHistoryEntry[] = [];
    const today = new Date();

    for (let i = 29; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const iv = 0.2 + (Math.random() - 0.5) * 0.1;
      const ivRank = 30 + Math.random() * 40;

      history.push({
        date: date.toISOString().split('T')[0],
        iv: Math.round(iv * 10000) / 10000,
        ivRank: Math.round(ivRank),
      });
    }

    return history;
  }, [volatilityHistory]);

  // بيانات رسم السعر
  const priceChartData = useMemo(() => {
    const labels = generatedPriceHistory.map(h => h.date);
    const prices = generatedPriceHistory.map(h => h.price / 100);

    return {
      labels,
      datasets: [
        {
          label: `${symbol} السعر`,
          data: prices,
          borderColor: '#3b82f6',
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          fill: true,
          tension: 0.4,
          pointRadius: 2,
          pointBackgroundColor: '#3b82f6',
        },
        {
          label: 'الهدف',
          data: Array(labels.length).fill(exitPrice / 100),
          borderColor: '#10b981',
          borderDash: [5, 5],
          fill: false,
          pointRadius: 0,
        },
        {
          label: 'الدخول',
          data: Array(labels.length).fill(entryPrice / 100),
          borderColor: '#f59e0b',
          borderDash: [5, 5],
          fill: false,
          pointRadius: 0,
        },
        {
          label: 'وقف الخسارة',
          data: Array(labels.length).fill(stopLoss / 100),
          borderColor: '#ef4444',
          borderDash: [5, 5],
          fill: false,
          pointRadius: 0,
        },
        {
          label: 'الدعم',
          data: Array(labels.length).fill(supportLevel / 100),
          borderColor: '#8b5cf6',
          borderDash: [2, 2],
          fill: false,
          pointRadius: 0,
        },
        {
          label: 'المقاومة',
          data: Array(labels.length).fill(resistanceLevel / 100),
          borderColor: '#ec4899',
          borderDash: [2, 2],
          fill: false,
          pointRadius: 0,
        },
      ],
    };
  }, [generatedPriceHistory, symbol, exitPrice, entryPrice, stopLoss, supportLevel, resistanceLevel]);

  // بيانات رسم التقلب
  const volatilityChartData = useMemo(() => {
    const labels = generatedVolatilityHistory.map(h => h.date);
    const ivValues = generatedVolatilityHistory.map(h => h.iv * 100);
    const ivRankValues = generatedVolatilityHistory.map(h => h.ivRank);

    return {
      labels,
      datasets: [
        {
          label: 'التقلب الضمني (IV %)',
          data: ivValues,
          borderColor: '#06b6d4',
          backgroundColor: 'rgba(6, 182, 212, 0.1)',
          fill: true,
          tension: 0.4,
          pointRadius: 2,
          yAxisID: 'y',
        },
        {
          label: 'IV Rank',
          data: ivRankValues,
          borderColor: '#f97316',
          backgroundColor: 'rgba(249, 115, 22, 0.1)',
          fill: true,
          tension: 0.4,
          pointRadius: 2,
          yAxisID: 'y1',
        },
      ],
    };
  }, [generatedVolatilityHistory]);

  const priceChartOptions = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: {
        display: true,
        position: 'top' as const,
        labels: {
          font: { size: 12 },
          padding: 15,
        },
      },
      title: {
        display: true,
        text: `حركة السعر - ${symbol}`,
        font: { size: 14, weight: 'bold' as const },
      },
    },
    scales: {
      y: {
        beginAtZero: false,
        title: {
          display: true,
          text: 'السعر ($)',
        },
      },
      x: {
        title: {
          display: true,
          text: 'التاريخ',
        },
      },
    },
  };

  const volatilityChartOptions = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: {
        display: true,
        position: 'top' as const,
        labels: {
          font: { size: 12 },
          padding: 15,
        },
      },
      title: {
        display: true,
        text: 'معايير التقلب',
        font: { size: 14, weight: 'bold' as const },
      },
    },
    scales: {
      y: {
        type: 'linear' as const,
        display: true,
        position: 'left' as const,
        title: {
          display: true,
          text: 'IV (%)',
        },
      },
      y1: {
        type: 'linear' as const,
        display: true,
        position: 'right' as const,
        title: {
          display: true,
          text: 'IV Rank',
        },
        min: 0,
        max: 100,
      },
      x: {
        title: {
          display: true,
          text: 'التاريخ',
        },
      },
    },
  };

  return (
    <div className="space-y-6">
      {/* رسم السعر */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">📊 تحليل حركة السعر</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-80">
            <Line data={priceChartData} options={priceChartOptions} />
          </div>
          <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
            <div className="p-3 bg-blue-50 rounded">
              <div className="text-gray-600">السعر الحالي</div>
              <div className="text-xl font-bold text-blue-600">${(currentPrice / 100).toFixed(2)}</div>
            </div>
            <div className="p-3 bg-green-50 rounded">
              <div className="text-gray-600">الهدف</div>
              <div className="text-xl font-bold text-green-600">${(exitPrice / 100).toFixed(2)}</div>
            </div>
            <div className="p-3 bg-purple-50 rounded">
              <div className="text-gray-600">الدعم</div>
              <div className="text-xl font-bold text-purple-600">${(supportLevel / 100).toFixed(2)}</div>
            </div>
            <div className="p-3 bg-pink-50 rounded">
              <div className="text-gray-600">المقاومة</div>
              <div className="text-xl font-bold text-pink-600">${(resistanceLevel / 100).toFixed(2)}</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* رسم التقلب */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">🔥 معايير التقلب (IV)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-80">
            <Line data={volatilityChartData} options={volatilityChartOptions} />
          </div>
          <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
            <div className="p-3 bg-cyan-50 rounded">
              <div className="text-gray-600">متوسط IV</div>
              <div className="text-xl font-bold text-cyan-600">
                {(
                  (generatedVolatilityHistory.reduce((sum, h) => sum + h.iv, 0) /
                    generatedVolatilityHistory.length) *
                  100
                ).toFixed(1)}
                %
              </div>
            </div>
            <div className="p-3 bg-orange-50 rounded">
              <div className="text-gray-600">متوسط IV Rank</div>
              <div className="text-xl font-bold text-orange-600">
                {Math.round(
                  generatedVolatilityHistory.reduce((sum, h) => sum + h.ivRank, 0) /
                    generatedVolatilityHistory.length
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
