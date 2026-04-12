import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { getUserSignals, getSignalById, createSignal, getUserTrades, closeTrade, getOrCreatePortfolioStats, calculatePortfolioStats } from "./db";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Trading Signals Router
  signals: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return getUserSignals(ctx.user.id, "active");
    }),
    
    getById: protectedProcedure.input((input: any) => input).query(async ({ input }) => {
      return getSignalById(input.id);
    }),

    create: protectedProcedure.input((input: any) => input).mutation(async ({ input, ctx }) => {
      return createSignal({ ...input, userId: ctx.user.id });
    }),
  }),

  // Trades Router
  trades: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return getUserTrades(ctx.user.id);
    }),

    close: protectedProcedure.input((input: any) => input).mutation(async ({ input, ctx }) => {
      return closeTrade(input.tradeId, input.exitPrice, input.profitLoss, input.profitLossPercentage);
    }),
  }),

  // Portfolio Router
  portfolio: router({
    stats: protectedProcedure.query(async ({ ctx }) => {
      return getOrCreatePortfolioStats(ctx.user.id);
    }),

    calculateStats: protectedProcedure.query(async ({ ctx }) => {
      return calculatePortfolioStats(ctx.user.id);
    }),
  }),
});

export type AppRouter = typeof appRouter;
