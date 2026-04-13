import nodemailer from 'nodemailer';

// إعدادات البريد الإلكتروني
const emailConfig = {
  service: process.env.EMAIL_SERVICE || 'gmail',
  user: process.env.EMAIL_USER || '',
  password: process.env.EMAIL_PASSWORD || '',
  from: process.env.EMAIL_FROM || 'noreply@options-signals.com'
};

interface NewSignalNotification {
  userEmail: string;
  userName: string;
  symbol: string;
  strategy: string;
  entryPrice: number;
  exitPrice: number;
  stopLoss: number;
  successRate: number;
  recommendation: string;
}

interface SignalUpdateNotification {
  userEmail: string;
  userName: string;
  symbol: string;
  oldPrice: number;
  newPrice: number;
  change: number;
  successRate: number;
}

let transporter: nodemailer.Transporter | null = null;

function getTransporter() {
  if (!transporter && emailConfig.user && emailConfig.password) {
    transporter = nodemailer.createTransport({
      service: emailConfig.service,
      auth: {
        user: emailConfig.user,
        pass: emailConfig.password
      }
    });
  }
  return transporter;
}

export async function sendNewSignalNotification(notification: NewSignalNotification): Promise<boolean> {
  try {
    const transporter = getTransporter();
    if (!transporter) {
      console.log('[EMAIL] ⚠️ خدمة البريد غير مفعلة - تخطي الإشعار');
      return false;
    }

    const htmlContent = `
      <div style="font-family: Arial, sans-serif; direction: rtl; text-align: right; background-color: #1a1a1a; color: #fff; padding: 20px;">
        <div style="max-width: 600px; margin: 0 auto; background-color: #2a2a2a; border-radius: 8px; padding: 20px; border-left: 4px solid #00ff00;">
          <h2 style="color: #00ff00; margin-top: 0;">🚀 توصية تداول جديدة!</h2>
          
          <p>مرحباً ${notification.userName}،</p>
          
          <p>تم إنشاء توصية تداول جديدة بناءً على معايير النجاح 85%+</p>
          
          <div style="background-color: #1a1a1a; padding: 15px; border-radius: 5px; margin: 15px 0;">
            <h3 style="color: #00ff00; margin-top: 0;">${notification.symbol}</h3>
            
            <p><strong>الاستراتيجية:</strong> ${notification.strategy}</p>
            <p><strong>التوصية:</strong> <span style="color: ${notification.recommendation === 'BUY' ? '#00ff00' : '#ff0000'};">${notification.recommendation}</span></p>
            <p><strong>نسبة النجاح:</strong> <span style="color: #ffd700;">${notification.successRate}%</span></p>
            
            <hr style="border: none; border-top: 1px solid #444; margin: 15px 0;">
            
            <p><strong>سعر الدخول:</strong> $${(notification.entryPrice / 100).toFixed(2)}</p>
            <p><strong>سعر الخروج المستهدف:</strong> $${(notification.exitPrice / 100).toFixed(2)}</p>
            <p><strong>وقف الخسارة:</strong> $${(notification.stopLoss / 100).toFixed(2)}</p>
          </div>
          
          <p style="color: #aaa; font-size: 12px; margin-top: 20px;">
            هذا الإشعار تم إرساله تلقائياً من منصة توصيات الأوبشن.
            <br>
            لا تقم بالرد على هذا البريد.
          </p>
        </div>
      </div>
    `;

    const mailOptions = {
      from: emailConfig.from,
      to: notification.userEmail,
      subject: `🚀 توصية جديدة: ${notification.symbol} - نسبة نجاح ${notification.successRate}%`,
      html: htmlContent
    };

    await transporter.sendMail(mailOptions);
    console.log(`[EMAIL] ✅ تم إرسال إشعار التوصية الجديدة إلى ${notification.userEmail}`);
    return true;
  } catch (error) {
    console.error('[EMAIL] ❌ خطأ في إرسال الإشعار:', error instanceof Error ? error.message : String(error));
    return false;
  }
}

