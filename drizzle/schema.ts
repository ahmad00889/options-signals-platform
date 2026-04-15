import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, json, boolean } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Trading Signals Table - stores AI-generated options trading recommendations
 */
export const signals = mysqlTable("signals", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id),
  symbol: varchar("symbol", { length: 20 }).notNull(), // SPY, QQQ, AAPL, MSFT, SPX, etc.
  strategyType: mysqlEnum("strategyType", ["bull_call_spread", "bear_call_spread", "bull_put_spread", "bear_put_spread", "iron_condor", "naked_put", "covered_call"]).notNull(),
  entryPrice: int("entryPrice").notNull(), // stored as cents (e.g., 45000 = $450.00)
  exitPrice: int("exitPrice").notNull(), // target exit price in cents
  stopLoss: int("stopLoss").notNull(), // stop loss in cents
  strikePrice: int("strikePrice").notNull(), // strike price in cents (short leg)
  longStrikePrice: int("longStrikePrice"), // long leg strike price for spreads (in cents)
  contractType: mysqlEnum("contractType", ["call", "put"]).notNull(),
  expirationDate: timestamp("expirationDate").notNull(), // options expiration date
  entryDate: timestamp("entryDate").notNull(), // when to enter the trade
  livePrice: int("livePrice"), // current market price in cents (updated via API)
  premiumReceived: int("premiumReceived").notNull(), // premium in cents
  premiumPaid: int("premiumPaid"), // premium paid for long leg (for spreads)
  maxProfit: int("maxProfit").notNull(), // max profit in cents
  maxLoss: int("maxLoss").notNull(), // max loss in cents
  successProbability: int("successProbability").notNull(), // 85 = 85%
  delta: int("delta").notNull(), // delta * 100 (e.g., 15 = 0.15)
  ivRank: int("ivRank").notNull(), // IV Rank 0-100
  supportLevel: int("supportLevel"), // support level in cents
  resistanceLevel: int("resistanceLevel"), // resistance level in cents
  
  // معايير النجاح والتحليل
  successReason: text("successReason"), // سبب اختيار هذه التوصية
  riskRewardRatio: int("riskRewardRatio"), // نسبة المخاطرة إلى الربح * 100
  profitProbability: int("profitProbability"), // احتمالية الربح
  timeDecayBenefit: int("timeDecayBenefit"), // فائدة تضاؤل الوقت (0-100)
  volatilityScore: int("volatilityScore"), // درجة التقلب (0-100)
  technicalScore: int("technicalScore"), // درجة التحليل الفني (0-100)
  fundamentalScore: int("fundamentalScore"), // درجة التحليل الأساسي (0-100)
  marketCondition: varchar("marketCondition", { length: 50 }), // حالة السوق (bullish, bearish, neutral)
  
  // معايير التقلب المتقدمة
  impliedVolatility: int("impliedVolatility"), // IV كنسبة مئوية * 100 (e.g., 2500 = 25%)
  ivRankPercentile: int("ivRankPercentile"), // IV Percentile (0-100)
  volatilitySkew: int("volatilitySkew"), // Volatility Skew * 100 (يمكن أن يكون سالب)
  ivScore: int("ivScore"), // درجة التقلب الضمني (0-100)
  skewScore: int("skewScore"), // درجة انحراف التقلب (0-100)
  
  // معايير اليونانيات (Greeks) - حاسمة لتداول الخيارات
  theta: int("theta"), // Theta - تضاؤل القيمة يومياً (بالسنتات)
  gamma: int("gamma"), // Gamma - سرعة تسارع الدلتا * 10000
  vega: int("vega"), // Vega - حساسية العقد لتغير IV * 100
  rho: int("rho"), // Rho - حساسية العقد لتغير أسعار الفائدة * 100
  thetaScore: int("thetaScore"), // درجة Theta (0-100) - كم جيد تضاؤل الوقت
  gammaScore: int("gammaScore"), // درجة Gamma (0-100) - مدى أمان الدلتا
  vegaScore: int("vegaScore"), // درجة Vega (0-100) - حماية من تغيرات IV
  greeksInterpretation: text("greeksInterpretation"), // شرح تفسيري لمعايير اليونانيات
  
  // بيانات الرسوم البيانية
  priceHistory: json("priceHistory"), // سجل الأسعار [{date, price}, ...]
  volatilityHistory: json("volatilityHistory"), // سجل التقلب [{date, iv}, ...]
  greeksHistory: json("greeksHistory"), // سجل اليونانيات [{date, theta, gamma, vega}, ...]
  
  // معلومات Spreads والـ Legs
  spreadWidth: int("spreadWidth"), // الفارق بين السترايك (في السنتات)
  netCredit: int("netCredit"), // صافي العلاوة المستلمة (في السنتات)
  
  // معلومات التوقيت والمنطقة الزمنية
  daysToExpiration: int("daysToExpiration"), // عدد الأيام المتبقية
  timezone: varchar("timezone", { length: 50 }).default("UTC"), // المنطقة الزمنية (EST, UTC, Mecca Time)
  
  // مؤشرات متقدمة جديدة
  // 1. Put/Call Ratio (PCR) - نسبة الشراء إلى البيع
  putCallRatio: int("putCallRatio"), // PCR * 1000 (e.g., 1200 = 1.2)
  pcrInterpretation: varchar("pcrInterpretation", { length: 100 }), // تفسير PCR (bullish, bearish, neutral)
  pcrScore: int("pcrScore"), // درجة PCR (0-100) - كم قوي الاتجاه
  
  // 2. Open Interest & Volume - الفائدة المفتوحة وحجم التداول
  callOpenInterest: int("callOpenInterest"), // عدد عقود Call المفتوحة
  putOpenInterest: int("putOpenInterest"), // عدد عقود Put المفتوحة
  callVolume: int("callVolume"), // حجم تداول Call
  putVolume: int("putVolume"), // حجم تداول Put
  totalOpenInterest: int("totalOpenInterest"), // إجمالي الفائدة المفتوحة
  oiVolumeRatio: int("oiVolumeRatio"), // نسبة OI/Volume * 100
  oiScore: int("oiScore"), // درجة الفائدة المفتوحة (0-100)
  volumeScore: int("volumeScore"), // درجة حجم التداول (0-100)
  
  // 3. Max Pain - نظرية الألم الأقصى
  maxPain: int("maxPain"), // سعر Max Pain (في السنتات)
  maxPainDistance: int("maxPainDistance"), // المسافة من السعر الحالي إلى Max Pain (في السنتات)
  maxPainPercentage: int("maxPainPercentage"), // نسبة المسافة من السعر الحالي * 100
  maxPainDirection: varchar("maxPainDirection", { length: 20 }), // الاتجاه (up, down, neutral)
  maxPainScore: int("maxPainScore"), // درجة Max Pain (0-100)
  
  // درجات مركبة
  advancedIndicatorsScore: int("advancedIndicatorsScore"), // درجة المؤشرات المتقدمة (0-100)
  advancedIndicatorsInterpretation: text("advancedIndicatorsInterpretation"), // تفسير المؤشرات المتقدمة
  
  status: mysqlEnum("status", ["active", "completed", "cancelled"]).default("active").notNull(),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Signal = typeof signals.$inferSelect;
