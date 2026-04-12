import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Target, TrendingUp } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";

export default function GoalTracker() {
  const { user } = useAuth();
  const [, navigate] = useLocation();

  const { data: portfolioStats } = trpc.portfolio.stats.useQuery(undefined, {
    enabled: !!user,
  });

  const { data: stats } = trpc.portfolio.calculateStats.useQuery(undefined, {
    enabled: !!user,
  });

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

  const formatCurrency = (cents: number) => {
    return `$${(cents / 100).toFixed(2)}`;
  };

  const yearlyTarget = portfolioStats?.yearlyTarget || 10000000; // $100,000
  const monthlyTarget = portfolioStats?.monthlyTarget || 833333; // ~$8,333
  const totalProfit = portfolioStats?.totalProfitLoss || 0;
  const currentMonth = new Date().getMonth() + 1;
  const monthlyProgress = totalProfit / currentMonth;
  const projectedYearly = monthlyProgress * 12;

  const yearlyProgress = (totalProfit / yearlyTarget) * 100;
  const monthlyProgress_pct = (monthlyProgress / monthlyTarget) * 100;

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-8">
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
            <h1 className="text-3xl font-bold text-foreground">متتبع الأهداف المالية</h1>
            <p className="text-muted-foreground">تتبع تقدمك نحو هدف 100,000 دولار سنوياً</p>
          </div>
        </div>

        {/* Main Goals */}
        <div className="dashboard-grid-2">
          {/* Yearly Goal */}
          <Card className="trading-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="w-5 h-5 text-yellow-500" />
                الهدف السنوي
              </CardTitle>
              <CardDescription>2026</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-muted-foreground">التقدم</span>
                  <span className="text-lg font-bold text-yellow-500">
                    {Math.round(yearlyProgress)}%
                  </span>
                </div>
                <div className="w-full bg-card rounded-full h-3 overflow-hidden border border-border">
                  <div
                    className="bg-gradient-to-r from-yellow-500 to-yellow-600 h-full transition-all duration-500"
                    style={{ width: `${Math.min(yearlyProgress, 100)}%` }}
                  ></div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">المتحقق</span>
                  <span className="font-bold text-green-500">
                    {formatCurrency(totalProfit)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">الهدف</span>
                  <span className="font-bold text-foreground">
                    {formatCurrency(yearlyTarget)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">المتبقي</span>
                  <span className="font-bold text-yellow-500">
                    {formatCurrency(yearlyTarget - totalProfit)}
                  </span>
                </div>
              </div>

              <div className="bg-popover rounded-lg p-3">
                <p className="text-sm text-muted-foreground mb-1">الإسقاط السنوي</p>
                <p className="text-2xl font-bold text-foreground">
                  {formatCurrency(projectedYearly)}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Monthly Goal */}
          <Card className="trading-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-green-500" />
                الهدف الشهري
              </CardTitle>
              <CardDescription>{new Date().toLocaleDateString("ar-SA", { month: "long", year: "numeric" })}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-muted-foreground">التقدم</span>
                  <span className="text-lg font-bold text-green-500">
                    {Math.round(monthlyProgress_pct)}%
                  </span>
                </div>
                <div className="w-full bg-card rounded-full h-3 overflow-hidden border border-border">
                  <div
                    className="bg-gradient-to-r from-green-500 to-green-600 h-full transition-all duration-500"
                    style={{ width: `${Math.min(monthlyProgress_pct, 100)}%` }}
                  ></div>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">المتحقق هذا الشهر</span>
                  <span className="font-bold text-green-500">
                    {formatCurrency(monthlyProgress)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">الهدف الشهري</span>
                  <span className="font-bold text-foreground">
                    {formatCurrency(monthlyTarget)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">المتبقي</span>
                  <span className="font-bold text-green-500">
                    {formatCurrency(Math.max(0, monthlyTarget - monthlyProgress))}
                  </span>
                </div>
              </div>

              <div className="bg-popover rounded-lg p-3">
                <p className="text-sm text-muted-foreground mb-1">متوسط يومي</p>
                <p className="text-2xl font-bold text-foreground">
                  {formatCurrency(monthlyProgress / Math.max(1, new Date().getDate()))}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Performance Metrics */}
        <Card className="trading-card">
          <CardHeader>
            <CardTitle>مقاييس الأداء</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-green-500/10 rounded-lg p-4">
                <label className="text-sm text-muted-foreground">عدد الصفقات الناجحة</label>
                <p className="text-3xl font-bold text-green-500 mt-2">
                  {stats?.winCount || 0}
                </p>
              </div>
              <div className="bg-red-500/10 rounded-lg p-4">
                <label className="text-sm text-muted-foreground">عدد الصفقات الخاسرة</label>
                <p className="text-3xl font-bold text-red-500 mt-2">
                  {stats?.lossCount || 0}
                </p>
              </div>
              <div className="bg-yellow-500/10 rounded-lg p-4">
                <label className="text-sm text-muted-foreground">نسبة النجاح</label>
                <p className="text-3xl font-bold text-yellow-500 mt-2">
                  {stats?.winRate || 0}%
                </p>
              </div>
              <div className="bg-blue-500/10 rounded-lg p-4">
                <label className="text-sm text-muted-foreground">إجمالي الصفقات</label>
                <p className="text-3xl font-bold text-blue-500 mt-2">
                  {(stats?.winCount || 0) + (stats?.lossCount || 0)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Average Win/Loss */}
        <div className="dashboard-grid-2">
          <Card className="trading-card border-green-500/30">
            <CardHeader>
              <CardTitle className="text-green-500">متوسط الربح</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-4xl font-bold text-green-500 font-mono">
                {formatCurrency(stats?.averageWin || 0)}
              </p>
              <p className="text-sm text-muted-foreground mt-2">
                من {stats?.winCount || 0} صفقة ناجحة
              </p>
            </CardContent>
          </Card>

          <Card className="trading-card border-red-500/30">
            <CardHeader>
              <CardTitle className="text-red-500">متوسط الخسارة</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-4xl font-bold text-red-500 font-mono">
                {formatCurrency(stats?.averageLoss || 0)}
              </p>
              <p className="text-sm text-muted-foreground mt-2">
                من {stats?.lossCount || 0} صفقة خاسرة
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Recommendations */}
        <Card className="trading-card">
          <CardHeader>
            <CardTitle>التوصيات</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {yearlyProgress < 25 && (
              <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4">
                <p className="text-sm text-yellow-400">
                  ⚠️ أنت متأخر عن الجدول الزمني. تحتاج إلى زيادة عدد الصفقات أو حجم الصفقات.
                </p>
              </div>
            )}
            {stats && stats.winRate < 85 && (
              <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4">
                <p className="text-sm text-yellow-400">
                  ⚠️ نسبة النجاح أقل من 85%. ركز على تحسين معايير الدخول والخروج.
                </p>
              </div>
            )}
            {stats && stats.averageLoss > stats.averageWin * 2 && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4">
                <p className="text-sm text-red-400">
                  ⚠️ نسبة المخاطرة/العائد سيئة. تحتاج إلى تحسين إدارة المخاطر.
                </p>
              </div>
            )}
            {yearlyProgress >= 100 && (
              <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4">
                <p className="text-sm text-green-400">
                  ✅ مبروك! لقد حققت هدفك السنوي!
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex gap-4">
          <Button onClick={() => navigate("/dashboard")} variant="outline" className="flex-1">
            العودة
          </Button>
          <Button onClick={() => navigate("/trades")} className="flex-1 bg-blue-600 hover:bg-blue-700">
            عرض سجل الصفقات
          </Button>
        </div>
      </div>
    </div>
  );
}