export async function sendSignalUpdateNotification(notification: SignalUpdateNotification): Promise<boolean> {
  try {
    const transporter = getTransporter();
    if (!transporter) {
      console.log('[EMAIL] ⚠️ خدمة البريد غير مفعلة - تخطي الإشعار');
      return false;
    }

    const changeColor = notification.change > 0 ? '#00ff00' : '#ff0000';
    const changeSymbol = notification.change > 0 ? '📈' : '📉';

    const htmlContent = `
      <div style="font-family: Arial, sans-serif; direction: rtl; text-align: right; background-color: #1a1a1a; color: #fff; padding: 20px;">
        <div style="max-width: 600px; margin: 0 auto; background-color: #2a2a2a; border-radius: 8px; padding: 20px; border-left: 4px solid ${changeColor};">
          <h2 style="color: ${changeColor}; margin-top: 0;">${changeSymbol} تحديث سعر التوصية</h2>
          
          <p>مرحباً ${notification.userName}،</p>
          
          <p>تم تحديث سعر التوصية للرمز ${notification.symbol}</p>
          
          <div style="background-color: #1a1a1a; padding: 15px; border-radius: 5px; margin: 15px 0;">
            <h3 style="color: ${changeColor}; margin-top: 0;">${notification.symbol}</h3>
            
            <p><strong>السعر السابق:</strong> $${(notification.oldPrice / 100).toFixed(2)}</p>
            <p><strong>السعر الجديد:</strong> <span style="color: ${changeColor};">$${(notification.newPrice / 100).toFixed(2)}</span></p>
            <p><strong>التغير:</strong> <span style="color: ${changeColor};">${notification.change > 0 ? '+' : ''}${notification.change.toFixed(2)}%</span></p>
            <p><strong>نسبة النجاح:</strong> <span style="color: #ffd700;">${notification.successRate}%</span></p>
          </div>
          
          <p style="color: #aaa; font-size: 12px; margin-top: 20px;">
            هذا الإشعار تم إرساله تلقائياً من منصة توصيات الأوبشن.
            <br>
            لا تقم بالرد على هذا البريد.
          </p>
        </div>
      </div>
    `;

    const mailOptions = {
      from: emailConfig.from,
      to: notification.userEmail,
      subject: `${changeSymbol} تحديث سعر: ${notification.symbol} - ${notification.change > 0 ? '+' : ''}${notification.change.toFixed(2)}%`,
      html: htmlContent
    };

    await transporter.sendMail(mailOptions);
    console.log(`[EMAIL] ✅ تم إرسال إشعار التحديث إلى ${notification.userEmail}`);
    return true;
  } catch (error) {
    console.error('[EMAIL] ❌ خطأ في إرسال الإشعار:', error instanceof Error ? error.message : String(error));
    return false;
  }
}

export async function sendDailyReportNotification(
  userEmail: string,
  userName: string,
  dailyStats: {
    totalSignals: number;
    activeSignals: number;
    successRate: number;
    dailyProfitLoss: number;
    weeklyProfitLoss: number;
  }
): Promise<boolean> {
  try {
    const transporter = getTransporter();
    if (!transporter) {
      console.log('[EMAIL] ⚠️ خدمة البريد غير مفعلة - تخطي الإشعار');
      return false;
    }

    const profitColor = dailyStats.dailyProfitLoss > 0 ? '#00ff00' : '#ff0000';

    const htmlContent = `
      <div style="font-family: Arial, sans-serif; direction: rtl; text-align: right; background-color: #1a1a1a; color: #fff; padding: 20px;">
        <div style="max-width: 600px; margin: 0 auto; background-color: #2a2a2a; border-radius: 8px; padding: 20px; border-left: 4px solid #ffd700;">
          <h2 style="color: #ffd700; margin-top: 0;">📊 تقرير يومي</h2>
          
          <p>مرحباً ${userName}،</p>
          
          <p>إليك ملخص أداء اليوم:</p>
          
          <div style="background-color: #1a1a1a; padding: 15px; border-radius: 5px; margin: 15px 0;">
            <p><strong>إجمالي التوصيات:</strong> ${dailyStats.totalSignals}</p>
            <p><strong>التوصيات النشطة:</strong> ${dailyStats.activeSignals}</p>
            <p><strong>نسبة النجاح:</strong> <span style="color: #ffd700;">${dailyStats.successRate}%</span></p>
            
            <hr style="border: none; border-top: 1px solid #444; margin: 15px 0;">
            
            <p><strong>الربح/الخسارة اليومي:</strong> <span style="color: ${profitColor};">$${dailyStats.dailyProfitLoss.toFixed(2)}</span></p>
            <p><strong>الربح/الخسارة الأسبوعي:</strong> <span style="color: ${dailyStats.weeklyProfitLoss > 0 ? '#00ff00' : '#ff0000'};">$${dailyStats.weeklyProfitLoss.toFixed(2)}</span></p>
          </div>
          
          <p style="color: #aaa; font-size: 12px; margin-top: 20px;">
            هذا الإشعار تم إرساله تلقائياً من منصة توصيات الأوبشن.
            <br>
            لا تقم بالرد على هذا البريد.
          </p>
        </div>
      </div>
    `;

    const mailOptions = {
      from: emailConfig.from,
      to: userEmail,
      subject: `📊 تقرير يومي - الربح/الخسارة: $${dailyStats.dailyProfitLoss.toFixed(2)}`,
      html: htmlContent
    };

    await transporter.sendMail(mailOptions);
    console.log(`[EMAIL] ✅ تم إرسال التقرير اليومي إلى ${userEmail}`);
    return true;
  } catch (error) {
    console.error('[EMAIL] ❌ خطأ في إرسال التقرير:', error instanceof Error ? error.message : String(error));
    return false;
  }
}

export function isEmailServiceEnabled(): boolean {
  return !!emailConfig.user && !!emailConfig.password;
}
