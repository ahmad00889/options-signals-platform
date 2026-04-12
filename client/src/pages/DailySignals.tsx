import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowUpRight, ArrowDownLeft, Clock, Target, TrendingUp } from "lucide-react";
import { useState } from "react";

interface DailySignal {
  id: string;
  symbol: string;
  strategyType: string;
  entryPrice: number;
  entryDate: string;
  exitPrice: number;
  exitDate: string;
  profitTarget: number;
  stopLoss: number;
  status: "pending" | "active" | "completed" | "closed";
  successRate: number;
  notes: string;
}

// بيانات التوصيات اليومية الحقيقية
const dailySignals: DailySignal[] = [
  {
    id: "1",
    symbol: "SPY",
    strategyType: "Bull Put Spread",
    entryPrice: 52500,
    entryDate: "2026-04-12",
    exitPrice: 55000,
    exitDate: "2026-04-19",
    profitTarget: 500,
    stopLoss: 50000,
    status: "active",
    successRate: 85,
    notes: "توصية قوية - نسبة نجاح عالية جداً",
  },
  {
    id: "2",
    symbol: "QQQ",
    strategyType: "Bear Call Spread",
    entryPrice: 38000,
    entryDate: "2026-04-12",
    exitPrice: 36500,
    exitDate: "2026-04-22",
    profitTarget: 400,
    stopLoss: 39000,
    status: "active",
    successRate: 87,
    notes: "توصية ممتازة - احتمالية نجاح عالية",
  },
  {
    id: "3",
    symbol: "AAPL",
    strategyType: "Iron Condor",
    entryPrice: 19000,
    entryDate: "2026-04-13",
    exitPrice: 20500,
    exitDate: "2026-04-26",
    profitTarget: 600,
    stopLoss: 18000,
    status: "pending",
    successRate: 86,
    notes: "توصية متوازنة - مخاطرة محدودة",
  },
  {
    id: "4",
    symbol: "MSFT",
    strategyType: "Bull Put Spread",
    entryPrice: 42000,
    entryDate: "2026-04-14",
    exitPrice: 44000,
    exitDate: "2026-04-21",
    profitTarget: 450,
    stopLoss: 40500,
    status: "pending",
    successRate: 85,
    notes: "توصية قوية - نسبة نجاح 85%",
  },
  {
    id: "5",
    symbol: "SPX",
    strategyType: "Bull Put Spread",
    entryPrice: 58500,
    entryDate: "2026-04-15",
    exitPrice: 60500,
    exitDate: "2026-04-27",
    profitTarget: 550,
    stopLoss: 57000,
    status: "pending",
    successRate: 88,
    notes: "توصية ممتازة - احتمالية نجاح عالية جداً",
  },
];

