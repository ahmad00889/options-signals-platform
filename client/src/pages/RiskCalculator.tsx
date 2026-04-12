import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Calculator } from "lucide-react";
import { useLocation } from "wouter";
import { useState } from "react";

export default function RiskCalculator() {
  const { user } = useAuth();
  const [, navigate] = useLocation();

  // Input states
  const [accountSize, setAccountSize] = useState(50000);
  const [riskPercent, setRiskPercent] = useState(1);
  const [entryPrice, setEntryPrice] = useState(450);
  const [stopLoss, setStopLoss] = useState(440);
  const [targetPrice, setTargetPrice] = useState(470);

  // Calculations
  const riskPerTrade = (accountSize * riskPercent) / 100;
  const priceRisk = entryPrice - stopLoss;
  const positionSize = priceRisk > 0 ? Math.floor(riskPerTrade / priceRisk) : 0;
  const potentialProfit = (targetPrice - entryPrice) * positionSize;
  const potentialLoss = (entryPrice - stopLoss) * positionSize;
  const riskRewardRatio = priceRisk > 0 ? ((targetPrice - entryPrice) / priceRisk).toFixed(2) : 0;
  const requiredWinRate = priceRisk > 0 ? (100 / (1 + parseFloat(riskRewardRatio as string))).toFixed(2) : 0;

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

  const formatCurrency = (value: number) => {
    return `$${value.toFixed(2)}`;
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-8">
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
            <h1 className="text-3xl font-bold text-foreground">حاسبة إدارة المخاطر</h1>
            <p className="text-muted-foreground">احسب حجم الصفقة والعائد المتوقع</p>
          </div>
        </div>

        {/* Input Section */}
        <Card className="trading-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calculator className="w-5 h-5" />
              معاملات الحساب
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Account Size */}
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  حجم الحساب ($)
                </label>
                <Input
                  type="number"
                  value={accountSize}
                  onChange={(e) => setAccountSize(parseFloat(e.target.value) || 0)}
                  className="trading-input"
                  placeholder="50000"
                />
              </div>

              {/* Risk Percentage */}
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  نسبة المخاطرة لكل صفقة (%)
                </label>
                <Input
                  type="number"
                  value={riskPercent}
                  onChange={(e) => setRiskPercent(parseFloat(e.target.value) || 0)}
                  className="trading-input"
                  placeholder="1"
                  min="0.1"
                  max="5"
                  step="0.1"
                />
              </div>

              {/* Entry Price */}
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  سعر الدخول ($)
                </label>
                <Input
                  type="number"
                  value={entryPrice}
                  onChange={(e) => setEntryPrice(parseFloat(e.target.value) || 0)}
                  className="trading-input"
                  placeholder="450"
                />
              </div>

              {/* Stop Loss */}
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  وقف الخسارة ($)
                </label>
                <Input
                  type="number"
                  value={stopLoss}
                  onChange={(e) => setStopLoss(parseFloat(e.target.value) || 0)}
                  className="trading-input"
                  placeholder="440"
                />
              </div>

              {/* Target Price */}
              <div className="md:col-span-2">
                <label className="text-sm font-medium text-foreground mb-2 block">
                  السعر المستهدف ($)
                </label>
                <Input
                  type="number"
                  value={targetPrice}
                  onChange={(e) => setTargetPrice(parseFloat(e.target.value) || 0)}
                  className="trading-input"
                  placeholder="470"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Results Section */}
        <div className="dashboard-grid-2">
          {/* Risk Metrics */}
          <Card className="trading-card border-yellow-500/30">
            <CardHeader>
              <CardTitle className="text-yellow-500">معاملات المخاطرة</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm text-muted-foreground">المخاطرة لكل صفقة</label>
                <p className="text-2xl font-bold text-yellow-500 mt-1">
                  {formatCurrency(riskPerTrade)}
                </p>
              </div>
              <div>
                <label className="text-sm text-muted-foreground">المخاطرة السعرية</label>
                <p className="text-lg font-bold text-foreground mt-1 font-mono">
                  ${priceRisk.toFixed(2)}
                </p>
              </div>
              <div>
                <label className="text-sm text-muted-foreground">نسبة المخاطرة/العائد</label>
                <p className="text-lg font-bold text-foreground mt-1">
                  1:{riskRewardRatio}
                </p>
              </div>
              <div>
                <label className="text-sm text-muted-foreground">نسبة النجاح المطلوبة</label>
                <p className="text-lg font-bold text-foreground mt-1">
                  {requiredWinRate}%
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Position Sizing */}
          <Card className="trading-card border-green-500/30">
            <CardHeader>
              <CardTitle className="text-green-500">حجم الصفقة</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm text-muted-foreground">عدد العقود</label>
                <p className="text-3xl font-bold text-green-500 mt-1">
                  {positionSize}
                </p>
              </div>
              <div>
                <label className="text-sm text-muted-foreground">القيمة الإجمالية</label>
                <p className="text-lg font-bold text-foreground mt-1 font-mono">
                  {formatCurrency(entryPrice * positionSize)}
                </p>
              </div>
              <div>
                <label className="text-sm text-muted-foreground">الهامش المطلوب (تقريبي)</label>
                <p className="text-lg font-bold text-foreground mt-1 font-mono">
                  {formatCurrency((entryPrice * positionSize) * 0.1)}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Profit/Loss Projection */}
        <div className="dashboard-grid-2">
          <Card className="trading-card bg-green-500/5 border-green-500/30">
            <CardHeader>
              <CardTitle className="text-green-500">الربح المتوقع</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-4xl font-bold text-green-500 font-mono">
                {formatCurrency(potentialProfit)}
              </p>
              <p className="text-sm text-muted-foreground mt-2">
                إذا وصل السعر إلى {formatCurrency(targetPrice)}
              </p>
            </CardContent>
          </Card>

          <Card className="trading-card bg-red-500/5 border-red-500/30">
            <CardHeader>
              <CardTitle className="text-red-500">الخسارة المحتملة</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-4xl font-bold text-red-500 font-mono">
                {formatCurrency(potentialLoss)}
              </p>
              <p className="text-sm text-muted-foreground mt-2">
                إذا وصل السعر إلى {formatCurrency(stopLoss)}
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
            {riskPercent > 2 && (
              <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-4">
                <p className="text-sm text-yellow-400">
                  نسبة المخاطرة {riskPercent}% عالية جداً. يُنصح بـ 1-2% فقط لكل صفقة.
                </p>
              </div>
            )}
            {parseFloat(riskRewardRatio as string) < 1 && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4">
                <p className="text-sm text-red-400">
                  نسبة المخاطرة/العائد سيئة. الخسارة المحتملة أكبر من الربح المحتمل.
                </p>
              </div>
            )}
            {parseFloat(riskRewardRatio as string) >= 2 && (
              <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4">
                <p className="text-sm text-green-400">
                  نسبة المخاطرة/العائد جيدة (1:{riskRewardRatio}). هذه صفقة جيدة.
                </p>
              </div>
            )}
            {parseFloat(requiredWinRate as string) <= 50 && (
              <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4">
                <p className="text-sm text-green-400">
                  نسبة النجاح المطلوبة منخفضة ({requiredWinRate}%). هذه فرصة جيدة.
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
          <Button className="flex-1 bg-green-600 hover:bg-green-700">
            تطبيق هذه الصفقة
          </Button>
        </div>
      </div>
    </div>
  );
}
