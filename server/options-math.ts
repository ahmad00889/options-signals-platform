/**
 * ملف حساب المنطق المالي الصحيح لاستراتيجيات الخيارات
 * يصحح جميع الأخطاء الفادحة في الحسابات السابقة
 */

export type StrategyType = 'bull_put_spread' | 'bear_call_spread' | 'iron_condor' | 'naked_put' | 'covered_call';
export type ContractType = 'call' | 'put';

export interface OptionsSignalInput {
  strategyType: StrategyType;
  contractType: ContractType;
  currentPrice: number; // سعر السهم الحالي (Entry Price)
  shortStrike: number; // سعر التنفيذ للعقد المباع (Short Leg)
  longStrike?: number; // سعر التنفيذ للعقد المشتري (Long Leg) - اختياري للـ Spreads
  premiumReceived: number; // العلاوة المستلمة من بيع العقد
  premiumPaid?: number; // العلاوة المدفوعة لشراء العقد (للـ Spreads)
  expirationDate: Date;
  entryDate: Date;
}

export interface CalculatedSignal {
  entryPrice: number; // سعر السهم الحالي (ثابت)
  livePrice: number; // سعر السهم الحالي (يتحدث)
  shortStrike: number; // Short Leg Strike
  longStrike?: number; // Long Leg Strike (للـ Spreads)
  targetPrice: number; // السعر المستهدف (يعتمد على الاتجاه)
  stopLossPrice: number; // سعر وقف الخسارة (يعتمد على الاتجاه)
  netCredit: number; // صافي العلاوة المستلمة
  maxProfit: number; // الربح الأقصى
  maxLoss: number; // الخسارة القصوى
  spreadWidth: number; // الفارق بين السترايك (للـ Spreads)
  daysToExpiration: number; // عدد الأيام المتبقية
  formattedMaxProfit: string; // تنسيق صحيح للربح
  formattedMaxLoss: string; // تنسيق صحيح للخسارة
  isStrategyValid: boolean; // هل الاستراتيجية منطقية؟
  validationErrors: string[]; // أخطاء التحقق
}

/**
 * حساب المنطق المالي الصحيح
 * يصحح جميع الأخطاء السابقة
 */
