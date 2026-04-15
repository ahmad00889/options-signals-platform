import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowUpRight, ArrowDownLeft, TrendingUp, Zap } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";

export default function Dashboard() {
  const { user } = useAuth();
  const [, navigate] = useLocation();

  const { data: signals, isLoading: signalsLoading } = trpc.signals.list.useQuery(undefined, {
    enabled: !!user,
  });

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
            <CardTitle>مرحباً بك</CardTitle>
            <CardDescription>يرجى تسجيل الدخول للوصول إلى لوحة التحكم</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  const formatCurrency = (cents: number) => {
    return `$${(cents / 100).toFixed(2)}`;
  };

  const formatPercent = (value: number) => {
    return `${(value / 100).toFixed(2)}%`;
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-bold text-foreground">لوحة التحكم</h1>
            <p className="text-muted-foreground mt-2">مرحباً {user?.name || "المتداول"}</p>
          </div>
          <Button onClick={() => navigate("/signals/new")} className="bg-green-600 hover:bg-green-700">
            <Zap className="w-4 h-4 mr-2" />
            توصية جديدة
          </Button>
        </div>

        {/* Key Metrics */}
        <div className="dashboard-grid-4">
          <Card className="trading-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">الرصيد الحالي</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="metric-value text-green-500">
                {formatCurrency(portfolioStats?.currentBalance || 0)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                من {formatCurrency(portfolioStats?.totalCapital || 0)}
              </p>
            </CardContent>
          </Card>

          <Card className="trading-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">الربح/الخسارة</CardTitle>
            </CardHeader>
            <CardContent>
              <div className={`metric-value ${portfolioStats?.totalProfitLoss! > 0 ? "text-green-500" : "text-red-500"}`}>
                {formatCurrency(portfolioStats?.totalProfitLoss || 0)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {formatPercent((portfolioStats?.totalProfitLoss! / (portfolioStats?.totalCapital || 1)) * 10000)}
              </p>
            </CardContent>
          </Card>

          <Card className="trading-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">نسبة النجاح</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="metric-value text-yellow-500">
                {stats?.winRate || 0}%
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {stats?.winCount || 0} ربح / {stats?.lossCount || 0} خسارة
              </p>
            </CardContent>
          </Card>

          <Card className="trading-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">الهدف السنوي</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="metric-value text-blue-500">
                {formatCurrency(portfolioStats?.yearlyTarget || 0)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                المتحقق: {formatCurrency(portfolioStats?.totalProfitLoss || 0)}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Active Signals */}
        <Card className="trading-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-green-500" />
              التوصيات النشطة
            </CardTitle>
            <CardDescription>
              {signals?.length || 0} توصية نشطة حالياً
            </CardDescription>
          </CardHeader>
          <CardContent>
            {signalsLoading ? (
              <div className="text-center py-8 text-muted-foreground">جاري التحميل...</div>
            ) : signals && signals.length > 0 ? (
              <div className="space-y-4">
                {signals.map((signal) => (
                  <div
                    key={signal.id}
                    className="border border-border rounded-lg p-4 hover:bg-popover/50 transition-colors cursor-pointer"
                    onClick={() => navigate(`/signals/${signal.id}`)}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="text-lg font-bold text-foreground">{signal.symbol}</h3>
                          <Badge variant="outline" className="signal-badge-active">
                            نشط
                          </Badge>
                          <span className="strategy-tag">{signal.strategyType.replace(/_/g, " ")}</span>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                          <div>
                            <span className="text-muted-foreground">سعر الدخول</span>
                            <p className="font-mono font-bold text-foreground">
                              ${(signal.entryPrice / 100).toFixed(2)}
                            </p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">الهدف</span>
                            <p className="font-mono font-bold text-green-500">
                              ${(signal.exitPrice / 100).toFixed(2)}
                            </p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">وقف الخسارة</span>
                            <p className="font-mono font-bold text-red-500">
                              ${(signal.stopLoss / 100).toFixed(2)}
                            </p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">احتمالية النجاح</span>
                            <p className="font-mono font-bold text-yellow-500">
                              {signal.successProbability}%
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        {(() => {
                          const isBullish = signal.strategyType.includes('bull');
                          return isBullish ? (
                            <ArrowUpRight className="w-6 h-6 text-green-500" />
                          ) : (
                            <ArrowDownLeft className="w-6 h-6 text-red-500" />
                          );
                        })()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-muted-foreground mb-4">لا توجد توصيات نشطة حالياً</p>
                <Button onClick={() => navigate("/signals/new")} variant="outline">
                  إنشاء توصية جديدة
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <div className="dashboard-grid-3">
          <Button
            onClick={() => navigate("/trades")}
            variant="outline"
            className="h-auto py-4 flex flex-col items-center gap-2"
          >
            <TrendingUp className="w-6 h-6" />
            <span>سجل الصفقات</span>
          </Button>
          <Button
            onClick={() => navigate("/goal-tracker")}
            variant="outline"
            className="h-auto py-4 flex flex-col items-center gap-2"
          >
            <Zap className="w-6 h-6" />
            <span>متتبع الأهداف</span>
          </Button>
          <Button
            onClick={() => navigate("/risk-calculator")}
            variant="outline"
            className="h-auto py-4 flex flex-col items-center gap-2"
          >
            <TrendingUp className="w-6 h-6" />
            <span>حاسبة المخاطر</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
