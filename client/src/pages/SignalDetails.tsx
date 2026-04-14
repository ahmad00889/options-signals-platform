import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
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

  const formatCurrency = (cents: number) => {
    return `$${(cents / 100).toFixed(2)}`;
  };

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
  const riskRewardRatio = (profitPotential / riskAmount).toFixed(2);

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
                <label className="text-sm text-muted-foreground">سعر التنفيذ (Strike)</label>
                <p className="text-lg font-bold text-foreground mt-1 font-mono">
                  {formatCurrency(signal.strikePrice)}
                </p>
              </div>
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
                <label className="text-sm text-muted-foreground">السعر</label>
                <p className="metric-value text-green-500 font-mono">
                  {formatCurrency(signal.entryPrice)}
                </p>
              </div>
              <div>
                <label className="text-sm text-muted-foreground">التاريخ</label>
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
                <label className="text-sm text-muted-foreground">تاريخ الانتهاء</label>
                <p className="text-sm text-foreground">
                  {formatDate(signal.expirationDate)}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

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

        {/* Actions */}
        <div className="flex gap-4">
          <Button onClick={() => navigate("/dashboard")} variant="outline" className="flex-1">
            العودة
          </Button>
          <Button className="flex-1 bg-green-600 hover:bg-green-700">
            تنفيذ الصفقة
          </Button>
        </div>
      </div>
    </div>
  );
}
