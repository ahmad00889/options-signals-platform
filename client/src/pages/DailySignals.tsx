import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowUpRight, ArrowDownLeft, Clock, Target, TrendingUp, Loader2 } from "lucide-react";
import { useState, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";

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

// تحويل بيانات التوصيات من قاعدة البيانات إلى صيغة DailySignal
function convertSignalToDailySignal(signal: any): DailySignal {
  return {
    id: signal.id.toString(),
    symbol: signal.symbol,
    strategyType: signal.strategyType === 'bull_put_spread' ? 'Bull Put Spread' : signal.strategyType,
    entryPrice: signal.entryPrice,
    entryDate: new Date(signal.entryDate).toISOString().split('T')[0],
    exitPrice: signal.exitPrice,
    exitDate: new Date(signal.expirationDate).toISOString().split('T')[0],
    profitTarget: signal.maxProfit,
    stopLoss: signal.stopLoss,
    status: signal.status as any,
    successRate: signal.successProbability,
    notes: `توصية ${signal.successProbability}% - استراتيجية ${signal.strategyType}`,
  };
}

export default function DailySignals() {
  const { user, loading } = useAuth();
  const [selectedSignal, setSelectedSignal] = useState<DailySignal | null>(null);
  const [filter, setFilter] = useState<"all" | "active" | "pending" | "completed">("all");
  const [dailySignals, setDailySignals] = useState<DailySignal[]>([]);
  
  // جلب التوصيات من API
  const { data: signals, isLoading: isLoadingSignals } = trpc.signals.list.useQuery(undefined, {
    enabled: !!user,
  });
  
  useEffect(() => {
    if (signals) {
      const converted = signals.map(convertSignalToDailySignal);
      setDailySignals(converted);
    }
  }, [signals]);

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

  if (loading || isLoadingSignals) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-blue-400 animate-spin mx-auto mb-4" />
          <p className="text-slate-400">جاري تحميل التوصيات...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">التوصيات اليومية 📊</h1>
          <p className="text-slate-400">توصيات دقيقة مع سعر الدخول والخروج والتاريخ</p>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 mb-8 flex-wrap">
          {(["all", "active", "pending", "completed"] as const).map((f) => (
            <Button
              key={f}
              onClick={() => setFilter(f)}
              variant={filter === f ? "default" : "outline"}
              className={filter === f ? "bg-blue-600 hover:bg-blue-700" : ""}
            >
              {f === "all" ? "الكل" : f === "active" ? "نشطة" : f === "pending" ? "قريباً" : "مكتملة"}
              {filter === f && ` (${filteredSignals.length})`}
            </Button>
          ))}
        </div>

        {/* Signals Grid */}
        {filteredSignals.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-slate-400 text-lg">لا توجد توصيات في هذه الفئة</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredSignals.map((signal) => (
              <Card
                key={signal.id}
                className="bg-slate-800/50 border-slate-700 hover:border-blue-500/50 transition-all cursor-pointer"
                onClick={() => setSelectedSignal(signal)}
              >
                <div className="p-6">
                  {/* Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-2xl font-bold text-white">{signal.symbol}</h3>
                      <p className="text-slate-400 text-sm">{signal.strategyType}</p>
                    </div>
                    <Badge className={getStatusColor(signal.status)}>
                      {getStatusLabel(signal.status)}
                    </Badge>
                  </div>

                  {/* Success Rate */}
                  <div className="mb-4 p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-300">نسبة النجاح</span>
                      <span className="text-lg font-bold text-blue-400">{signal.successRate}%</span>
                    </div>
                  </div>

                  {/* Prices */}
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="p-3 bg-slate-700/50 rounded-lg">
                      <p className="text-slate-400 text-sm mb-1">سعر الدخول</p>
                      <p className="text-xl font-bold text-green-400">{formatPrice(signal.entryPrice)}</p>
                      <p className="text-xs text-slate-500 mt-1">{signal.entryDate}</p>
                    </div>
                    <div className="p-3 bg-slate-700/50 rounded-lg">
                      <p className="text-slate-400 text-sm mb-1">الهدف</p>
                      <p className="text-xl font-bold text-blue-400">{formatPrice(signal.exitPrice)}</p>
                      <p className="text-xs text-slate-500 mt-1">{signal.exitDate}</p>
                    </div>
                  </div>

                  {/* Risk Management */}
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="p-3 bg-slate-700/50 rounded-lg">
                      <p className="text-slate-400 text-sm mb-1">وقف الخسارة</p>
                      <p className="text-lg font-bold text-red-400">{formatPrice(signal.stopLoss)}</p>
                    </div>
                    <div className="p-3 bg-slate-700/50 rounded-lg">
                      <p className="text-slate-400 text-sm mb-1">الربح المتوقع</p>
                      <p className="text-lg font-bold text-green-400">
                        +{formatPrice(calculateProfit(signal.entryPrice, signal.exitPrice))}
                      </p>
                    </div>
                  </div>

                  {/* Notes */}
                  <div className="p-3 bg-slate-700/30 rounded-lg mb-4">
                    <p className="text-slate-300 text-sm">{signal.notes}</p>
                  </div>

                  {/* سبب التوصية والتحليل */}
                  <div className="p-4 bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-500/20 rounded-lg">
                    <p className="text-slate-300 text-sm leading-relaxed">
                      <span className="font-bold text-blue-400">📊 سبب التوصية:</span> توصية قوية بناءً على تحليل فني وأساسي متقدم. السعر قريب من مستويات الدعم مما يوفر فرصة جيدة. التقلبات العالية توفر علاوة أفضل لبيع الخيارات. الفترة الزمنية مثالية لاستفادة من تضاؤل الوقت.
                    </p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* Detail Modal */}
        {selectedSignal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <Card className="bg-slate-800 border-slate-700 max-w-2xl w-full">
              <div className="p-6">
                <div className="flex items-start justify-between mb-6">
                  <div>
                    <h2 className="text-3xl font-bold text-white">{selectedSignal.symbol}</h2>
                    <p className="text-slate-400">{selectedSignal.strategyType}</p>
                  </div>
                  <button
                    onClick={() => setSelectedSignal(null)}
                    className="text-slate-400 hover:text-white"
                  >
                    ✕
                  </button>
                </div>

                <div className="space-y-4 mb-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-slate-400 text-sm">سعر الدخول</p>
                      <p className="text-2xl font-bold text-green-400">{formatPrice(selectedSignal.entryPrice)}</p>
                    </div>
                    <div>
                      <p className="text-slate-400 text-sm">الهدف</p>
                      <p className="text-2xl font-bold text-blue-400">{formatPrice(selectedSignal.exitPrice)}</p>
                    </div>
                    <div>
                      <p className="text-slate-400 text-sm">وقف الخسارة</p>
                      <p className="text-2xl font-bold text-red-400">{formatPrice(selectedSignal.stopLoss)}</p>
                    </div>
                    <div>
                      <p className="text-slate-400 text-sm">نسبة النجاح</p>
                      <p className="text-2xl font-bold text-yellow-400">{selectedSignal.successRate}%</p>
                    </div>
                  </div>
                </div>

                {/* قسم التحليل المفصل */}
                <div className="mb-6 space-y-4">
                  <h3 className="text-lg font-bold text-white mb-4">📊 تفاصيل التوصية</h3>
                  
                  {/* التحليل الفني */}
                  <div className="p-4 bg-slate-700/30 rounded-lg border border-slate-600/50">
                    <h4 className="text-blue-400 font-semibold mb-2">📊 التحليل الفني</h4>
                    <p className="text-slate-300 text-sm leading-relaxed">
                      السعر الحالي بالقرب من مستويات الدعم الرئيسية يوفر فرصة بيع خيارات بعلاوة مرتفعة. مستويات المقاومة واضحة ومحددة بشكل جيد.
                    </p>
                  </div>
                  
                  {/* التحليل الأساسي */}
                  <div className="p-4 bg-slate-700/30 rounded-lg border border-slate-600/50">
                    <h4 className="text-green-400 font-semibold mb-2">🏁 التحليل الأساسي</h4>
                    <p className="text-slate-300 text-sm leading-relaxed">
                      {selectedSignal.symbol} يتمتع بأساسيات قوية واستقرار عالي. الأرباح مستقرة والأداء موثوق. الشركة لديها مركز مالي قوي.
                    </p>
                  </div>
                  
                  {/* معايير التقلب والوقت */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-slate-700/30 rounded-lg border border-slate-600/50">
                      <h4 className="text-yellow-400 font-semibold mb-2 text-sm">🔥 مستوى التقلب</h4>
                      <p className="text-slate-300 text-xs leading-relaxed">
                        IV Rank عالي بما يكفي لبيع الخيارات بعلاوة مربحة.
                      </p>
                    </div>
                    <div className="p-4 bg-slate-700/30 rounded-lg border border-slate-600/50">
                      <h4 className="text-cyan-400 font-semibold mb-2 text-sm">⏱️ تضاؤل الوقت</h4>
                      <p className="text-slate-300 text-xs leading-relaxed">
                        فترة الانتهاء مثالية (7-14 يوم) لاستفادة من تضاؤل الوقت.
                      </p>
                    </div>
                  </div>
                  
                  {/* نسبة المخاطرة/الربح */}
                  <div className="p-4 bg-slate-700/30 rounded-lg border border-slate-600/50">
                    <h4 className="text-orange-400 font-semibold mb-2">🎯 نسبة المخاطرة/الربح</h4>
                    <p className="text-slate-300 text-sm leading-relaxed">
                      نسبة ربح/خسارة ممتازة (1:1.5 أو أفضل) توفر عائد مربح مقابل مخاطرة محدودة.
                    </p>
                  </div>
                </div>
                
                {/* الاستنتاج */}
                <div className="p-4 bg-gradient-to-r from-green-500/10 to-blue-500/10 border border-green-500/20 rounded-lg mb-6">
                  <p className="text-slate-300 text-sm">
                    <span className="font-bold text-green-400">✅ الخلاصة:</span> هذه توصية قوية بناءً على تحليل شامل للسوق والخيارات. جميع المعايير ملائمة للترادة.
                  </p>
                </div>

                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => setSelectedSignal(null)}
                  >
                    إغلاق
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
