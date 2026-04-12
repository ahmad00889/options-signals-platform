import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, Target, BarChart3, AlertCircle, ArrowRight } from "lucide-react";
import { useLocation } from "wouter";
import { getLoginUrl } from "@/const";

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();

  if (isAuthenticated) {
    return (
      <div className="min-h-screen bg-background">
        {/* Hero Section */}
        <div className="bg-gradient-to-b from-card to-background py-20 px-4">
          <div className="max-w-6xl mx-auto text-center space-y-6">
            <h1 className="text-5xl md:text-6xl font-bold text-foreground">
              منصة توصيات تداول الخيارات
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              احقق دخلاً سنوياً قدره 100,000 دولار من خلال توصيات تداول ذكية بنسبة نجاح 85% أو أعلى
            </p>
            <div className="flex gap-4 justify-center flex-wrap">
              <Button
                onClick={() => navigate("/dashboard")}
                className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 text-lg gap-2"
              >
                <TrendingUp className="w-5 h-5" />
                لوحة التحكم
                <ArrowRight className="w-5 h-5" />
              </Button>
              <Button
                onClick={() => navigate("/daily-signals")}
                className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 text-lg gap-2"
              >
                <TrendingUp className="w-5 h-5" />
                التوصيات اليومية
                <ArrowRight className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>

        {/* Features Section */}
        <div className="max-w-6xl mx-auto px-4 py-20 space-y-12">
          <div className="text-center space-y-4 mb-12">
            <h2 className="text-4xl font-bold text-foreground">المميزات الرئيسية</h2>
            <p className="text-muted-foreground text-lg">كل ما تحتاجه لتحقيق أهدافك المالية</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Feature 1 */}
            <Card className="trading-card hover:border-green-500/50 transition-colors">
              <CardHeader>
                <TrendingUp className="w-8 h-8 text-green-500 mb-2" />
                <CardTitle>توصيات ذكية</CardTitle>
                <CardDescription>
                  توصيات مدعومة بالذكاء الاصطناعي بنسبة نجاح 85%
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  معايير صارمة: Delta أقل من 0.15، IV Rank مرتفع، ومستويات دعم/مقاومة محددة
                </p>
              </CardContent>
            </Card>

            {/* Feature 2 */}
            <Card className="trading-card hover:border-yellow-500/50 transition-colors">
              <CardHeader>
                <Target className="w-8 h-8 text-yellow-500 mb-2" />
                <CardTitle>متتبع الأهداف</CardTitle>
                <CardDescription>
                  تابع تقدمك نحو هدف 100,000 دولار سنوياً
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  رؤية شاملة لأدائك الشهري والسنوي مع توقعات دقيقة
                </p>
              </CardContent>
            </Card>

            {/* Feature 3 */}
            <Card className="trading-card hover:border-blue-500/50 transition-colors">
              <CardHeader>
                <BarChart3 className="w-8 h-8 text-blue-500 mb-2" />
                <CardTitle>حاسبة المخاطر</CardTitle>
                <CardDescription>
                  احسب حجم الصفقة المناسب بناءً على رأس مالك
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  إدارة مخاطر احترافية بنسبة 1-2% لكل صفقة
                </p>
              </CardContent>
            </Card>

            {/* Feature 4 */}
            <Card className="trading-card hover:border-green-500/50 transition-colors">
              <CardHeader>
                <TrendingUp className="w-8 h-8 text-green-500 mb-2" />
                <CardTitle>سجل الصفقات</CardTitle>
                <CardDescription>
                  تتبع جميع صفقاتك مع تحليل الأداء
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  إحصائيات مفصلة: نسبة النجاح، متوسط الربح/الخسارة
                </p>
              </CardContent>
            </Card>

            {/* Feature 5 */}
            <Card className="trading-card hover:border-red-500/50 transition-colors">
              <CardHeader>
                <AlertCircle className="w-8 h-8 text-red-500 mb-2" />
                <CardTitle>إدارة المخاطر</CardTitle>
                <CardDescription>
                  حماية رأس مالك مع تحديد نقاط الدخول والخروج
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  وقف خسارة وأهداف محددة بدقة لكل توصية
                </p>
              </CardContent>
            </Card>

            {/* Feature 6 */}
            <Card className="trading-card hover:border-yellow-500/50 transition-colors">
              <CardHeader>
                <BarChart3 className="w-8 h-8 text-yellow-500 mb-2" />
                <CardTitle>تحليلات متقدمة</CardTitle>
                <CardDescription>
                  مؤشرات فنية وتحليل السوق في الوقت الفعلي
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Delta, IV Rank, مستويات الدعم والمقاومة
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Stats Section */}
        <div className="bg-card py-16 px-4">
          <div className="max-w-6xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center">
              <div>
                <div className="text-4xl font-bold text-green-500 mb-2">85%</div>
                <p className="text-muted-foreground">نسبة النجاح المستهدفة</p>
              </div>
              <div>
                <div className="text-4xl font-bold text-yellow-500 mb-2">$100K</div>
                <p className="text-muted-foreground">الهدف السنوي</p>
              </div>
              <div>
                <div className="text-4xl font-bold text-blue-500 mb-2">1-2%</div>
                <p className="text-muted-foreground">المخاطرة لكل صفقة</p>
              </div>
              <div>
                <div className="text-4xl font-bold text-purple-500 mb-2">24/7</div>
                <p className="text-muted-foreground">مراقبة الأسواق</p>
              </div>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="max-w-6xl mx-auto px-4 py-20 text-center space-y-6">
          <h2 className="text-3xl font-bold text-foreground">ابدأ رحلتك نحو الثراء المالي</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            انضم إلى آلاف المتداولين الذين يحققون أرباحاً ثابتة من خلال توصيات ذكية وإدارة مخاطر احترافية
          </p>
          <Button
            onClick={() => navigate("/dashboard")}
            className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 text-lg"
          >
            انتقل إلى لوحة التحكم الآن
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="bg-gradient-to-b from-card to-background py-20 px-4">
        <div className="max-w-6xl mx-auto text-center space-y-6">
          <h1 className="text-5xl md:text-6xl font-bold text-foreground">
            منصة توصيات تداول الخيارات
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            احقق دخلاً سنوياً قدره 100,000 دولار من خلال توصيات تداول ذكية بنسبة نجاح 85% أو أعلى
          </p>
          <Button
            onClick={() => window.location.href = getLoginUrl()}
            className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 text-lg gap-2"
          >
            <TrendingUp className="w-5 h-5" />
            ابدأ الآن
            <ArrowRight className="w-5 h-5" />
          </Button>
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-6xl mx-auto px-4 py-20 space-y-12">
        <div className="text-center space-y-4 mb-12">
          <h2 className="text-4xl font-bold text-foreground">المميزات الرئيسية</h2>
          <p className="text-muted-foreground text-lg">كل ما تحتاجه لتحقيق أهدافك المالية</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Feature 1 */}
          <Card className="trading-card hover:border-green-500/50 transition-colors">
            <CardHeader>
              <TrendingUp className="w-8 h-8 text-green-500 mb-2" />
              <CardTitle>توصيات ذكية</CardTitle>
              <CardDescription>
                توصيات مدعومة بالذكاء الاصطناعي بنسبة نجاح 85%
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                معايير صارمة: Delta أقل من 0.15، IV Rank مرتفع، ومستويات دعم/مقاومة محددة
              </p>
            </CardContent>
          </Card>

          {/* Feature 2 */}
          <Card className="trading-card hover:border-yellow-500/50 transition-colors">
            <CardHeader>
              <Target className="w-8 h-8 text-yellow-500 mb-2" />
              <CardTitle>متتبع الأهداف</CardTitle>
              <CardDescription>
                تابع تقدمك نحو هدف 100,000 دولار سنوياً
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                رؤية شاملة لأدائك الشهري والسنوي مع توقعات دقيقة
              </p>
            </CardContent>
          </Card>

          {/* Feature 3 */}
          <Card className="trading-card hover:border-blue-500/50 transition-colors">
            <CardHeader>
              <BarChart3 className="w-8 h-8 text-blue-500 mb-2" />
              <CardTitle>حاسبة المخاطر</CardTitle>
              <CardDescription>
                احسب حجم الصفقة المناسب بناءً على رأس مالك
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                إدارة مخاطر احترافية بنسبة 1-2% لكل صفقة
              </p>
            </CardContent>
          </Card>

          {/* Feature 4 */}
          <Card className="trading-card hover:border-green-500/50 transition-colors">
            <CardHeader>
              <TrendingUp className="w-8 h-8 text-green-500 mb-2" />
              <CardTitle>سجل الصفقات</CardTitle>
              <CardDescription>
                تتبع جميع صفقاتك مع تحليل الأداء
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                إحصائيات مفصلة: نسبة النجاح، متوسط الربح/الخسارة
              </p>
            </CardContent>
          </Card>

          {/* Feature 5 */}
          <Card className="trading-card hover:border-red-500/50 transition-colors">
            <CardHeader>
              <AlertCircle className="w-8 h-8 text-red-500 mb-2" />
              <CardTitle>إدارة المخاطر</CardTitle>
              <CardDescription>
                حماية رأس مالك مع تحديد نقاط الدخول والخروج
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                وقف خسارة وأهداف محددة بدقة لكل توصية
              </p>
            </CardContent>
          </Card>

          {/* Feature 6 */}
          <Card className="trading-card hover:border-yellow-500/50 transition-colors">
            <CardHeader>
              <BarChart3 className="w-8 h-8 text-yellow-500 mb-2" />
              <CardTitle>تحليلات متقدمة</CardTitle>
              <CardDescription>
                مؤشرات فنية وتحليل السوق في الوقت الفعلي
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Delta, IV Rank, مستويات الدعم والمقاومة
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Stats Section */}
      <div className="bg-card py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold text-green-500 mb-2">85%</div>
              <p className="text-muted-foreground">نسبة النجاح المستهدفة</p>
            </div>
            <div>
              <div className="text-4xl font-bold text-yellow-500 mb-2">$100K</div>
              <p className="text-muted-foreground">الهدف السنوي</p>
            </div>
            <div>
              <div className="text-4xl font-bold text-blue-500 mb-2">1-2%</div>
              <p className="text-muted-foreground">المخاطرة لكل صفقة</p>
            </div>
            <div>
              <div className="text-4xl font-bold text-purple-500 mb-2">24/7</div>
              <p className="text-muted-foreground">مراقبة الأسواق</p>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="max-w-6xl mx-auto px-4 py-20 text-center space-y-6">
        <h2 className="text-3xl font-bold text-foreground">ابدأ رحلتك نحو الثراء المالي</h2>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          انضم إلى آلاف المتداولين الذين يحققون أرباحاً ثابتة من خلال توصيات ذكية وإدارة مخاطر احترافية
        </p>
        <Button
          onClick={() => window.location.href = getLoginUrl()}
          className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 text-lg"
        >
          ابدأ الآن
        </Button>
      </div>
    </div>
  );
}
