import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Filter, X } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";
import { useState } from "react";

export default function SignalsFiltered() {
  const { user } = useAuth();
  const [, navigate] = useLocation();

  // Filter states
  const [filterSymbol, setFilterSymbol] = useState("");
  const [filterStrategy, setFilterStrategy] = useState("");
  const [filterStatus, setFilterStatus] = useState("");

  const { data: signals, isLoading } = trpc.signals.list.useQuery(undefined, {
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

  // Filter signals
  const filteredSignals = signals?.filter((signal) => {
    if (filterSymbol && !signal.symbol.includes(filterSymbol.toUpperCase())) return false;
    if (filterStrategy && signal.strategyType !== filterStrategy) return false;
    if (filterStatus && signal.status !== filterStatus) return false;
    return true;
  });

  const strategies = Array.from(new Set(signals?.map((s) => s.strategyType) || []));
  const statuses = Array.from(new Set(signals?.map((s) => s.status) || []));

  const formatCurrency = (cents: number) => {
    return `$${(cents / 100).toFixed(2)}`;
  };

  const hasActiveFilters = filterSymbol || filterStrategy || filterStatus;

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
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
            <h1 className="text-3xl font-bold text-foreground">التوصيات المتقدمة</h1>
            <p className="text-muted-foreground">ابحث وفلتر التوصيات حسب معاييرك</p>
          </div>
        </div>

        {/* Filters */}
        <Card className="trading-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="w-5 h-5" />
              الفلاتر
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Symbol Filter */}
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  البحث عن الرمز
                </label>
                <Input
                  type="text"
                  placeholder="مثال: SPY, AAPL, QQQ"
                  value={filterSymbol}
                  onChange={(e) => setFilterSymbol(e.target.value)}
                  className="bg-popover text-foreground border-border"
                />
              </div>

              {/* Strategy Filter */}
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  الاستراتيجية
                </label>
                <select
                  value={filterStrategy}
                  onChange={(e) => setFilterStrategy(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-popover text-foreground border border-border"
                >
                  <option value="">جميع الاستراتيجيات</option>
                  {strategies.map((strategy) => (
                    <option key={strategy} value={strategy}>
                      {strategy.replace(/_/g, " ")}
                    </option>
                  ))}
                </select>
              </div>

              {/* Status Filter */}
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  الحالة
                </label>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-popover text-foreground border border-border"
                >
                  <option value="">جميع الحالات</option>
                  {statuses.map((status) => (
                    <option key={status} value={status}>
                      {status === "active" ? "نشطة" : status === "completed" ? "مكتملة" : "ملغاة"}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Clear Filters */}
            {hasActiveFilters && (
              <Button
                onClick={() => {
                  setFilterSymbol("");
                  setFilterStrategy("");
                  setFilterStatus("");
                }}
                variant="outline"
                className="mt-4 gap-2"
              >
                <X className="w-4 h-4" />
                مسح الفلاتر
              </Button>
            )}
          </CardContent>
        </Card>

        {/* Results */}
        <Card className="trading-card">
          <CardHeader>
            <CardTitle>النتائج</CardTitle>
            <CardDescription>
              {filteredSignals?.length || 0} توصية من {signals?.length || 0} إجمالي
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">جاري التحميل...</p>
              </div>
            ) : filteredSignals && filteredSignals.length > 0 ? (
              <div className="space-y-4">
                {filteredSignals.map((signal) => (
                  <div
                    key={signal.id}
                    className="p-4 rounded-lg border border-border hover:border-green-500/50 transition-colors cursor-pointer"
                    onClick={() => navigate(`/signals/${signal.id}`)}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <h3 className="text-lg font-bold text-foreground">{signal.symbol}</h3>
                        <Badge variant="outline" className="signal-badge-active">
                          {signal.status === "active" ? "نشطة" : signal.status === "completed" ? "مكتملة" : "ملغاة"}
                        </Badge>
                        <span className="strategy-tag">{signal.strategyType.replace(/_/g, " ")}</span>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-muted-foreground">Delta</p>
                        <p className="text-lg font-bold text-yellow-500">{signal.delta.toFixed(3)}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">سعر الدخول</span>
                        <p className="font-mono text-foreground">{formatCurrency(signal.entryPrice)}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">سعر الخروج</span>
                        <p className="font-mono text-foreground">{formatCurrency(signal.exitPrice)}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">وقف الخسارة</span>
                        <p className="font-mono text-foreground">{formatCurrency(signal.stopLoss)}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">IV Rank</span>
                        <p className="font-mono text-foreground">{signal.ivRank.toFixed(2)}%</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-muted-foreground">لا توجد توصيات تطابق معاييرك</p>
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
