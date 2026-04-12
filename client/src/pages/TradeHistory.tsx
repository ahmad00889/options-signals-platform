import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Download } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";
import { toast } from "sonner";

const exportToCSV = (trades: any[]) => {
  if (trades.length === 0) {
    toast.error("لا توجد صفقات للتصدير");
    return;
  }

  const headers = ["الرمز", "الاستراتيجية", "سعر الدخول", "سعر الخروج", "الربح/الخسارة", "النسبة", "التاريخ"];
  const rows = trades.map((trade) => [
    trade.symbol,
    trade.strategyType,
    `$${(trade.entryPrice / 100).toFixed(2)}`,
    `$${(trade.exitPrice / 100).toFixed(2)}`,
    `$${(trade.profitLoss / 100).toFixed(2)}`,
    `${(trade.profitLossPercentage / 100).toFixed(2)}%`,
                    trade.exitDate ? new Date(trade.exitDate).toLocaleDateString("ar-SA") : "-",
  ]);

  const csv = [
    headers.join(","),
    ...rows.map((row) => row.map((cell) => `"${cell}"`).join(",")),
  ].join("\n");

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);
  link.setAttribute("href", url);
  link.setAttribute("download", `trade-history-${new Date().toISOString().split("T")[0]}.csv`);
  link.style.visibility = "hidden";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  toast.success("تم تصدير الصفقات بنجاح");
};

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

  const closedTrades = trades?.filter((t) => t.status === "closed") || [];
  const totalProfitLoss = closedTrades.reduce((sum, t) => sum + (t.profitLoss ?? 0), 0);
  const winCount = closedTrades.filter((t) => (t.profitLoss ?? 0) > 0).length;
  const winRate = closedTrades.length > 0 ? (winCount / closedTrades.length) * 100 : 0;

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button onClick={() => navigate("/dashboard")} variant="ghost" size="icon">
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-foreground">سجل الصفقات</h1>
              <p className="text-muted-foreground">جميع صفقاتك المنفذة</p>
            </div>
          </div>
          <Button onClick={() => exportToCSV(closedTrades)} variant="outline" className="gap-2">
            <Download className="w-4 h-4" />
            تصدير CSV
          </Button>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="trading-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">إجمالي الصفقات</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">{closedTrades.length}</div>
            </CardContent>
          </Card>

          <Card className="trading-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">الأرباح/الخسائر</CardTitle>
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${totalProfitLoss > 0 ? "text-green-500" : "text-red-500"}`}>
                ${(totalProfitLoss / 100).toFixed(2)}
              </div>
            </CardContent>
          </Card>

          <Card className="trading-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">نسبة النجاح</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-500">{winRate.toFixed(2)}%</div>
            </CardContent>
          </Card>

          <Card className="trading-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">الصفقات الرابحة</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-500">
                {winCount}/{closedTrades.length}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Trades Table */}
        <Card className="trading-card">
          <CardHeader>
            <CardTitle>تفاصيل الصفقات</CardTitle>
            <CardDescription>سجل شامل لجميع صفقاتك المكتملة</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">جاري التحميل...</p>
              </div>
            ) : closedTrades.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-right py-3 px-4 font-semibold text-foreground">الرمز</th>
                      <th className="text-right py-3 px-4 font-semibold text-foreground">الاستراتيجية</th>
                      <th className="text-right py-3 px-4 font-semibold text-foreground">سعر الدخول</th>
                      <th className="text-right py-3 px-4 font-semibold text-foreground">سعر الخروج</th>
                      <th className="text-right py-3 px-4 font-semibold text-foreground">الربح/الخسارة</th>
                      <th className="text-right py-3 px-4 font-semibold text-foreground">النسبة</th>
                      <th className="text-right py-3 px-4 font-semibold text-foreground">التاريخ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {closedTrades.map((trade) => (
                      <tr key={trade.id} className="border-b border-border hover:bg-popover/50 transition-colors">
                        <td className="py-3 px-4 font-mono text-foreground">{trade.symbol}</td>
                        <td className="py-3 px-4">
                          <span className="strategy-tag">{trade.strategyType.replace(/_/g, " ")}</span>
                        </td>
                        <td className="py-3 px-4 font-mono text-foreground">${(trade.entryPrice / 100).toFixed(2)}</td>
                        <td className="py-3 px-4 font-mono text-foreground">${((trade.exitPrice ?? 0) / 100).toFixed(2)}</td>
                        <td className={`py-3 px-4 font-bold ${(trade.profitLoss ?? 0) > 0 ? "text-green-500" : "text-red-500"}`}>
                          ${((trade.profitLoss ?? 0) / 100).toFixed(2)}
                        </td>
                        <td className={`py-3 px-4 font-bold ${(trade.profitLossPercentage ?? 0) > 0 ? "text-green-500" : "text-red-500"}`}>
                          {((trade.profitLossPercentage ?? 0) / 100).toFixed(2)}%
                        </td>
                        <td className="py-3 px-4 text-muted-foreground">
                          {trade.exitDate ? new Date(trade.exitDate).toLocaleDateString("ar-SA") : "-"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-muted-foreground">لا توجد صفقات مكتملة حتى الآن</p>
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
