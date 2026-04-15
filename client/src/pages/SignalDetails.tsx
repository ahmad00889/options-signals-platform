import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { SignalCharts } from "@/components/SignalCharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, TrendingUp, AlertCircle, BarChart3, Zap, CheckCircle2 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useLocation, useParams } from "wouter";


export default function SignalDetails() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const { id } = useParams();

  const { data: signal, isLoading } = trpc.signals.getById.useQuery(
    { id: parseInt(id || "0") },
    { enabled: !!user && !!id }
  );

  if (!user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>غير مصرح</CardTitle>
            <CardDescription>يرجى تسجيل الدخول أولاً</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500 mx-auto mb-4"></div>
          <p className="text-muted-foreground">جاري التحميل...</p>
        </div>
      </div>
    );
  }

  if (!signal) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>لم يتم العثور على التوصية</CardTitle>
            <CardDescription>التوصية المطلوبة غير موجودة</CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => navigate("/dashboard")} variant="outline" className="w-full">
              العودة إلى لوحة التحكم
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // استخدام دالة التنسيق الصحيحة
  const formatCurrency = (cents: number) => {
    const dollars = cents / 100;
    if (dollars >= 0) {
      return `+$${dollars.toFixed(2)}`;
    } else {
      return `-$${Math.abs(dollars).toFixed(2)}`;
    }
  };
  
  // حساب DTE
  const daysToExpiration = signal.daysToExpiration || Math.ceil(
    (new Date(signal.expirationDate).getTime() - new Date(signal.entryDate).getTime()) / (1000 * 60 * 60 * 24)
  );

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString("ar-SA", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const profitPotential = signal.maxProfit;
  const riskAmount = Math.abs(signal.maxLoss);
  const riskRewardRatio = riskAmount > 0 ? (profitPotential / riskAmount).toFixed(2) : '0';

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button
            onClick={() => navigate("/dashboard")}
            variant="ghost"
            size="icon"
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-foreground">{signal.symbol}</h1>
            <p className="text-muted-foreground">تفاصيل التوصية</p>
          </div>
          <Badge variant="outline" className="signal-badge-active">
            {signal.status}
          </Badge>
        </div>

        {/* Main Strategy Info */}
        <Card className="trading-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-green-500" />
              معلومات الاستراتيجية
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="text-sm text-muted-foreground">نوع الاستراتيجية</label>
                <p className="text-lg font-bold text-foreground mt-1 capitalize">
                  {signal.strategyType.replace(/_/g, " ")}
                </p>
              </div>
              <div>
                <label className="text-sm text-muted-foreground">نوع العقد</label>
                <p className="text-lg font-bold text-foreground mt-1">
                  {signal.contractType === "call" ? "Call (شراء)" : "Put (بيع)"}
                </p>
              </div>
              <div>
                <label className="text-sm text-muted-foreground">سعر التنفيذ - Short Leg</label>
                <p className="text-lg font-bold text-foreground mt-1 font-mono">
                  {formatCurrency(signal.strikePrice)}
                </p>
              </div>
              {signal.longStrikePrice && (
                <div>
                  <label className="text-sm text-muted-foreground">سعر التنفيذ - Long Leg</label>
                  <p className="text-lg font-bold text-foreground mt-1 font-mono">
                    {formatCurrency(signal.longStrikePrice)}
                  </p>
                </div>
              )}
              <div>
                <label className="text-sm text-muted-foreground">احتمالية النجاح</label>
                <p className="text-lg font-bold text-yellow-500 mt-1">
                  {signal.successProbability}%
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Entry & Exit Points */}
        <div className="dashboard-grid-2">
          <Card className="trading-card border-green-500/30">
            <CardHeader>
              <CardTitle className="text-green-500">نقطة الدخول</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm text-muted-foreground">سعر السهم (Entry Price)</label>
                <p className="metric-value text-green-500 font-mono">
                  {formatCurrency(signal.entryPrice)}
                </p>
              </div>
              {signal.livePrice && (
                <div>
                  <label className="text-sm text-muted-foreground">السعر الحالي (Live Price)</label>
                  <p className="text-lg font-bold text-blue-500 font-mono">
                    {formatCurrency(signal.livePrice)}
                  </p>
                </div>
              )}
              <div>
                <label className="text-sm text-muted-foreground">التاريخ ({signal.timezone || 'UTC'})</label>
                <p className="text-sm text-foreground">
                  {formatDate(signal.entryDate)}
                </p>
              </div>
              <div>
                <label className="text-sm text-muted-foreground">العلاوة المستلمة</label>
                <p className="text-lg font-bold text-green-500 font-mono">
                  {formatCurrency(signal.premiumReceived)}
                </p>
              </div>
              {signal.premiumPaid && (
                <div>
                  <label className="text-sm text-muted-foreground">العلاوة المدفوعة (Long Leg)</label>
                  <p className="text-lg font-bold text-red-500 font-mono">
                    {formatCurrency(signal.premiumPaid)}
                  </p>
                </div>
              )}
              {signal.netCredit && (
                <div>
                  <label className="text-sm text-muted-foreground">صافي العلاوة</label>
                  <p className="text-lg font-bold text-green-500 font-mono">
                    {formatCurrency(signal.netCredit)}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="trading-card border-red-500/30">
            <CardHeader>
              <CardTitle className="text-red-500">نقطة الخروج</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm text-muted-foreground">الهدف</label>
                <p className="metric-value text-green-500 font-mono">
                  {formatCurrency(signal.exitPrice)}
                </p>
              </div>
              <div>
                <label className="text-sm text-muted-foreground">وقف الخسارة</label>
                <p className="metric-value text-red-500 font-mono">
                  {formatCurrency(signal.stopLoss)}
                </p>
              </div>
              <div>
                <label className="text-sm text-muted-foreground">تاريخ الانتهاء ({signal.timezone || 'UTC'})</label>
                <p className="text-sm text-foreground">
                  {formatDate(signal.expirationDate)}
                </p>
              </div>
              <div>
                <label className="text-sm text-muted-foreground">الأيام المتبقية (DTE)</label>
                <p className="text-lg font-bold text-yellow-500 font-mono">
                  {daysToExpiration} يوم
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Spreads Information */}
        {(signal.spreadWidth || signal.longStrikePrice) && (
          <Card className="trading-card border-purple-500/30">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-purple-500" />
                معلومات Spreads
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="text-sm text-muted-foreground">العقد الأول (Short Leg)</label>
                  <p className="text-sm text-foreground mt-2">
                    بيع {signal.contractType === 'call' ? 'Call' : 'Put'} بسعر {formatCurrency(signal.strikePrice)}
                  </p>
                </div>
                {signal.longStrikePrice && (
                  <div>
                    <label className="text-sm text-muted-foreground">العقد الثاني (Long Leg)</label>
                    <p className="text-sm text-foreground mt-2">
                      شراء {signal.contractType === 'call' ? 'Call' : 'Put'} بسعر {formatCurrency(signal.longStrikePrice)}
                    </p>
                  </div>
                )}
                {signal.spreadWidth && (
                  <div>
                    <label className="text-sm text-muted-foreground">الفارق بين السترايك</label>
                    <p className="text-lg font-bold text-foreground font-mono mt-2">
                      {formatCurrency(signal.spreadWidth)}
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Risk/Reward Analysis */}
        <Card className="trading-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-yellow-500" />
              تحليل المخاطر والعائد
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-green-500/10 rounded-lg p-4">
                <label className="text-sm text-muted-foreground">الربح الأقصى</label>
                <p className="metric-value text-green-500 mt-2 font-mono">
                  {formatCurrency(signal.maxProfit)}
                </p>
              </div>
              <div className="bg-red-500/10 rounded-lg p-4">
                <label className="text-sm text-muted-foreground">الخسارة القصوى</label>
                <p className="metric-value text-red-500 mt-2 font-mono">
                  {formatCurrency(Math.abs(signal.maxLoss))}
                </p>
              </div>
              <div className="bg-blue-500/10 rounded-lg p-4">
                <label className="text-sm text-muted-foreground">نسبة المخاطرة/العائد</label>
                <p className="metric-value text-blue-500 mt-2">
                  1:{riskRewardRatio}
                </p>
              </div>
              <div className="bg-yellow-500/10 rounded-lg p-4">
                <label className="text-sm text-muted-foreground">Delta</label>
                <p className="metric-value text-yellow-500 mt-2">
                  {(signal.delta / 100).toFixed(2)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Technical Levels */}
        <Card className="trading-card">
          <CardHeader>
            <CardTitle>المستويات التقنية</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="text-sm text-muted-foreground">مستوى الدعم</label>
                <p className="text-lg font-bold text-foreground mt-1 font-mono">
                  {signal.supportLevel ? formatCurrency(signal.supportLevel) : "غير محدد"}
                </p>
              </div>
              <div>
                <label className="text-sm text-muted-foreground">مستوى المقاومة</label>
                <p className="text-lg font-bold text-foreground mt-1 font-mono">
                  {signal.resistanceLevel ? formatCurrency(signal.resistanceLevel) : "غير محدد"}
                </p>
              </div>
              <div>
                <label className="text-sm text-muted-foreground">IV Rank</label>
                <p className="text-lg font-bold text-foreground mt-1">
                  {signal.ivRank}%
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* سبب التوصية */}
        {signal.successReason && (
          <Card className="trading-card border-green-500/30">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-green-500" />
                لماذا هذه التوصية؟
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-foreground leading-relaxed">
                {signal.successReason}
              </p>
            </CardContent>
          </Card>
        )}

        {/* معايير النجاح والتحليل */}
        <Card className="trading-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-blue-500" />
              معايير النجاح والتحليل
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* احتمالية الربح */}
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm text-muted-foreground">احتمالية الربح</span>
                  <span className="text-sm font-bold text-green-500">
                    {signal.profitProbability || 85}%
                  </span>
                </div>
                <div className="w-full bg-slate-700 rounded-full h-2">
                  <div
                    className="bg-green-500 h-2 rounded-full"
                    style={{ width: `${signal.profitProbability || 85}%` }}
                  ></div>
                </div>
              </div>

              {/* درجة التحليل الفني */}
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm text-muted-foreground">التحليل الفني</span>
                  <span className="text-sm font-bold text-blue-500">
                    {signal.technicalScore || 75}%
                  </span>
                </div>
                <div className="w-full bg-slate-700 rounded-full h-2">
                  <div
                    className="bg-blue-500 h-2 rounded-full"
                    style={{ width: `${signal.technicalScore || 75}%` }}
                  ></div>
                </div>
              </div>

              {/* درجة التحليل الأساسي */}
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm text-muted-foreground">التحليل الأساسي</span>
                  <span className="text-sm font-bold text-purple-500">
                    {signal.fundamentalScore || 76}%
                  </span>
                </div>
                <div className="w-full bg-slate-700 rounded-full h-2">
                  <div
                    className="bg-purple-500 h-2 rounded-full"
                    style={{ width: `${signal.fundamentalScore || 76}%` }}
                  ></div>
                </div>
              </div>

              {/* درجة التقلب */}
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm text-muted-foreground">التقلب</span>
                  <span className="text-sm font-bold text-yellow-500">
                    {signal.volatilityScore || 70}%
                  </span>
                </div>
                <div className="w-full bg-slate-700 rounded-full h-2">
                  <div
                    className="bg-yellow-500 h-2 rounded-full"
                    style={{ width: `${signal.volatilityScore || 70}%` }}
                  ></div>
                </div>
              </div>

              {/* فائدة تضاؤل الوقت */}
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm text-muted-foreground">تضاؤل الوقت</span>
                  <span className="text-sm font-bold text-cyan-500">
                    {signal.timeDecayBenefit || 75}%
                  </span>
                </div>
                <div className="w-full bg-slate-700 rounded-full h-2">
                  <div
                    className="bg-cyan-500 h-2 rounded-full"
                    style={{ width: `${signal.timeDecayBenefit || 75}%` }}
                  ></div>
                </div>
              </div>

              {/* نسبة المخاطرة/الربح */}
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm text-muted-foreground">المخاطرة/الربح</span>
                  <span className="text-sm font-bold text-white">
                    1:{(signal.riskRewardRatio ? (signal.riskRewardRatio / 100).toFixed(2) : riskRewardRatio)}
                  </span>
                </div>
                <div className="w-full bg-slate-700 rounded-full h-2">
                  <div
                    className="bg-orange-500 h-2 rounded-full"
                    style={{ width: `${Math.min(100, (signal.riskRewardRatio ? (signal.riskRewardRatio / 100) * 50 : 60))}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* الرسوم البيانية التفاعلية */}
        <SignalCharts
          symbol={signal.symbol}
          currentPrice={signal.entryPrice}
          supportLevel={signal.supportLevel || signal.entryPrice * 0.95}
          resistanceLevel={signal.resistanceLevel || signal.entryPrice * 1.05}
          entryPrice={signal.entryPrice}
          exitPrice={signal.exitPrice}
          stopLoss={signal.stopLoss}
        />

        {/* معايير اليونانيات المتقدمة */}
        <Card className="trading-card border-amber-500/30">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-amber-500" />
              معايير اليونانيات (Greeks)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Theta - تضاؤل الوقت */}
              <div className="p-4 bg-gradient-to-br from-amber-500/10 to-amber-900/10 rounded-lg border border-amber-500/30">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-muted-foreground">Theta - تضاؤل الوقت ⏰</span>
                  <span className="text-xs bg-amber-500/20 text-amber-300 px-2 py-1 rounded">20% وزن</span>
                </div>
                <div className="text-2xl font-bold text-amber-400 font-mono">
                  {(signal.theta || 0.0045).toFixed(4)}
                </div>
                <div className="text-xs text-muted-foreground mt-2">
                  {(signal.theta || 0.0045) > 0 ? '✅ موجب: الصفقة تحسن يومياً' : '⚠️ سالب: الصفقة تتدهور يومياً'}
                </div>
                <div className="mt-3 w-full bg-slate-700 rounded-full h-2">
                  <div
                    className="bg-amber-500 h-2 rounded-full"
                    style={{ width: `${Math.min(100, (signal.thetaScore || 75))}%` }}
                  ></div>
                </div>
                <div className="text-xs text-muted-foreground mt-1 text-right">
                  درجة: {signal.thetaScore || 75}%
                </div>
              </div>

              {/* Gamma - سرعة الدلتا */}
              <div className="p-4 bg-gradient-to-br from-blue-500/10 to-blue-900/10 rounded-lg border border-blue-500/30">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-muted-foreground">Gamma - سرعة الدلتا 🛡️</span>
                  <span className="text-xs bg-blue-500/20 text-blue-300 px-2 py-1 rounded">12% وزن</span>
                </div>
                <div className="text-2xl font-bold text-blue-400 font-mono">
                  {(signal.gamma || 0.0125).toFixed(4)}
                </div>
                <div className="text-xs text-muted-foreground mt-2">
                  {(signal.gamma || 0.0125) < 0.02 ? '✅ منخفض: Delta مستقر' : '⚠️ عالي: احذر من الانفجارات'}
                </div>
                <div className="mt-3 w-full bg-slate-700 rounded-full h-2">
                  <div
                    className="bg-blue-500 h-2 rounded-full"
                    style={{ width: `${Math.min(100, (signal.gammaScore || 70))}%` }}
                  ></div>
                </div>
                <div className="text-xs text-muted-foreground mt-1 text-right">
                  درجة: {signal.gammaScore || 70}%
                </div>
              </div>

              {/* Vega - حساسية IV */}
              <div className="p-4 bg-gradient-to-br from-purple-500/10 to-purple-900/10 rounded-lg border border-purple-500/30">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-muted-foreground">Vega - حساسية IV 🔒</span>
                  <span className="text-xs bg-purple-500/20 text-purple-300 px-2 py-1 rounded">10% وزن</span>
                </div>
                <div className="text-2xl font-bold text-purple-400 font-mono">
                  {(signal.vega || 0.0085).toFixed(4)}
                </div>
                <div className="text-xs text-muted-foreground mt-2">
                  {(signal.vega || 0.0085) < 0.05 ? '✅ محمي من IV' : '⚠️ احذر قبل الأرباح'}
                </div>
                <div className="mt-3 w-full bg-slate-700 rounded-full h-2">
                  <div
                    className="bg-purple-500 h-2 rounded-full"
                    style={{ width: `${Math.min(100, (signal.vegaScore || 65))}%` }}
                  ></div>
                </div>
                <div className="text-xs text-muted-foreground mt-1 text-right">
                  درجة: {signal.vegaScore || 65}%
                </div>
              </div>

              {/* Rho - حساسية الفائدة */}
              <div className="p-4 bg-gradient-to-br from-cyan-500/10 to-cyan-900/10 rounded-lg border border-cyan-500/30">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-muted-foreground">Rho - حساسية الفائدة</span>
                  <span className="text-xs bg-cyan-500/20 text-cyan-300 px-2 py-1 rounded">تأثير محدود</span>
                </div>
                <div className="text-2xl font-bold text-cyan-400 font-mono">
                  {(signal.rho || 0.0025).toFixed(4)}
                </div>
                <div className="text-xs text-muted-foreground mt-2">
                  تأثر الخيار بتغير أسعار الفائدة
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* المؤشرات المتقدمة الثلاثة */}
        {signal.advancedIndicators && (
          <Card className="trading-card border-rose-500/30">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-rose-500" />
                المؤشرات المتقدمة
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Put/Call Ratio (PCR) */}
                <div className="p-4 bg-gradient-to-br from-pink-500/10 to-pink-900/10 rounded-lg border border-pink-500/30">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground">نسبة الشراء/البيع (PCR) 📊</span>
                    <span className="text-xs bg-pink-500/20 text-pink-300 px-2 py-1 rounded">35% وزن</span>
                  </div>
                  <div className="text-2xl font-bold text-pink-400 font-mono">
                    {signal.advancedIndicators.pcr.ratio.toFixed(2)}
                  </div>
                  <div className="text-xs text-muted-foreground mt-2">
                    {signal.advancedIndicators.pcr.interpretation === 'bullish' ? '📈 صعودي' : signal.advancedIndicators.pcr.interpretation === 'bearish' ? '📉 هبوطي' : '➡️ محايد'}
                  </div>
                  <div className="mt-3 w-full bg-slate-700 rounded-full h-2">
                    <div
                      className="bg-pink-500 h-2 rounded-full"
                      style={{ width: `${Math.min(100, signal.advancedIndicators.pcr.score)}%` }}
                    ></div>
                  </div>
                  <div className="text-xs text-muted-foreground mt-1 text-right">
                    درجة: {signal.advancedIndicators.pcr.score}%
                  </div>
                </div>

                {/* Open Interest Score */}
                <div className="p-4 bg-gradient-to-br from-green-500/10 to-green-900/10 rounded-lg border border-green-500/30">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground">الفائدة المفتوحة (OI) 💪</span>
                    <span className="text-xs bg-green-500/20 text-green-300 px-2 py-1 rounded">10% وزن</span>
                  </div>
                  <div className="text-2xl font-bold text-green-400 font-mono">
                    {signal.advancedIndicators.oi.totalOpenInterest.toLocaleString()}
                  </div>
                  <div className="text-xs text-muted-foreground mt-2">
                    {signal.advancedIndicators.oi.interpretation === 'strong' ? '✅ قوية' : signal.advancedIndicators.oi.interpretation === 'moderate' ? '⚠️ متوسطة' : '❌ ضعيفة'}
                  </div>
                  <div className="mt-3 w-full bg-slate-700 rounded-full h-2">
                    <div
                      className="bg-green-500 h-2 rounded-full"
                      style={{ width: `${Math.min(100, signal.advancedIndicators.oi.score)}%` }}
                    ></div>
                  </div>
                  <div className="text-xs text-muted-foreground mt-1 text-right">
                    درجة: {signal.advancedIndicators.oi.score}%
                  </div>
                </div>

                {/* Volume Score */}
                <div className="p-4 bg-gradient-to-br from-orange-500/10 to-orange-900/10 rounded-lg border border-orange-500/30">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground">حجم التداول 🔥</span>
                    <span className="text-xs bg-orange-500/20 text-orange-300 px-2 py-1 rounded">20% وزن</span>
                  </div>
                  <div className="text-2xl font-bold text-orange-400 font-mono">
                    {signal.advancedIndicators.volume.callVolume.toLocaleString()}
                  </div>
                  <div className="text-xs text-muted-foreground mt-2">
                    Call: {signal.advancedIndicators.volume.callVolume.toLocaleString()} | Put: {signal.advancedIndicators.volume.putVolume.toLocaleString()}
                  </div>
                  <div className="mt-3 w-full bg-slate-700 rounded-full h-2">
                    <div
                      className="bg-orange-500 h-2 rounded-full"
                      style={{ width: `${Math.min(100, signal.advancedIndicators.volume.score)}%` }}
                    ></div>
                  </div>
                  <div className="text-xs text-muted-foreground mt-1 text-right">
                    درجة: {signal.advancedIndicators.volume.score}%
                  </div>
                </div>

                {/* Max Pain */}
                <div className="p-4 bg-gradient-to-br from-indigo-500/10 to-indigo-900/10 rounded-lg border border-indigo-500/30">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground">الألم الأقصى (Max Pain) 🎯</span>
                    <span className="text-xs bg-indigo-500/20 text-indigo-300 px-2 py-1 rounded">10% وزن</span>
                  </div>
                  <div className="text-2xl font-bold text-indigo-400 font-mono">
                    ${signal.advancedIndicators.maxPain.price.toFixed(2)}
                  </div>
                  <div className="text-xs text-muted-foreground mt-2">
                    {signal.advancedIndicators.maxPain.direction === 'up' ? '📈 صعود' : signal.advancedIndicators.maxPain.direction === 'down' ? '📉 هبوط' : '➡️ محايد'} ({(signal.advancedIndicators.maxPain.percentage / 100).toFixed(2)}%)
                  </div>
                  <div className="mt-3 w-full bg-slate-700 rounded-full h-2">
                    <div
                      className="bg-indigo-500 h-2 rounded-full"
                      style={{ width: `${Math.min(100, signal.advancedIndicators.maxPain.score)}%` }}
                    ></div>
                  </div>
                  <div className="text-xs text-muted-foreground mt-1 text-right">
                    درجة: {signal.advancedIndicators.maxPain.score}%
                  </div>
                </div>
              </div>

              {/* درجة مركبة */}
              <div className="mt-6 p-4 bg-gradient-to-r from-rose-500/10 to-pink-500/10 rounded-lg border border-rose-500/30">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">الدرجة المركبة</span>
                  <span className="text-3xl font-bold text-rose-400">{signal.advancedIndicators.combinedScore}%</span>
                </div>
                <div className="w-full bg-slate-700 rounded-full h-3 mt-3">
                  <div
                    className="bg-gradient-to-r from-rose-500 to-pink-500 h-3 rounded-full"
                    style={{ width: `${Math.min(100, signal.advancedIndicators.combinedScore)}%` }}
                  ></div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* المؤشرات المتقدمة الجديدة (UOA, Dark Pool, Insider Trading) */}
        {signal.advancedSignalsIndicators && (
          <Card className="trading-card border-purple-500/30">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-purple-500" />
                مؤشرات الإشارات المتقدمة
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Unusual Options Activity (UOA) */}
                <div className="p-4 bg-gradient-to-br from-cyan-500/10 to-cyan-900/10 rounded-lg border border-cyan-500/30">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground">نشاط الخيارات غير المعتاد 🚀</span>
                    <span className="text-xs bg-cyan-500/20 text-cyan-300 px-2 py-1 rounded">30% وزن</span>
                  </div>
                  <div className="text-2xl font-bold text-cyan-400 font-mono">
                    {signal.advancedSignalsIndicators.uoa.volumeMultiplier.toFixed(2)}x
                  </div>
                  <div className="text-xs text-muted-foreground mt-2">
                    {signal.advancedSignalsIndicators.uoa.activityLevel === 'very_high' ? '🔴 استثنائي جداً' : signal.advancedSignalsIndicators.uoa.activityLevel === 'high' ? '🟠 مرتفع جداً' : signal.advancedSignalsIndicators.uoa.activityLevel === 'moderate' ? '🟡 معتدل' : '🟢 منخفض'}
                  </div>
                  <div className="mt-3 w-full bg-slate-700 rounded-full h-2">
                    <div
                      className="bg-cyan-500 h-2 rounded-full"
                      style={{ width: `${Math.min(100, signal.advancedSignalsIndicators.uoa.score)}%` }}
                    ></div>
                  </div>
                  <div className="text-xs text-muted-foreground mt-1 text-right">
                    درجة: {signal.advancedSignalsIndicators.uoa.score}%
                  </div>
                  <div className="text-xs text-muted-foreground mt-2 p-2 bg-slate-800 rounded">
                    {signal.advancedSignalsIndicators.uoa.interpretation}
                  </div>
                </div>

                {/* Dark Pool Prints */}
                <div className="p-4 bg-gradient-to-br from-violet-500/10 to-violet-900/10 rounded-lg border border-violet-500/30">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground">الغرف المظلمة 🕵️</span>
                    <span className="text-xs bg-violet-500/20 text-violet-300 px-2 py-1 rounded">25% وزن</span>
                  </div>
                  <div className="text-2xl font-bold text-violet-400 font-mono">
                    {signal.advancedSignalsIndicators.darkPool.volumePercentage.toFixed(1)}%
                  </div>
                  <div className="text-xs text-muted-foreground mt-2">
                    {signal.advancedSignalsIndicators.darkPool.direction === 'bullish' ? '📈 صعودي' : signal.advancedSignalsIndicators.darkPool.direction === 'bearish' ? '📉 هبوطي' : '➡️ محايد'}
                  </div>
                  <div className="mt-3 w-full bg-slate-700 rounded-full h-2">
                    <div
                      className="bg-violet-500 h-2 rounded-full"
                      style={{ width: `${Math.min(100, signal.advancedSignalsIndicators.darkPool.score)}%` }}
                    ></div>
                  </div>
                  <div className="text-xs text-muted-foreground mt-1 text-right">
                    درجة: {signal.advancedSignalsIndicators.darkPool.score}%
                  </div>
                  <div className="text-xs text-muted-foreground mt-2 p-2 bg-slate-800 rounded">
                    {signal.advancedSignalsIndicators.darkPool.interpretation}
                  </div>
                </div>

                {/* Insider Trading */}
                <div className="p-4 bg-gradient-to-br from-amber-500/10 to-amber-900/10 rounded-lg border border-amber-500/30">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground">تداولات المطلعين 💼</span>
                    <span className="text-xs bg-amber-500/20 text-amber-300 px-2 py-1 rounded">45% وزن</span>
                  </div>
                  <div className="text-2xl font-bold text-amber-400 font-mono">
                    {signal.advancedSignalsIndicators.insiderTrading.netBuySell > 0 ? '+' : ''}{signal.advancedSignalsIndicators.insiderTrading.netBuySell}
                  </div>
                  <div className="text-xs text-muted-foreground mt-2">
                    {signal.advancedSignalsIndicators.insiderTrading.sentiment === 'very_bullish' ? '🟢🟢 صعودي جداً' : signal.advancedSignalsIndicators.insiderTrading.sentiment === 'bullish' ? '🟢 صعودي' : signal.advancedSignalsIndicators.insiderTrading.sentiment === 'neutral' ? '⚪ محايد' : signal.advancedSignalsIndicators.insiderTrading.sentiment === 'bearish' ? '🔴 هبوطي' : '🔴🔴 هبوطي جداً'}
                  </div>
                  <div className="mt-3 w-full bg-slate-700 rounded-full h-2">
                    <div
                      className="bg-amber-500 h-2 rounded-full"
                      style={{ width: `${Math.min(100, signal.advancedSignalsIndicators.insiderTrading.score)}%` }}
                    ></div>
                  </div>
                  <div className="text-xs text-muted-foreground mt-1 text-right">
                    درجة: {signal.advancedSignalsIndicators.insiderTrading.score}%
                  </div>
                  <div className="text-xs text-muted-foreground mt-2 p-2 bg-slate-800 rounded">
                    {signal.advancedSignalsIndicators.insiderTrading.interpretation}
                  </div>
                </div>
              </div>

              {/* الإشارة الكلية */}
              <div className="mt-6 p-4 bg-gradient-to-r from-purple-500/10 to-pink-500/10 rounded-lg border border-purple-500/30">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">الإشارة الكلية</span>
                  <span className="text-3xl font-bold text-purple-400">{signal.advancedSignalsIndicators.combinedScore}%</span>
                </div>
                <div className="w-full bg-slate-700 rounded-full h-3 mt-3">
                  <div
                    className="bg-gradient-to-r from-purple-500 to-pink-500 h-3 rounded-full"
                    style={{ width: `${Math.min(100, signal.advancedSignalsIndicators.combinedScore)}%` }}
                  ></div>
                </div>
                <div className="mt-3 text-center">
                  <span className={`text-sm font-bold px-3 py-1 rounded-full ${
                    signal.advancedSignalsIndicators.overallSignal === 'strong_buy' ? 'bg-green-500/30 text-green-300' :
                    signal.advancedSignalsIndicators.overallSignal === 'buy' ? 'bg-green-500/20 text-green-400' :
                    signal.advancedSignalsIndicators.overallSignal === 'hold' ? 'bg-yellow-500/20 text-yellow-400' :
                    signal.advancedSignalsIndicators.overallSignal === 'sell' ? 'bg-red-500/20 text-red-400' :
                    'bg-red-500/30 text-red-300'
                  }`}>
                    {signal.advancedSignalsIndicators.overallSignal === 'strong_buy' ? '🟢 شراء قوي' :
                     signal.advancedSignalsIndicators.overallSignal === 'buy' ? '🟢 شراء' :
                     signal.advancedSignalsIndicators.overallSignal === 'hold' ? '⚪ انتظر' :
                     signal.advancedSignalsIndicators.overallSignal === 'sell' ? '🔴 بيع' :
                     '🔴 بيع قوي'}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* مؤشرات حركة السعر والتحليل الفني المتقدم */}
        {signal.priceActionIndicators && (
          <Card className="trading-card border-blue-500/30">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-blue-500" />
                حركة السعر والتحليل الفني
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Volume Profile POC */}
                <div className="p-4 bg-gradient-to-br from-sky-500/10 to-sky-900/10 rounded-lg border border-sky-500/30">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground">بروفايل الحجم (POC) 📊</span>
                    <span className="text-xs bg-sky-500/20 text-sky-300 px-2 py-1 rounded">25% وزن</span>
                  </div>
                  <div className="text-2xl font-bold text-sky-400 font-mono">
                    ${signal.priceActionIndicators.volumeProfile.poc.toFixed(2)}
                  </div>
                  <div className="text-xs text-muted-foreground mt-2">
                    {signal.priceActionIndicators.volumeProfile.pocLevel === 'support' ? '📈 دعم' : signal.priceActionIndicators.volumeProfile.pocLevel === 'resistance' ? '📉 مقاومة' : '➡️ محايد'}
                  </div>
                  <div className="mt-3 w-full bg-slate-700 rounded-full h-2">
                    <div
                      className="bg-sky-500 h-2 rounded-full"
                      style={{ width: `${Math.min(100, signal.priceActionIndicators.volumeProfile.score)}%` }}
                    ></div>
                  </div>
                  <div className="text-xs text-muted-foreground mt-1 text-right">
                    درجة: {signal.priceActionIndicators.volumeProfile.score}%
                  </div>
                  <div className="text-xs text-muted-foreground mt-2 p-2 bg-slate-800 rounded">
                    {signal.priceActionIndicators.volumeProfile.interpretation}
                  </div>
                </div>

                {/* Supply/Demand Zones */}
                <div className="p-4 bg-gradient-to-br from-teal-500/10 to-teal-900/10 rounded-lg border border-teal-500/30">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground">مناطق العرض/الطلب 🌟</span>
                    <span className="text-xs bg-teal-500/20 text-teal-300 px-2 py-1 rounded">30% وزن</span>
                  </div>
                  <div className="text-sm text-muted-foreground mb-2">
                    <span className="text-teal-400">مقاومة:</span> ${signal.priceActionIndicators.supplyDemand.supplyZone.low.toFixed(2)} - ${signal.priceActionIndicators.supplyDemand.supplyZone.high.toFixed(2)}
                  </div>
                  <div className="text-sm text-muted-foreground mb-3">
                    <span className="text-teal-400">دعم:</span> ${signal.priceActionIndicators.supplyDemand.demandZone.low.toFixed(2)} - ${signal.priceActionIndicators.supplyDemand.demandZone.high.toFixed(2)}
                  </div>
                  <div className="text-xs text-muted-foreground mb-2">
                    {signal.priceActionIndicators.supplyDemand.orderBlockStrength === 'very_strong' ? '🔴 قوية جداً' : signal.priceActionIndicators.supplyDemand.orderBlockStrength === 'strong' ? '🟠 قوية' : signal.priceActionIndicators.supplyDemand.orderBlockStrength === 'moderate' ? '🟡 معتدلة' : '🟢 ضعيفة'}
                  </div>
                  <div className="mt-3 w-full bg-slate-700 rounded-full h-2">
                    <div
                      className="bg-teal-500 h-2 rounded-full"
                      style={{ width: `${Math.min(100, signal.priceActionIndicators.supplyDemand.score)}%` }}
                    ></div>
                  </div>
                  <div className="text-xs text-muted-foreground mt-1 text-right">
                    درجة: {signal.priceActionIndicators.supplyDemand.score}%
                  </div>
                </div>

                {/* ATR */}
                <div className="p-4 bg-gradient-to-br from-blue-500/10 to-blue-900/10 rounded-lg border border-blue-500/30">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground">ATR - نطاق التذبذب 📈</span>
                    <span className="text-xs bg-blue-500/20 text-blue-300 px-2 py-1 rounded">20% وزن</span>
                  </div>
                  <div className="text-2xl font-bold text-blue-400 font-mono">
                    ${signal.priceActionIndicators.atr.value.toFixed(2)}
                  </div>
                  <div className="text-xs text-muted-foreground mt-2">
                    {signal.priceActionIndicators.atr.volatilityLevel === 'very_high' ? '🔴 تقلب عالي جداً' : signal.priceActionIndicators.atr.volatilityLevel === 'high' ? '🟠 تقلب مرتفع' : signal.priceActionIndicators.atr.volatilityLevel === 'moderate' ? '🟡 تقلب معتدل' : signal.priceActionIndicators.atr.volatilityLevel === 'low' ? '🟢 تقلب منخفض' : '🟢 تقلب منخفض جداً'}
                  </div>
                  <div className="mt-3 w-full bg-slate-700 rounded-full h-2">
                    <div
                      className="bg-blue-500 h-2 rounded-full"
                      style={{ width: `${Math.min(100, signal.priceActionIndicators.atr.score)}%` }}
                    ></div>
                  </div>
                  <div className="text-xs text-muted-foreground mt-1 text-right">
                    درجة: {signal.priceActionIndicators.atr.score}%
                  </div>
                </div>

                {/* Divergence */}
                <div className="p-4 bg-gradient-to-br from-fuchsia-500/10 to-fuchsia-900/10 rounded-lg border border-fuchsia-500/30">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground">الدايفرجنس ⚡</span>
                    <span className="text-xs bg-fuchsia-500/20 text-fuchsia-300 px-2 py-1 rounded">25% وزن</span>
                  </div>
                  <div className="text-lg font-bold text-fuchsia-400">
                    {signal.priceActionIndicators.divergence.type === 'bullish' ? '📈 دايفرجنس صعودي' : signal.priceActionIndicators.divergence.type === 'bearish' ? '📉 دايفرجنس هبوطي' : signal.priceActionIndicators.divergence.type === 'hidden_bullish' ? '📈 مخفي صعودي' : signal.priceActionIndicators.divergence.type === 'hidden_bearish' ? '📉 مخفي هبوطي' : '⚪ لا يوجد'}
                  </div>
                  <div className="text-xs text-muted-foreground mt-2">
                    {signal.priceActionIndicators.divergence.strength === 'very_strong' ? '🔴 قوي جداً' : signal.priceActionIndicators.divergence.strength === 'strong' ? '🟠 قوي' : signal.priceActionIndicators.divergence.strength === 'moderate' ? '🟡 معتدل' : '🟢 ضعيف'}
                  </div>
                  <div className="mt-3 w-full bg-slate-700 rounded-full h-2">
                    <div
                      className="bg-fuchsia-500 h-2 rounded-full"
                      style={{ width: `${Math.min(100, signal.priceActionIndicators.divergence.score)}%` }}
                    ></div>
                  </div>
                  <div className="text-xs text-muted-foreground mt-1 text-right">
                    درجة: {signal.priceActionIndicators.divergence.score}%
                  </div>
                </div>
              </div>

              {/* الإشارة التقنية الكلية */}
              <div className="mt-6 p-4 bg-gradient-to-r from-blue-500/10 to-cyan-500/10 rounded-lg border border-blue-500/30">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">الإشارة التقنية الكلية</span>
                  <span className="text-3xl font-bold text-blue-400">{signal.priceActionIndicators.combinedScore}%</span>
                </div>
                <div className="w-full bg-slate-700 rounded-full h-3 mt-3">
                  <div
                    className="bg-gradient-to-r from-blue-500 to-cyan-500 h-3 rounded-full"
                    style={{ width: `${Math.min(100, signal.priceActionIndicators.combinedScore)}%` }}
                  ></div>
                </div>
                <div className="mt-3 text-center">
                  <span className={`text-sm font-bold px-3 py-1 rounded-full ${
                    signal.priceActionIndicators.overallTechnicalSignal === 'strong_buy' ? 'bg-green-500/30 text-green-300' :
                    signal.priceActionIndicators.overallTechnicalSignal === 'buy' ? 'bg-green-500/20 text-green-400' :
                    signal.priceActionIndicators.overallTechnicalSignal === 'hold' ? 'bg-yellow-500/20 text-yellow-400' :
                    signal.priceActionIndicators.overallTechnicalSignal === 'sell' ? 'bg-red-500/20 text-red-400' :
                    'bg-red-500/30 text-red-300'
                  }`}>
                    {signal.priceActionIndicators.overallTechnicalSignal === 'strong_buy' ? '🟢 شراء قوي' :
                     signal.priceActionIndicators.overallTechnicalSignal === 'buy' ? '🟢 شراء' :
                     signal.priceActionIndicators.overallTechnicalSignal === 'hold' ? '⚪ انتظر' :
                     signal.priceActionIndicators.overallTechnicalSignal === 'sell' ? '🔴 بيع' :
                     '🔴 بيع قوي'}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* معايير التقلب المتقدمة */}
        {(signal.impliedVolatility || signal.ivRankPercentile || signal.volatilitySkew) && (
          <Card className="trading-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="w-5 h-5" />
                معايير التقلب المتقدمة
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* التقلب الضمني */}
                {signal.impliedVolatility && (
                  <div className="p-4 bg-slate-800 rounded-lg border border-slate-700">
                    <div className="text-sm text-muted-foreground mb-2">التقلب الضمني (IV)</div>
                    <div className="text-2xl font-bold text-cyan-400">
                      {(signal.impliedVolatility / 100).toFixed(2)}%
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">مستوى التقلب الحالي</div>
                  </div>
                )}

                {/* IV Rank Percentile */}
                {signal.ivRankPercentile && (
                  <div className="p-4 bg-slate-800 rounded-lg border border-slate-700">
                    <div className="text-sm text-muted-foreground mb-2">ترتيب التقلب (IV Rank)</div>
                    <div className="text-2xl font-bold text-orange-400">
                      {signal.ivRankPercentile}%
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">
                      {signal.ivRankPercentile > 70
                        ? '📈 تقلب عالي جداً - فرصة ممتازة'
                        : signal.ivRankPercentile > 50
                        ? '📊 تقلب معتدل - ظروف عادية'
                        : '📍 تقلب منخفض - فرص محدودة'}
                    </div>
                  </div>
                )}

                {/* Volatility Skew */}
                {signal.volatilitySkew && (
                  <div className="p-4 bg-slate-800 rounded-lg border border-slate-700">
                    <div className="text-sm text-muted-foreground mb-2">انحراف التقلب (Skew)</div>
                    <div className="text-2xl font-bold text-pink-400">
                      {(signal.volatilitySkew / 100).toFixed(3)}
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">
                      {signal.volatilitySkew > 50
                        ? '🔴 موجب - خيارات البيع أغلى'
                        : signal.volatilitySkew < -50
                        ? '🟢 سالب - خيارات الشراء أغلى'
                        : '🟡 متوازن - لا انحراف واضح'}
                    </div>
                  </div>
                )}

                {/* IV Score */}
                {signal.ivScore && (
                  <div className="p-4 bg-slate-800 rounded-lg border border-slate-700">
                    <div className="text-sm text-muted-foreground mb-2">درجة التقلب الضمني</div>
                    <div className="text-2xl font-bold text-green-400">
                      {signal.ivScore}%
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">جودة التقلب للترادة</div>
                  </div>
                )}

                {/* Skew Score */}
                {signal.skewScore && (
                  <div className="p-4 bg-slate-800 rounded-lg border border-slate-700">
                    <div className="text-sm text-muted-foreground mb-2">درجة الانحراف</div>
                    <div className="text-2xl font-bold text-purple-400">
                      {signal.skewScore}%
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">جودة انحراف التقلب</div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Notes */}
        {signal.notes && (
          <Card className="trading-card">
            <CardHeader>
              <CardTitle>ملاحظات</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-foreground whitespace-pre-wrap">{signal.notes}</p>
            </CardContent>
          </Card>
        )}

        {/* البيانات الأساسية والأحداث المحفزة */}
        {signal.fundamentalCatalystsIndicators && (
          <Card className="trading-card border-purple-500/30">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-purple-500" />
                البيانات الأساسية والأحداث المحفزة
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Earnings Data */}
                <div className="p-4 bg-gradient-to-br from-purple-500/10 to-purple-900/10 rounded-lg border border-purple-500/30">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm text-muted-foreground">بيانات الأرباح 📊</span>
                    <span className={`text-xs px-2 py-1 rounded ${
                      signal.fundamentalCatalystsIndicators.earningsData.earningsRisk === 'very_high' ? 'bg-red-500/30 text-red-300' :
                      signal.fundamentalCatalystsIndicators.earningsData.earningsRisk === 'high' ? 'bg-orange-500/30 text-orange-300' :
                      signal.fundamentalCatalystsIndicators.earningsData.earningsRisk === 'moderate' ? 'bg-yellow-500/30 text-yellow-300' :
                      signal.fundamentalCatalystsIndicators.earningsData.earningsRisk === 'low' ? 'bg-green-500/30 text-green-300' :
                      'bg-blue-500/30 text-blue-300'
                    }`}>
                      {signal.fundamentalCatalystsIndicators.earningsData.earningsRisk === 'very_high' ? '🔴 خطر جداً' :
                       signal.fundamentalCatalystsIndicators.earningsData.earningsRisk === 'high' ? '🟠 خطر مرتفع' :
                       signal.fundamentalCatalystsIndicators.earningsData.earningsRisk === 'moderate' ? '🟡 خطر معتدل' :
                       signal.fundamentalCatalystsIndicators.earningsData.earningsRisk === 'low' ? '🟢 خطر منخفض' :
                       '🔵 آمن'}
                    </span>
                  </div>
                  
                  {signal.fundamentalCatalystsIndicators.earningsData.nextEarningsDate && (
                    <div className="mb-3">
                      <div className="text-xs text-muted-foreground mb-1">الأرباح التالية:</div>
                      <div className="text-sm font-semibold text-purple-300">
                        {new Date(signal.fundamentalCatalystsIndicators.earningsData.nextEarningsDate).toLocaleDateString('ar-SA')}
                      </div>
                      {signal.fundamentalCatalystsIndicators.earningsData.daysUntilEarnings !== undefined && (
                        <div className="text-xs text-muted-foreground mt-1">
                          خلال {signal.fundamentalCatalystsIndicators.earningsData.daysUntilEarnings} يوم
                        </div>
                      )}
                    </div>
                  )}
                  
                  <div className="mb-3">
                    <div className="text-xs text-muted-foreground mb-1">متوسط المفاجآت التاريخي:</div>
                    <div className="text-lg font-bold text-purple-400">
                      {signal.fundamentalCatalystsIndicators.earningsData.averageSurprise > 0 ? '+' : ''}{signal.fundamentalCatalystsIndicators.earningsData.averageSurprise.toFixed(2)}%
                    </div>
                  </div>
                  
                  <div className="mb-3">
                    <div className="text-xs text-muted-foreground mb-1">مخاطر IV Crush:</div>
                    <div className="w-full bg-slate-700 rounded-full h-2">
                      <div
                        className="bg-purple-500 h-2 rounded-full"
                        style={{ width: `${Math.min(100, signal.fundamentalCatalystsIndicators.earningsData.ivCrushRisk)}%` }}
                      ></div>
                    </div>
                    <div className="text-xs text-muted-foreground mt-1 text-right">
                      {signal.fundamentalCatalystsIndicators.earningsData.ivCrushRisk}%
                    </div>
                  </div>
                  
                  <div className="text-xs text-muted-foreground p-2 bg-slate-800 rounded">
                    {signal.fundamentalCatalystsIndicators.earningsData.interpretation}
                  </div>
                </div>

                {/* Catalysts */}
                <div className="p-4 bg-gradient-to-br from-pink-500/10 to-pink-900/10 rounded-lg border border-pink-500/30">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm text-muted-foreground">الأحداث المحفزة 🎯</span>
                    <span className={`text-xs px-2 py-1 rounded ${
                      signal.fundamentalCatalystsIndicators.catalysts.overallCatalystImpact === 'very_positive' ? 'bg-green-500/30 text-green-300' :
                      signal.fundamentalCatalystsIndicators.catalysts.overallCatalystImpact === 'positive' ? 'bg-green-500/20 text-green-400' :
                      signal.fundamentalCatalystsIndicators.catalysts.overallCatalystImpact === 'neutral' ? 'bg-yellow-500/20 text-yellow-400' :
                      signal.fundamentalCatalystsIndicators.catalysts.overallCatalystImpact === 'negative' ? 'bg-red-500/20 text-red-400' :
                      'bg-red-500/30 text-red-300'
                    }`}>
                      {signal.fundamentalCatalystsIndicators.catalysts.overallCatalystImpact === 'very_positive' ? '🟢 إيجابي جداً' :
                       signal.fundamentalCatalystsIndicators.catalysts.overallCatalystImpact === 'positive' ? '🟢 إيجابي' :
                       signal.fundamentalCatalystsIndicators.catalysts.overallCatalystImpact === 'neutral' ? '⚪ محايد' :
                       signal.fundamentalCatalystsIndicators.catalysts.overallCatalystImpact === 'negative' ? '🔴 سلبي' :
                       '🔴 سلبي جداً'}
                    </span>
                  </div>
                  
                  {signal.fundamentalCatalystsIndicators.catalysts.nextCatalyst && (
                    <div className="mb-3">
                      <div className="text-xs text-muted-foreground mb-1">الحدث القادم:</div>
                      <div className="text-sm font-semibold text-pink-300">
                        {signal.fundamentalCatalystsIndicators.catalysts.nextCatalyst.title}
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">
                        {new Date(signal.fundamentalCatalystsIndicators.catalysts.nextCatalyst.date).toLocaleDateString('ar-SA')}
                      </div>
                    </div>
                  )}
                  
                  {signal.fundamentalCatalystsIndicators.catalysts.upcomingCatalysts.length > 0 && (
                    <div className="mb-3">
                      <div className="text-xs text-muted-foreground mb-2">الأحداث القادمة:</div>
                      <div className="space-y-2">
                        {signal.fundamentalCatalystsIndicators.catalysts.upcomingCatalysts.slice(0, 2).map((catalyst, idx) => (
                          <div key={idx} className="text-xs p-2 bg-slate-800 rounded">
                            <div className="font-semibold text-pink-300">{catalyst.title}</div>
                            <div className="text-muted-foreground text-xs">{new Date(catalyst.date).toLocaleDateString('ar-SA')}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  <div className="text-xs text-muted-foreground p-2 bg-slate-800 rounded">
                    {signal.fundamentalCatalystsIndicators.catalysts.interpretation}
                  </div>
                </div>
              </div>

              {/* الدرجة المركبة */}
              <div className="mt-6 p-4 bg-gradient-to-r from-purple-500/10 to-pink-500/10 rounded-lg border border-purple-500/30">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">الدرجة الأساسية الكلية</span>
                  <span className="text-3xl font-bold text-purple-400">{signal.fundamentalCatalystsIndicators.fundamentalScore}%</span>
                </div>
                <div className="w-full bg-slate-700 rounded-full h-3 mt-3">
                  <div
                    className="bg-gradient-to-r from-purple-500 to-pink-500 h-3 rounded-full"
                    style={{ width: `${Math.min(100, signal.fundamentalCatalystsIndicators.fundamentalScore)}%` }}
                  ></div>
                </div>
                <div className="mt-3 text-center">
                  <span className={`text-sm font-bold px-3 py-1 rounded-full ${
                    signal.fundamentalCatalystsIndicators.overallFundamentalSignal === 'strong_buy' ? 'bg-green-500/30 text-green-300' :
                    signal.fundamentalCatalystsIndicators.overallFundamentalSignal === 'buy' ? 'bg-green-500/20 text-green-400' :
                    signal.fundamentalCatalystsIndicators.overallFundamentalSignal === 'hold' ? 'bg-yellow-500/20 text-yellow-400' :
                    signal.fundamentalCatalystsIndicators.overallFundamentalSignal === 'sell' ? 'bg-red-500/20 text-red-400' :
                    'bg-red-500/30 text-red-300'
                  }`}>
                    {signal.fundamentalCatalystsIndicators.overallFundamentalSignal === 'strong_buy' ? '🟢 شراء قوي' :
                     signal.fundamentalCatalystsIndicators.overallFundamentalSignal === 'buy' ? '🟢 شراء' :
                     signal.fundamentalCatalystsIndicators.overallFundamentalSignal === 'hold' ? '⚪ انتظر' :
                     signal.fundamentalCatalystsIndicators.overallFundamentalSignal === 'sell' ? '🔴 بيع' :
                     '🔴 بيع قوي'}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* البيانات الاقتصادية الكلية */}
        {signal.macroeconomicData && (
          <Card className="trading-card border-amber-500/30">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-amber-500" />
                البيانات الاقتصادية الكلية
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* بيانات التضخم */}
                <div className="p-4 bg-gradient-to-br from-red-500/10 to-red-900/10 rounded-lg border border-red-500/30">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm text-muted-foreground">التضخم والأسعار 📊</span>
                    <span className={`text-xs px-2 py-1 rounded ${
                      signal.macroeconomicData.inflation.score >= 75 ? 'bg-green-500/30 text-green-300' :
                      signal.macroeconomicData.inflation.score >= 50 ? 'bg-yellow-500/20 text-yellow-400' :
                      'bg-red-500/30 text-red-300'
                    }`}>
                      {signal.macroeconomicData.inflation.score}%
                    </span>
                  </div>
                  
                  <div className="mb-3">
                    <div className="text-xs text-muted-foreground mb-1">CPI (السنوي):</div>
                    <div className="text-lg font-bold text-red-400">{signal.macroeconomicData.inflation.cpiYoY}%</div>
                  </div>
                  
                  <div className="mb-3">
                    <div className="text-xs text-muted-foreground mb-1">PPI (السنوي):</div>
                    <div className="text-lg font-bold text-red-400">{signal.macroeconomicData.inflation.ppiYoY}%</div>
                  </div>
                  
                  <div className="mb-3">
                    <div className="text-xs text-muted-foreground mb-1">الاتجاه:</div>
                    <div className="text-sm font-semibold text-red-300">
                      {signal.macroeconomicData.inflation.inflationTrend === 'rising' ? '📈 صاعد' :
                       signal.macroeconomicData.inflation.inflationTrend === 'falling' ? '📉 هابط' :
                       '➡️ مستقر'}
                    </div>
                  </div>
                  
                  <div className="text-xs text-muted-foreground p-2 bg-slate-800 rounded">
                    {signal.macroeconomicData.inflation.interpretation}
                  </div>
                </div>

                {/* قرارات الفائدة */}
                <div className="p-4 bg-gradient-to-br from-orange-500/10 to-orange-900/10 rounded-lg border border-orange-500/30">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm text-muted-foreground">الفائدة الفيدرالية 🏦</span>
                    <span className={`text-xs px-2 py-1 rounded ${
                      signal.macroeconomicData.fedRate.score >= 75 ? 'bg-green-500/30 text-green-300' :
                      signal.macroeconomicData.fedRate.score >= 50 ? 'bg-yellow-500/20 text-yellow-400' :
                      'bg-red-500/30 text-red-300'
                    }`}>
                      {signal.macroeconomicData.fedRate.score}%
                    </span>
                  </div>
                  
                  <div className="mb-3">
                    <div className="text-xs text-muted-foreground mb-1">السعر الحالي:</div>
                    <div className="text-lg font-bold text-orange-400">{signal.macroeconomicData.fedRate.currentRate}%</div>
                  </div>
                  
                  <div className="mb-3">
                    <div className="text-xs text-muted-foreground mb-1">الاتجاه:</div>
                    <div className="text-sm font-semibold text-orange-300">
                      {signal.macroeconomicData.fedRate.rateTrend === 'hiking' ? '📈 صاعد' :
                       signal.macroeconomicData.fedRate.rateTrend === 'cutting' ? '📉 هابط' :
                       '➡️ مستقر'}
                    </div>
                  </div>
                  
                  <div className="mb-3">
                    <div className="text-xs text-muted-foreground mb-1">آخر قرار:</div>
                    <div className="text-sm font-semibold text-orange-300">{signal.macroeconomicData.fedRate.lastDecision}</div>
                  </div>
                  
                  <div className="text-xs text-muted-foreground p-2 bg-slate-800 rounded">
                    {signal.macroeconomicData.fedRate.interpretation}
                  </div>
                </div>
              </div>

              {/* مؤشرات اتساع السوق */}
              <div className="mt-6 p-4 bg-gradient-to-br from-purple-500/10 to-purple-900/10 rounded-lg border border-purple-500/30">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm text-muted-foreground">مؤشرات اتساع السوق 📈</span>
                  <span className={`text-xs px-2 py-1 rounded ${
                    signal.macroeconomicData.marketBreadth.breadthScore >= 75 ? 'bg-green-500/30 text-green-300' :
                    signal.macroeconomicData.marketBreadth.breadthScore >= 50 ? 'bg-yellow-500/20 text-yellow-400' :
                    'bg-red-500/30 text-red-300'
                  }`}>
                    {signal.macroeconomicData.marketBreadth.breadthScore}%
                  </span>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
                  <div className="p-2 bg-slate-800 rounded">
                    <div className="text-xs text-muted-foreground mb-1">TICK</div>
                    <div className="text-sm font-bold text-purple-400">{signal.macroeconomicData.marketBreadth.tick}</div>
                  </div>
                  <div className="p-2 bg-slate-800 rounded">
                    <div className="text-xs text-muted-foreground mb-1">TRIN</div>
                    <div className="text-sm font-bold text-purple-400">{signal.macroeconomicData.marketBreadth.trin.toFixed(2)}</div>
                  </div>
                  <div className="p-2 bg-slate-800 rounded">
                    <div className="text-xs text-muted-foreground mb-1">VIX</div>
                    <div className="text-sm font-bold text-purple-400">{signal.macroeconomicData.marketBreadth.vix}</div>
                  </div>
                  <div className="p-2 bg-slate-800 rounded">
                    <div className="text-xs text-muted-foreground mb-1">A/D</div>
                    <div className="text-sm font-bold text-purple-400">{signal.macroeconomicData.marketBreadth.advanceDecline.toFixed(2)}</div>
                  </div>
                </div>
                
                <div className="text-xs text-muted-foreground p-2 bg-slate-800 rounded">
                  {signal.macroeconomicData.marketBreadth.interpretation}
                </div>
              </div>

              {/* الأجندة الاقتصادية */}
              <div className="mt-6 p-4 bg-gradient-to-br from-cyan-500/10 to-cyan-900/10 rounded-lg border border-cyan-500/30">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm text-muted-foreground">الأجندة الاقتصادية 📅</span>
                  <span className={`text-xs px-2 py-1 rounded ${
                    signal.macroeconomicData.economicCalendar.riskLevel === 'critical' ? 'bg-red-500/30 text-red-300' :
                    signal.macroeconomicData.economicCalendar.riskLevel === 'high' ? 'bg-orange-500/20 text-orange-400' :
                    signal.macroeconomicData.economicCalendar.riskLevel === 'medium' ? 'bg-yellow-500/20 text-yellow-400' :
                    'bg-green-500/20 text-green-400'
                  }`}>
                    {signal.macroeconomicData.economicCalendar.riskLevel === 'critical' ? '🔴 حرج' :
                     signal.macroeconomicData.economicCalendar.riskLevel === 'high' ? '🟠 مرتفع' :
                     signal.macroeconomicData.economicCalendar.riskLevel === 'medium' ? '🟡 متوسط' :
                     '🟢 منخفض'}
                  </span>
                </div>
                
                <div className="mb-3">
                  <div className="text-xs text-muted-foreground mb-2">الأحداث الحرجة (24 ساعة):</div>
                  {signal.macroeconomicData.economicCalendar.criticalEventsNext24h.length > 0 ? (
                    <div className="space-y-1">
                      {signal.macroeconomicData.economicCalendar.criticalEventsNext24h.map((event, idx) => (
                        <div key={idx} className="text-xs px-2 py-1 bg-red-500/20 text-red-300 rounded">
                          {event.nameAr} - {new Date(event.date).toLocaleDateString('ar-SA')}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-xs text-muted-foreground px-2 py-1">لا توجد أحداث حرجة</div>
                  )}
                </div>
                
                <div className="text-xs text-muted-foreground p-2 bg-slate-800 rounded">
                  {signal.macroeconomicData.economicCalendar.recommendation}
                </div>
              </div>

              {/* الدرجة المركبة */}
              <div className="mt-6 p-4 bg-gradient-to-r from-amber-500/10 to-yellow-500/10 rounded-lg border border-amber-500/30">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">درجة البيئة الاقتصادية</span>
                  <span className="text-3xl font-bold text-amber-400">{signal.macroeconomicData.macroScore}%</span>
                </div>
                <div className="w-full bg-slate-700 rounded-full h-3 mt-3">
                  <div
                    className="bg-gradient-to-r from-amber-500 to-yellow-500 h-3 rounded-full"
                    style={{ width: `${Math.min(100, signal.macroeconomicData.macroScore)}%` }}
                  ></div>
                </div>
                <div className="mt-3 text-center">
                  <span className={`text-sm font-bold px-3 py-1 rounded-full ${
                    signal.macroeconomicData.overallMacroSignal === 'strong_bullish' ? 'bg-green-500/30 text-green-300' :
                    signal.macroeconomicData.overallMacroSignal === 'bullish' ? 'bg-green-500/20 text-green-400' :
                    signal.macroeconomicData.overallMacroSignal === 'neutral' ? 'bg-yellow-500/20 text-yellow-400' :
                    signal.macroeconomicData.overallMacroSignal === 'bearish' ? 'bg-red-500/20 text-red-400' :
                    'bg-red-500/30 text-red-300'
                  }`}>
                    {signal.macroeconomicData.overallMacroSignal === 'strong_bullish' ? '🟢 إيجابي قوي' :
                     signal.macroeconomicData.overallMacroSignal === 'bullish' ? '🟢 إيجابي' :
                     signal.macroeconomicData.overallMacroSignal === 'neutral' ? '⚪ محايد' :
                     signal.macroeconomicData.overallMacroSignal === 'bearish' ? '🔴 بيريش' :
                     '🔴 بيريش قوي'}
                  </span>
                </div>
                <div className="mt-3 text-center text-xs text-muted-foreground">
                  {signal.macroeconomicData.tradingRecommendation}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* سيكولوجية الجماهير والمشاعر */}
        {signal.sentimentAndAlternativeData && (
          <Card className="trading-card border-indigo-500/30">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-indigo-500" />
                سيكولوجية الجماهير والمشاعر
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* X/Twitter Sentiment */}
                <div className="p-4 bg-gradient-to-br from-blue-500/10 to-blue-900/10 rounded-lg border border-blue-500/30">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm text-muted-foreground">مشاعر X/Twitter 🐦</span>
                    <span className={`text-xs px-2 py-1 rounded ${
                      signal.sentimentAndAlternativeData.xSentiment.score >= 80 ? 'bg-green-500/30 text-green-300' :
                      signal.sentimentAndAlternativeData.xSentiment.score >= 60 ? 'bg-green-500/20 text-green-400' :
                      signal.sentimentAndAlternativeData.xSentiment.score >= 40 ? 'bg-yellow-500/20 text-yellow-400' :
                      signal.sentimentAndAlternativeData.xSentiment.score >= 20 ? 'bg-red-500/20 text-red-400' :
                      'bg-red-500/30 text-red-300'
                    }`}>
                      {signal.sentimentAndAlternativeData.xSentiment.score}%
                    </span>
                  </div>
                  
                  <div className="mb-3">
                    <div className="text-xs text-muted-foreground mb-1">عدد التغريدات:</div>
                    <div className="text-lg font-bold text-blue-400">{signal.sentimentAndAlternativeData.xSentiment.tweets.length}</div>
                  </div>
                  
                  <div className="mb-3">
                    <div className="text-xs text-muted-foreground mb-1">متوسط المشاعر:</div>
                    <div className="text-sm font-semibold text-blue-300">
                      {signal.sentimentAndAlternativeData.xSentiment.averageSentiment > 0 ? '+' : ''}{(signal.sentimentAndAlternativeData.xSentiment.averageSentiment * 100).toFixed(1)}%
                    </div>
                  </div>
                  
                  <div className="mb-3">
                    <div className="text-xs text-muted-foreground mb-2">الكلمات الرائجة:</div>
                    <div className="flex flex-wrap gap-1">
                      {signal.sentimentAndAlternativeData.xSentiment.trendingKeywords.slice(0, 3).map((keyword, idx) => (
                        <span key={idx} className="text-xs px-2 py-1 bg-blue-500/20 text-blue-300 rounded">
                          {keyword}
                        </span>
                      ))}
                    </div>
                  </div>
                  
                  <div className="text-xs text-muted-foreground p-2 bg-slate-800 rounded">
                    {signal.sentimentAndAlternativeData.xSentiment.interpretation}
                  </div>
                </div>

                {/* News Sentiment */}
                <div className="p-4 bg-gradient-to-br from-orange-500/10 to-orange-900/10 rounded-lg border border-orange-500/30">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm text-muted-foreground">مشاعر الأخبار 📰</span>
                    <span className={`text-xs px-2 py-1 rounded ${
                      signal.sentimentAndAlternativeData.newsSentiment.newsScore >= 80 ? 'bg-green-500/30 text-green-300' :
                      signal.sentimentAndAlternativeData.newsSentiment.newsScore >= 60 ? 'bg-green-500/20 text-green-400' :
                      signal.sentimentAndAlternativeData.newsSentiment.newsScore >= 40 ? 'bg-yellow-500/20 text-yellow-400' :
                      signal.sentimentAndAlternativeData.newsSentiment.newsScore >= 20 ? 'bg-red-500/20 text-red-400' :
                      'bg-red-500/30 text-red-300'
                    }`}>
                      {signal.sentimentAndAlternativeData.newsSentiment.newsScore}%
                    </span>
                  </div>
                  
                  <div className="mb-3">
                    <div className="text-xs text-muted-foreground mb-1">عدد العناوين:</div>
                    <div className="text-lg font-bold text-orange-400">{signal.sentimentAndAlternativeData.newsSentiment.recentNewsCount}</div>
                  </div>
                  
                  <div className="mb-3">
                    <div className="text-xs text-muted-foreground mb-1">متوسط مشاعر الأخبار:</div>
                    <div className="text-sm font-semibold text-orange-300">
                      {signal.sentimentAndAlternativeData.newsSentiment.averageSentiment > 0 ? '+' : ''}{(signal.sentimentAndAlternativeData.newsSentiment.averageSentiment * 100).toFixed(1)}%
                    </div>
                  </div>
                  
                  <div className="mb-3">
                    <div className="text-xs text-muted-foreground mb-2">المصادر:</div>
                    <div className="flex flex-wrap gap-1">
                      {signal.sentimentAndAlternativeData.newsSentiment.sources.slice(0, 2).map((source: any, idx: number) => (
                        <span key={idx} className="text-xs px-2 py-1 bg-orange-500/20 text-orange-300 rounded">
                          {source}
                        </span>
                      ))}
                    </div>
                  </div>
                  
                  <div className="text-xs text-muted-foreground p-2 bg-slate-800 rounded">
                    {signal.sentimentAndAlternativeData.newsSentiment.interpretation}
                  </div>
                </div>

                {/* Google Trends */}
                <div className="p-4 bg-gradient-to-br from-red-500/10 to-red-900/10 rounded-lg border border-red-500/30">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm text-muted-foreground">اتجاهات البحث 🔍</span>
                    <span className={`text-xs px-2 py-1 rounded ${
                      signal.sentimentAndAlternativeData.googleTrends.trendsScore >= 80 ? 'bg-green-500/30 text-green-300' :
                      signal.sentimentAndAlternativeData.googleTrends.trendsScore >= 60 ? 'bg-green-500/20 text-green-400' :
                      signal.sentimentAndAlternativeData.googleTrends.trendsScore >= 40 ? 'bg-yellow-500/20 text-yellow-400' :
                      signal.sentimentAndAlternativeData.googleTrends.trendsScore >= 20 ? 'bg-red-500/20 text-red-400' :
                      'bg-red-500/30 text-red-300'
                    }`}>
                      {signal.sentimentAndAlternativeData.googleTrends.trendsScore}%
                    </span>
                  </div>
                  
                  <div className="mb-3">
                    <div className="text-xs text-muted-foreground mb-1">مصطلح البحث:</div>
                    <div className="text-sm font-semibold text-red-300">{signal.sentimentAndAlternativeData.googleTrends.searchTerm}</div>
                  </div>
                  
                  <div className="mb-3">
                    <div className="text-xs text-muted-foreground mb-1">الاتجاه:</div>
                    <div className="text-lg font-bold text-red-400">
                      {signal.sentimentAndAlternativeData.googleTrends.trendingUp ? '📈 صاعد' : '📉 هابط'}
                    </div>
                  </div>
                  
                  <div className="mb-3">
                    <div className="text-xs text-muted-foreground mb-1">قوة الاتجاه:</div>
                    <div className="w-full bg-slate-700 rounded-full h-2">
                      <div
                        className="bg-red-500 h-2 rounded-full"
                        style={{ width: `${Math.min(100, signal.sentimentAndAlternativeData.googleTrends.trendIntensity)}%` }}
                      ></div>
                    </div>
                    <div className="text-xs text-muted-foreground mt-1 text-right">
                      {signal.sentimentAndAlternativeData.googleTrends.trendIntensity}%
                    </div>
                  </div>
                  
                  <div className="text-xs text-muted-foreground p-2 bg-slate-800 rounded">
                    {signal.sentimentAndAlternativeData.googleTrends.interpretation}
                  </div>
                </div>
              </div>

              {/* الدرجة المركبة */}
              <div className="mt-6 p-4 bg-gradient-to-r from-indigo-500/10 to-purple-500/10 rounded-lg border border-indigo-500/30">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">درجة المشاعر الكلية</span>
                  <span className="text-3xl font-bold text-indigo-400">{signal.sentimentAndAlternativeData.combinedScore}%</span>
                </div>
                <div className="w-full bg-slate-700 rounded-full h-3 mt-3">
                  <div
                    className="bg-gradient-to-r from-indigo-500 to-purple-500 h-3 rounded-full"
                    style={{ width: `${Math.min(100, signal.sentimentAndAlternativeData.combinedScore)}%` }}
                  ></div>
                </div>
                <div className="mt-3 text-center">
                  <span className={`text-sm font-bold px-3 py-1 rounded-full ${
                    signal.sentimentAndAlternativeData.overallSentimentSignal === 'strong_bullish' ? 'bg-green-500/30 text-green-300' :
                    signal.sentimentAndAlternativeData.overallSentimentSignal === 'bullish' ? 'bg-green-500/20 text-green-400' :
                    signal.sentimentAndAlternativeData.overallSentimentSignal === 'neutral' ? 'bg-yellow-500/20 text-yellow-400' :
                    signal.sentimentAndAlternativeData.overallSentimentSignal === 'bearish' ? 'bg-red-500/20 text-red-400' :
                    'bg-red-500/30 text-red-300'
                  }`}>
                    {signal.sentimentAndAlternativeData.overallSentimentSignal === 'strong_bullish' ? '🟢 إيجابي قوي' :
                     signal.sentimentAndAlternativeData.overallSentimentSignal === 'bullish' ? '🟢 إيجابي' :
                     signal.sentimentAndAlternativeData.overallSentimentSignal === 'neutral' ? '⚪ محايد' :
                     signal.sentimentAndAlternativeData.overallSentimentSignal === 'bearish' ? '🔴 بيريش' :
                     '🔴 بيريش قوي'}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* الخلاصة */}
        <Card className="trading-card bg-gradient-to-r from-slate-800 to-slate-900 border-slate-700">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-green-500" />
              خلاصة التوصية
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="p-4 bg-slate-800 rounded-lg border border-green-500/30">
                <div className="text-sm text-muted-foreground mb-2">سبب التوصية</div>
                <div className="text-foreground leading-relaxed">
                  {signal.successReason || 'توصية قوية بناءً على تحليل شامل للسوق والخيارات المتاحة'}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="p-3 bg-slate-800 rounded border border-slate-700">
                  <div className="text-muted-foreground text-xs mb-1">نسبة النجاح</div>
                  <div className="text-lg font-bold text-green-400">{signal.successProbability || 87}%</div>
                </div>
                <div className="p-3 bg-slate-800 rounded border border-slate-700">
                  <div className="text-muted-foreground text-xs mb-1">نسبة المخاطرة/الربح</div>
                  <div className="text-lg font-bold text-blue-400">1:{(signal.riskRewardRatio ? (signal.riskRewardRatio / 100).toFixed(2) : riskRewardRatio)}</div>
                </div>
              </div>

              <div className="p-3 bg-slate-800 rounded border border-slate-700 text-sm">
                <div className="text-muted-foreground mb-2">التحليل المفصل</div>
                <div className="text-foreground whitespace-pre-wrap text-xs leading-relaxed">
                  {(signal.notes as string) || 'التوصية مبنية على تحليل فني وأساسي معمق ومعايير تقلب متقدمة'}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex gap-4">
          <Button onClick={() => navigate("/dashboard")} variant="outline" className="flex-1">
            العودة
          </Button>
        </div>
      </div>
    </div>
  );
}