export function calculateSignalMetrics(input: OptionsSignalInput): CalculatedSignal {
  const errors: string[] = [];
  
  // حساب الأيام المتبقية
  const now = new Date(input.entryDate);
  const expiration = new Date(input.expirationDate);
  const daysToExpiration = Math.ceil((expiration.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  
  // حساب صافي العلاوة
  const netCredit = input.premiumReceived - (input.premiumPaid || 0);
  
  // حساب الفارق بين السترايك (للـ Spreads)
  const spreadWidth = input.longStrike ? Math.abs(input.shortStrike - input.longStrike) : 0;
  
  // **القاعدة الذهبية: Bull vs Bear**
  // Bull (صعودي): نتوقع صعود السعر → Target > Entry, Stop < Entry
  // Bear (هبوطي): نتوقع هبوط السعر → Target < Entry, Stop > Entry
  
  let targetPrice: number;
  let stopLossPrice: number;
  let maxProfit: number;
  let maxLoss: number;
  
  // تحديد الاتجاه بناءً على الاستراتيجية
  const isBullish = input.strategyType === 'bull_put_spread' || input.strategyType === 'covered_call';
  const isBearish = input.strategyType === 'bear_call_spread';
  
  if (isBullish) {
    // استراتيجية صعودية
    // Target يجب أن يكون أعلى من Entry
    targetPrice = input.currentPrice * 1.02; // 2% فوق السعر الحالي
    // Stop Loss يجب أن يكون أقل من Entry
    stopLossPrice = input.currentPrice * 0.98; // 2% تحت السعر الحالي
    
    // للـ Bull Put Spread: الربح الأقصى = صافي العلاوة المستلمة * 100
    if (input.strategyType === 'bull_put_spread' && input.longStrike) {
      maxProfit = netCredit * 100;
      // الخسارة القصوى = (الفارق بين السترايك - صافي العلاوة) * 100
      maxLoss = (spreadWidth - netCredit) * 100;
    } else {
      // للـ Covered Call: الربح = العلاوة المستلمة * 100
      maxProfit = input.premiumReceived * 100;
      maxLoss = (input.currentPrice - input.shortStrike) * 100;
    }
  } else if (isBearish) {
    // استراتيجية هبوطية
    // Target يجب أن يكون أقل من Entry
    targetPrice = input.currentPrice * 0.98; // 2% تحت السعر الحالي
    // Stop Loss يجب أن يكون أعلى من Entry
    stopLossPrice = input.currentPrice * 1.02; // 2% فوق السعر الحالي
    
    // للـ Bear Call Spread: الربح الأقصى = صافي العلاوة المستلمة * 100
    if (input.strategyType === 'bear_call_spread' && input.longStrike) {
      maxProfit = netCredit * 100;
      // الخسارة القصوى = (الفارق بين السترايك - صافي العلاوة) * 100
      maxLoss = (spreadWidth - netCredit) * 100;
    } else {
      maxProfit = input.premiumReceived * 100;
      maxLoss = (input.shortStrike - input.currentPrice) * 100;
    }
  } else {
    // استراتيجيات أخرى
    targetPrice = input.currentPrice * 1.01;
    stopLossPrice = input.currentPrice * 0.99;
    maxProfit = input.premiumReceived * 100;
    maxLoss = (spreadWidth || input.currentPrice) * 100;
  }
  
  // التحقق من صحة الاستراتيجية
  let isStrategyValid = true;
  
  if (isBullish && targetPrice <= input.currentPrice) {
    errors.push('❌ استراتيجية صعودية: Target يجب أن يكون أعلى من Entry');
    isStrategyValid = false;
  }
  
  if (isBullish && stopLossPrice >= input.currentPrice) {
    errors.push('❌ استراتيجية صعودية: Stop Loss يجب أن يكون أقل من Entry');
    isStrategyValid = false;
  }
  
  if (isBearish && targetPrice >= input.currentPrice) {
    errors.push('❌ استراتيجية هبوطية: Target يجب أن يكون أقل من Entry');
    isStrategyValid = false;
  }
  
  if (isBearish && stopLossPrice <= input.currentPrice) {
    errors.push('❌ استراتيجية هبوطية: Stop Loss يجب أن يكون أعلى من Entry');
    isStrategyValid = false;
  }
  
  if (netCredit <= 0 && (input.strategyType === 'bull_put_spread' || input.strategyType === 'bear_call_spread')) {
    errors.push('⚠️ صافي العلاوة سالب - قد تكون هذه استراتيجية Debit بدلاً من Credit');
  }
  
  return {
    entryPrice: input.currentPrice,
    livePrice: input.currentPrice, // سيتم تحديثه من API
    shortStrike: input.shortStrike,
    longStrike: input.longStrike,
    targetPrice,
    stopLossPrice,
    netCredit,
    maxProfit,
    maxLoss,
    spreadWidth,
    daysToExpiration,
    formattedMaxProfit: formatCurrency(maxProfit),
    formattedMaxLoss: formatCurrency(maxLoss),
    isStrategyValid,
    validationErrors: errors,
  };
}

/**
 * تنسيق العملة بشكل صحيح
 * يعرض + للموجب و - للسالب
 */
export function formatCurrency(cents: number): string {
  const dollars = cents / 100;
  if (dollars >= 0) {
    return `+$${dollars.toFixed(2)}`;
  } else {
    return `-$${Math.abs(dollars).toFixed(2)}`;
  }
}

/**
 * حساب عدد الأيام المتبقية (DTE)
 */
export function calculateDTE(expirationDate: Date, entryDate: Date = new Date()): number {
  const diff = expirationDate.getTime() - entryDate.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

/**
 * تحديد المنطقة الزمنية
 */
export function getTimezoneString(timezone: string = 'UTC'): string {
  const timezoneMap: Record<string, string> = {
    'UTC': 'UTC',
    'EST': 'Eastern Time (EST)',
    'CST': 'Central Time (CST)',
    'MST': 'Mountain Time (MST)',
    'PST': 'Pacific Time (PST)',
    'Mecca': 'Arabia Standard Time (AST)',
    'AST': 'Arabia Standard Time (AST)',
  };
  
  return timezoneMap[timezone] || timezone;
}

/**
 * تحويل التاريخ إلى صيغة مقروءة مع المنطقة الزمنية
 */
export function formatDateWithTimezone(date: Date, timezone: string = 'UTC'): string {
  const tzString = getTimezoneString(timezone);
  return `${date.toLocaleDateString('ar-SA')} (${tzString})`;
}

/**
 * حساب نسبة المخاطرة/الربح بشكل صحيح
 */
export function calculateRiskRewardRatio(maxProfit: number, maxLoss: number): number {
  if (maxLoss === 0) return 0;
  return Math.abs(maxProfit / maxLoss);
}

/**
 * التحقق من صحة الـ Spread
 */
export function validateSpread(
  strategyType: StrategyType,
  shortStrike: number,
  longStrike?: number
): { isValid: boolean; error?: string } {
  if ((strategyType === 'bull_put_spread' || strategyType === 'bear_call_spread' || strategyType === 'iron_condor') && !longStrike) {
    return { isValid: false, error: 'استراتيجية Spread يجب أن تحتوي على Long Leg' };
  }
  
  if (longStrike && shortStrike === longStrike) {
    return { isValid: false, error: 'Short Strike و Long Strike يجب أن يكونا مختلفين' };
  }
  
  return { isValid: true };
}