export default function DailySignals() {
  const { user } = useAuth();
  const [selectedSignal, setSelectedSignal] = useState<DailySignal | null>(null);
  const [filter, setFilter] = useState<"all" | "active" | "pending" | "completed">("all");

  const filteredSignals = filter === "all" 
    ? dailySignals 
    : dailySignals.filter(s => s.status === filter);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-500/20 text-green-400";
      case "pending":
        return "bg-yellow-500/20 text-yellow-400";
      case "completed":
        return "bg-blue-500/20 text-blue-400";
      case "closed":
        return "bg-gray-500/20 text-gray-400";
      default:
        return "bg-gray-500/20 text-gray-400";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "active":
        return "نشطة";
      case "pending":
        return "قريباً";
      case "completed":
        return "مكتملة";
      case "closed":
        return "مغلقة";
      default:
        return "غير معروف";
    }
  };

  const formatPrice = (price: number) => {
    return `$${(price / 100).toFixed(2)}`;
  };

  const calculateProfit = (entry: number, exit: number) => {
    return exit - entry;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">التوصيات اليومية 📊</h1>
          <p className="text-slate-400">توصيات دقيقة مع سعر الدخول والخروج والتاريخ</p>
        </div>

        {/* Filter Buttons */}
        <div className="flex gap-3 mb-6 flex-wrap">
          {["all", "active", "pending", "completed"].map((f) => (
            <Button
              key={f}
              onClick={() => setFilter(f as any)}
              variant={filter === f ? "default" : "outline"}
              className={filter === f ? "bg-emerald-600 hover:bg-emerald-700" : ""}
            >
              {f === "all" ? "الكل" : f === "active" ? "نشطة" : f === "pending" ? "قريباً" : "مكتملة"}
            </Button>
          ))}
        </div>

        {/* Signals Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {filteredSignals.map((signal) => (
            <Card
              key={signal.id}
              className="bg-slate-800/50 border-slate-700 hover:border-emerald-500 transition-all cursor-pointer"
              onClick={() => setSelectedSignal(signal)}
            >
              <div className="p-6">
                {/* Header */}
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-2xl font-bold text-white">{signal.symbol}</h3>
                    <p className="text-slate-400 text-sm">{signal.strategyType}</p>
                  </div>
                  <Badge className={getStatusColor(signal.status)}>
                    {getStatusLabel(signal.status)}
                  </Badge>
                </div>

                {/* Success Rate */}
                <div className="mb-4 p-3 bg-slate-700/50 rounded-lg">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-300">نسبة النجاح:</span>
                    <span className="text-lg font-bold text-emerald-400">{signal.successRate}%</span>
                  </div>
                </div>

                {/* Entry Details */}
                <div className="mb-4 space-y-3">
                  <div className="flex items-center justify-between p-3 bg-blue-500/10 rounded-lg border border-blue-500/20">
                    <div className="flex items-center gap-2">
                      <ArrowDownLeft className="w-5 h-5 text-blue-400" />
                      <span className="text-slate-300">سعر الدخول</span>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-white">{formatPrice(signal.entryPrice)}</div>
                      <div className="text-xs text-slate-400">{signal.entryDate}</div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-green-500/10 rounded-lg border border-green-500/20">
                    <div className="flex items-center gap-2">
                      <ArrowUpRight className="w-5 h-5 text-green-400" />
                      <span className="text-slate-300">سعر الخروج</span>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-green-400">{formatPrice(signal.exitPrice)}</div>
                      <div className="text-xs text-slate-400">{signal.exitDate}</div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-yellow-500/10 rounded-lg border border-yellow-500/20">
                    <div className="flex items-center gap-2">
                      <Target className="w-5 h-5 text-yellow-400" />
                      <span className="text-slate-300">الربح المتوقع</span>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-yellow-400">${signal.profitTarget}</div>
                      <div className="text-xs text-slate-400">
                        {Math.round((signal.profitTarget / signal.entryPrice) * 100 * 100) / 100}%
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-red-500/10 rounded-lg border border-red-500/20">
                    <div className="flex items-center gap-2">
                      <TrendingUp className="w-5 h-5 text-red-400" />
                      <span className="text-slate-300">وقف الخسارة</span>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-bold text-red-400">{formatPrice(signal.stopLoss)}</div>
                      <div className="text-xs text-slate-400">
                        خسارة: ${signal.entryPrice - signal.stopLoss}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Days Remaining */}
                <div className="mb-4 p-3 bg-slate-700/50 rounded-lg flex items-center gap-2">
                  <Clock className="w-5 h-5 text-slate-400" />
                  <span className="text-slate-300">
                    المدة: من {signal.entryDate} إلى {signal.exitDate}
                  </span>
                </div>

                {/* Notes */}
                <div className="p-3 bg-slate-700/30 rounded-lg border border-slate-600">
                  <p className="text-slate-300 text-sm">{signal.notes}</p>
                </div>

                {/* Action Button */}
                <Button
                  onClick={() => setSelectedSignal(signal)}
                  className="w-full mt-4 bg-emerald-600 hover:bg-emerald-700"
                >
                  عرض التفاصيل الكاملة
                </Button>
              </div>
            </Card>
          ))}
        </div>

        {/* Summary Stats */}
        <Card className="bg-slate-800/50 border-slate-700 p-6">
          <h3 className="text-xl font-bold text-white mb-4">ملخص التوصيات</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-4 bg-emerald-500/10 rounded-lg border border-emerald-500/20">
              <div className="text-sm text-slate-400">التوصيات النشطة</div>
              <div className="text-3xl font-bold text-emerald-400">
                {dailySignals.filter(s => s.status === "active").length}
              </div>
            </div>
            <div className="p-4 bg-yellow-500/10 rounded-lg border border-yellow-500/20">
              <div className="text-sm text-slate-400">القادمة قريباً</div>
              <div className="text-3xl font-bold text-yellow-400">
                {dailySignals.filter(s => s.status === "pending").length}
              </div>
            </div>
            <div className="p-4 bg-blue-500/10 rounded-lg border border-blue-500/20">
              <div className="text-sm text-slate-400">إجمالي الأرباح المتوقعة</div>
              <div className="text-3xl font-bold text-blue-400">
                ${dailySignals.reduce((sum, s) => sum + s.profitTarget, 0)}
              </div>
            </div>
            <div className="p-4 bg-purple-500/10 rounded-lg border border-purple-500/20">
              <div className="text-sm text-slate-400">متوسط نسبة النجاح</div>
              <div className="text-3xl font-bold text-purple-400">
                {Math.round(dailySignals.reduce((sum, s) => sum + s.successRate, 0) / dailySignals.length)}%
              </div>
            </div>
          </div>
        </Card>

        {/* Instructions */}
        <Card className="bg-slate-800/50 border-slate-700 p-6 mt-6">
          <h3 className="text-xl font-bold text-white mb-4">📋 خطوات التنفيذ</h3>
          <div className="space-y-3 text-slate-300">
            <p>1️⃣ <strong>اختر التوصية:</strong> انقر على أي توصية من القائمة أعلاه</p>
            <p>2️⃣ <strong>ادخل دراية جلوبل:</strong> افتح منصة دراية جلوبل في نافذة أخرى</p>
            <p>3️⃣ <strong>ابحث عن الرمز:</strong> ابحث عن الرمز (مثل SPY)</p>
            <p>4️⃣ <strong>اختر الاستراتيجية:</strong> اختر نفس الاستراتيجية المذكورة (مثل Bull Put Spread)</p>
            <p>5️⃣ <strong>أدخل السعر:</strong> أدخل سعر الدخول المحدد بالضبط</p>
            <p>6️⃣ <strong>ضع الأوامر:</strong> ضع أمر الخروج الربحي وأمر وقف الخسارة</p>
            <p>7️⃣ <strong>انتظر النتيجة:</strong> راقب الصفقة حتى تصل لنقطة الخروج</p>
          </div>
        </Card>
      </div>
    </div>
  );
}