export type InsertSignal = typeof signals.$inferInsert;

/**
 * Trades Table - tracks actual executed trades and their results
 */
export const trades = mysqlTable("trades", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id),
  signalId: int("signalId").references(() => signals.id),
  symbol: varchar("symbol", { length: 20 }).notNull(),
  strategyType: varchar("strategyType", { length: 50 }).notNull(),
  entryDate: timestamp("entryDate").notNull(),
  exitDate: timestamp("exitDate"),
  entryPrice: int("entryPrice").notNull(), // in cents
  exitPrice: int("exitPrice"), // in cents
  profitLoss: int("profitLoss"), // in cents (positive for profit, negative for loss)
  profitLossPercentage: int("profitLossPercentage"), // percentage * 100
  status: mysqlEnum("status", ["open", "closed", "cancelled"]).default("open").notNull(),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Trade = typeof trades.$inferSelect;
export type InsertTrade = typeof trades.$inferInsert;

/**
 * Portfolio Statistics Table - tracks user's trading performance metrics
 */
export const portfolioStats = mysqlTable("portfolioStats", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique().references(() => users.id),
  totalCapital: int("totalCapital").notNull(), // in cents
  currentBalance: int("currentBalance").notNull(), // in cents
  totalProfitLoss: int("totalProfitLoss").notNull(), // in cents
  winCount: int("winCount").default(0).notNull(),
  lossCount: int("lossCount").default(0).notNull(),
  winRate: int("winRate").default(0).notNull(), // percentage * 100 (e.g., 85 = 85%)
  averageWin: int("averageWin").default(0).notNull(), // in cents
  averageLoss: int("averageLoss").default(0).notNull(), // in cents
  monthlyTarget: int("monthlyTarget").notNull(), // monthly income target in cents
  yearlyTarget: int("yearlyTarget").notNull(), // yearly income target in cents (100000 * 100)
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type PortfolioStats = typeof portfolioStats.$inferSelect;
export type InsertPortfolioStats = typeof portfolioStats.$inferInsert;