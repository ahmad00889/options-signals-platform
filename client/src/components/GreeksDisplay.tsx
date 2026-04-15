import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, TrendingUp, Shield, Zap } from 'lucide-react';

interface GreeksDisplayProps {
  theta: number; // تضاؤل الوقت
  gamma: number; // سرعة الدلتا
  vega: number; // حساسية IV
  rho: number; // حساسية الفائدة
  thetaScore: number; // 0-100
  gammaScore: number; // 0-100
  vegaScore: number; // 0-100
  interpretation: string; // شرح تفسيري
  daysToExpiration: number; // الأيام المتبقية
}

export function GreeksDisplay({
  theta,
  gamma,
  vega,
  rho,
  thetaScore,
  gammaScore,
  vegaScore,
  interpretation,
  daysToExpiration,
}: GreeksDisplayProps) {
  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-500';
    if (score >= 60) return 'text-blue-500';
    if (score >= 40) return 'text-yellow-500';
    return 'text-red-500';
  };

  const getScoreBg = (score: number) => {
    if (score >= 80) return 'bg-green-500/10';
    if (score >= 60) return 'bg-blue-500/10';
    if (score >= 40) return 'bg-yellow-500/10';
    return 'bg-red-500/10';
  };

  return (
    <div className="space-y-6">
      {/* Theta - تضاؤل الوقت */}
      <Card className="trading-card bg-gradient-to-r from-slate-800 to-slate-900 border-slate-700">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-amber-500" />
            Theta - تضاؤل الوقت (⏰)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className={`p-3 rounded-lg ${getScoreBg(thetaScore)}`}>
                <div className="text-sm text-muted-foreground mb-1">القيمة</div>
                <div className={`text-2xl font-bold ${getScoreColor(thetaScore)}`}>
                  {theta.toFixed(4)}
                </div>
                <div className="text-xs text-muted-foreground mt-1">تغير يومي</div>
              </div>
              <div className={`p-3 rounded-lg ${getScoreBg(thetaScore)}`}>
                <div className="text-sm text-muted-foreground mb-1">الدرجة</div>
                <div className={`text-2xl font-bold ${getScoreColor(thetaScore)}`}>
                  {thetaScore}/100
                </div>
                <div className="text-xs text-muted-foreground mt-1">جودة Theta</div>
              </div>
            </div>
            <div className="p-3 bg-slate-800 rounded-lg border border-slate-700 text-sm">
              {theta > 0 ? (
                <div className="text-green-400">
                  ✅ Theta موجب: الصفقة تحسن يومياً - مثالي للبائع
                </div>
              ) : (
                <div className="text-red-400">
                  ⚠️ Theta سالب: الصفقة تتدهور يومياً - مثالي للمشتري
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Gamma - سرعة الدلتا */}
      <Card className="trading-card bg-gradient-to-r from-slate-800 to-slate-900 border-slate-700">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-blue-500" />
            Gamma - سرعة الدلتا (🛡️)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className={`p-3 rounded-lg ${getScoreBg(gammaScore)}`}>
                <div className="text-sm text-muted-foreground mb-1">القيمة</div>
                <div className={`text-2xl font-bold ${getScoreColor(gammaScore)}`}>
                  {gamma.toFixed(4)}
                </div>
                <div className="text-xs text-muted-foreground mt-1">تسارع الدلتا</div>
              </div>
              <div className={`p-3 rounded-lg ${getScoreBg(gammaScore)}`}>
                <div className="text-sm text-muted-foreground mb-1">الدرجة</div>
                <div className={`text-2xl font-bold ${getScoreColor(gammaScore)}`}>
                  {gammaScore}/100
                </div>
                <div className="text-xs text-muted-foreground mt-1">الأمان</div>
              </div>
            </div>
            <div className="p-3 bg-slate-800 rounded-lg border border-slate-700 text-sm">
              {gamma < 0.02 ? (
                <div className="text-green-400">
                  ✅ Gamma منخفض: Delta مستقر - أقل خطورة من الانفجارات السعرية
                </div>
              ) : gamma < 0.05 ? (
                <div className="text-blue-400">
                  ✅ Gamma معتدل: Delta متوازن
                </div>
              ) : (
                <div className="text-yellow-400">
                  ⚠️ Gamma عالي: احذر من الانفجارات السعرية المفاجئة
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Vega - حساسية IV */}
      <Card className="trading-card bg-gradient-to-r from-slate-800 to-slate-900 border-slate-700">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-purple-500" />
            Vega - حساسية IV (🔒)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className={`p-3 rounded-lg ${getScoreBg(vegaScore)}`}>
                <div className="text-sm text-muted-foreground mb-1">القيمة</div>
                <div className={`text-2xl font-bold ${getScoreColor(vegaScore)}`}>
                  {vega.toFixed(4)}
                </div>
                <div className="text-xs text-muted-foreground mt-1">لكل 1% IV</div>
              </div>
              <div className={`p-3 rounded-lg ${getScoreBg(vegaScore)}`}>
                <div className="text-sm text-muted-foreground mb-1">الدرجة</div>
                <div className={`text-2xl font-bold ${getScoreColor(vegaScore)}`}>
                  {vegaScore}/100
                </div>
                <div className="text-xs text-muted-foreground mt-1">الحماية</div>
              </div>
            </div>
            <div className="p-3 bg-slate-800 rounded-lg border border-slate-700 text-sm">
              {vega < 0.05 ? (
                <div className="text-green-400">
                  ✅ Vega منخفض: محمي من تغيرات IV - آمن قبل الأرباح
                </div>
              ) : vega < 0.15 ? (
                <div className="text-blue-400">
                  ✅ Vega معتدل: حساس لتغيرات IV
                </div>
              ) : (
                <div className="text-red-400">
                  ⚠️ Vega عالي: احذر قبل إعلانات الأرباح (Earnings)
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Rho - حساسية الفائدة */}
      <Card className="trading-card bg-gradient-to-r from-slate-800 to-slate-900 border-slate-700">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-cyan-500" />
            Rho - حساسية أسعار الفائدة
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="p-3 bg-slate-800 rounded-lg border border-slate-700">
            <div className="text-sm text-muted-foreground mb-2">القيمة</div>
            <div className="text-2xl font-bold text-cyan-400 mb-2">
              {rho.toFixed(4)}
            </div>
            <div className="text-xs text-muted-foreground">
              تأثر الخيار بتغير أسعار الفائدة (عادة ما يكون محدوداً)
            </div>
          </div>
        </CardContent>
      </Card>

      {/* الأيام المتبقية */}
      <Card className="trading-card bg-gradient-to-r from-slate-800 to-slate-900 border-slate-700">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-orange-500" />
            الوقت المتبقي
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="p-3 bg-slate-800 rounded-lg border border-slate-700">
            <div className="text-sm text-muted-foreground mb-2">الأيام</div>
            <div className="text-2xl font-bold text-orange-400 mb-2">
              {daysToExpiration} يوم
            </div>
            <div className="text-xs text-muted-foreground">
              {daysToExpiration < 7
                ? '⏰ أيام قليلة - تسارع تضاؤل الوقت'
                : daysToExpiration < 30
                  ? '⏰ أسبوعين تقريباً - تضاؤل معتدل'
                  : '⏰ وقت كافي - تضاؤل بطيء'}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* التفسير الشامل */}
      {interpretation && (
        <Card className="trading-card bg-gradient-to-r from-slate-800 to-slate-900 border-slate-700">
          <CardHeader>
            <CardTitle>📋 التفسير الشامل</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="p-4 bg-slate-800 rounded-lg border border-slate-700 text-sm whitespace-pre-wrap leading-relaxed text-foreground">
              {interpretation}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
