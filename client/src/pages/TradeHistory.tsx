import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Download } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";

export default function TradeHistory() {
  const { user } = useAuth();
  const [, navigate] = useLocation();

  const { data: trades, isLoading } = trpc.trades.list.useQuery(undefined, {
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

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString("ar-SA", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const closedTrades = trades?.filter((t) => t.status === "closed") || [];
  const openTrades = trades?.filter((t) => t.status === "open") || [];

  const totalProfit = closedTrades.reduce((sum, t) => sum + (t.profitLoss || 0), 0);
  const winCount = closedTrades.filter((t) => t.profitLoss! > 0).length;
  const lossCount = closedTrades.filter((t) => t.profitLoss! < 0).length;

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              onClick={() => navigate("/dashboard")}
              variant="ghost"
              size="icon"
            >
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-foreground">سجل الصفقات</h1>
              <p className="text-muted-foreground">جميع صفقاتك المنفذة</p>
            </div>
          </div>
          <Button variant="outline" className="gap-2">
            <Download className="w-4 h-4" />
            تصدير
          </Button>
        </div>

        {/* Summary Stats */}
        <div className="dashboard-grid-4">
          <Card className="trading-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                إجمالي الصفقات
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="metric-value">{closedTrades.length}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {openTrades.length} مفتوحة
              </p>
            </CardContent>
          </Card>

          <Card className="trading-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                الأرباح
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="metric-value text-green-500">
                {formatCurrency(totalProfit)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {winCount} صفقة رابحة
              </p>
            </CardContent>
          </Card>

          <Card className="trading-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                نسبة النجاح
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="metric-value text-yellow-500">
                {closedTrades.length > 0
                  ? Math.round((winCount / closedTrades.length) * 100)
                  : 0}
                %
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {lossCount} صفقة خاسرة
              </p>
            </CardContent>
          </Card>

          <Card className="trading-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                متوسط الربح
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="metric-value text-blue-500">
                {winCount > 0
                  ? formatCurrency(
                      closedTrades
                        .filter((t) => t.profitLoss! > 0)
                        .reduce((sum, t) => sum + (t.profitLoss || 0), 0) / winCount
                    )
                  : "$0.00"}
              </div>
              <p className="text-xs text-muted-foreground mt-1">لكل صفقة رابحة</p>
            </CardContent>
          </Card>
        </div>

        {/* Open Trades */}
        {openTrades.length > 0 && (
          <Card className="trading-card">
            <CardHeader>
              <CardTitle>الصفقات المفتوحة</CardTitle>
              <CardDescription>{openTrades.length} صفقة نشطة</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-3 px-4 font-medium text-muted-foreground">
                        الرمز
                      </th>
                      <th className="text-left py-3 px-4 font-medium text-muted-foreground">
                        الاستراتيجية
                      </th>
                      <th className="text-right py-3 px-4 font-medium text-muted-foreground">
                        سعر الدخول
                      </th>
                      <th className="text-right py-3 px-4 font-medium text-muted-foreground">
                        تاريخ الدخول
                      </th>
                      <th className="text-left py-3 px-4 font-medium text-muted-foreground">
                        الحالة
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {openTrades.map((trade) => (
                      <tr key={trade.id} className="border-b border-border hover:bg-popover/50">
                        <td className="py-3 px-4 font-bold text-foreground">
                          {trade.symbol}
                        </td>
                        <td className="py-3 px-4 text-muted-foreground">
                          {trade.strategyType}
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-foreground">
                          {formatCurrency(trade.entryPrice)}
                        </td>
                        <td className="py-3 px-4 text-right text-muted-foreground">
                          {formatDate(trade.entryDate)}
                        </td>
                        <td className="py-3 px-4">
                          <Badge variant="outline" className="signal-badge-active">
                            مفتوحة
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Closed Trades */}
        <Card className="trading-card">
          <CardHeader>
            <CardTitle>الصفقات المغلقة</CardTitle>
            <CardDescription>{closedTrades.length} صفقة مكتملة</CardDescription>
          </CardHeader>
          <CardContent>
            {closedTrades.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-3 px-4 font-medium text-muted-foreground">
                        الرمز
                      </th>
                      <th className="text-left py-3 px-4 font-medium text-muted-foreground">
                        الاستراتيجية
                      </th>
                      <th className="text-right py-3 px-4 font-medium text-muted-foreground">
                        الدخول
                      </th>
                      <th className="text-right py-3 px-4 font-medium text-muted-foreground">
                        الخروج
                      </th>
                      <th className="text-right py-3 px-4 font-medium text-muted-foreground">
                        الربح/الخسارة
                      </th>
                      <th className="text-right py-3 px-4 font-medium text-muted-foreground">
                        النسبة
                      </th>
                      <th className="text-left py-3 px-4 font-medium text-muted-foreground">
                        التاريخ
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {closedTrades.map((trade) => {
                      const profitClass = trade.profitLoss! > 0 ? "text-green-500" : "text-red-500";
                      return (
                        <tr key={trade.id} className="border-b border-border hover:bg-popover/50">
                          <td className="py-3 px-4 font-bold text-foreground">
                            {trade.symbol}
                          </td>
                          <td className="py-3 px-4 text-muted-foreground text-xs">
                            {trade.strategyType}
                          </td>
                          <td className="py-3 px-4 text-right font-mono text-foreground">
                            {formatCurrency(trade.entryPrice)}
                          </td>
                          <td className="py-3 px-4 text-right font-mono text-foreground">
                            {trade.exitPrice ? formatCurrency(trade.exitPrice) : "-"}
                          </td>
                          <td className={`py-3 px-4 text-right font-bold font-mono ${profitClass}`}>
                            {formatCurrency(trade.profitLoss || 0)}
                          </td>
                          <td className={`py-3 px-4 text-right font-bold ${profitClass}`}>
                            {trade.profitLossPercentage
                              ? `${(trade.profitLossPercentage / 100).toFixed(2)}%`
                              : "-"}
                          </td>
                          <td className="py-3 px-4 text-muted-foreground">
                            {trade.exitDate ? formatDate(trade.exitDate) : "-"}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-muted-foreground">لا توجد صفقات مغلقة حتى الآن</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Back Button */}
        <Button onClick={() => navigate("/dashboard")} variant="outline" className="w-full">
          العودة إلى لوحة التحكم
        </Button>
      </div>
    </div>
  );
}
