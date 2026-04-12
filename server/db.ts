import { and, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, signals, trades, portfolioStats, InsertSignal, InsertTrade, InsertPortfolioStats } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

/**
 * Get all active signals for a user
 */
export async function getUserSignals(userId: number, status: "active" | "completed" | "cancelled" = "active") {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(signals).where(
    and(eq(signals.userId, userId), eq(signals.status, status))
  );
}

/**
 * Get a single signal by ID
 */
export async function getSignalById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(signals).where(eq(signals.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

/**
 * Create a new signal
 */
export async function createSignal(signal: InsertSignal) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.insert(signals).values(signal);
  return result;
}

/**
 * Get all trades for a user
 */
export async function getUserTrades(userId: number) {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(trades).where(eq(trades.userId, userId));
}

/**
 * Create a new trade
 */
export async function createTrade(trade: InsertTrade) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.insert(trades).values(trade);
  return result;
}

/**
 * Update trade with exit price and profit/loss
 */
export async function closeTrade(tradeId: number, exitPrice: number, profitLoss: number, profitLossPercentage: number) {
  const db = await getDb();
  if (!db) return undefined;

  return db.update(trades).set({
    exitPrice,
    profitLoss,
    profitLossPercentage,
    status: "closed",
    exitDate: new Date(),
  }).where(eq(trades.id, tradeId));
}

/**
 * Get or create portfolio stats for a user
 */
export async function getOrCreatePortfolioStats(userId: number) {
  const db = await getDb();
  if (!db) return undefined;

  const existing = await db.select().from(portfolioStats).where(eq(portfolioStats.userId, userId)).limit(1);
  
  if (existing.length > 0) {
    return existing[0];
  }

  // Create default portfolio stats
  const newStats = {
    userId,
    totalCapital: 50000 * 100, // $50,000 default
    currentBalance: 50000 * 100,
    totalProfitLoss: 0,
    monthlyTarget: 100000 / 12 * 100, // ~$8,333 per month
    yearlyTarget: 100000 * 100, // $100,000 per year
  };

  await db.insert(portfolioStats).values(newStats);
  return newStats;
}

/**
 * Update portfolio stats
 */
export async function updatePortfolioStats(userId: number, updates: Partial<InsertPortfolioStats>) {
  const db = await getDb();
  if (!db) return undefined;

  return db.update(portfolioStats).set(updates).where(eq(portfolioStats.userId, userId));
}

/**
 * Calculate portfolio statistics from trades
 */
export async function calculatePortfolioStats(userId: number) {
  const db = await getDb();
  if (!db) return null;

  const userTrades = await db.select().from(trades).where(
    and(eq(trades.userId, userId), eq(trades.status, "closed"))
  );

  if (userTrades.length === 0) {
    return {
      winCount: 0,
      lossCount: 0,
      winRate: 0,
      totalProfitLoss: 0,
      averageWin: 0,
      averageLoss: 0,
    };
  }

  let winCount = 0;
  let lossCount = 0;
  let totalProfit = 0;
  let totalLoss = 0;
  let totalProfitLoss = 0;

  userTrades.forEach((trade) => {
    if (trade.profitLoss && trade.profitLoss > 0) {
      winCount++;
      totalProfit += trade.profitLoss;
    } else if (trade.profitLoss && trade.profitLoss < 0) {
      lossCount++;
      totalLoss += Math.abs(trade.profitLoss);
    }
    totalProfitLoss += trade.profitLoss || 0;
  });

  const winRate = userTrades.length > 0 ? Math.round((winCount / userTrades.length) * 100) : 0;
  const averageWin = winCount > 0 ? Math.round(totalProfit / winCount) : 0;
  const averageLoss = lossCount > 0 ? Math.round(totalLoss / lossCount) : 0;

  return {
    winCount,
    lossCount,
    winRate,
    totalProfitLoss,
    averageWin,
    averageLoss,
  };
}


