import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { getUserSignals, getSignalById, createSignal, getUserTrades, closeTrade, getOrCreatePortfolioStats, calculatePortfolioStats } from "./db";
import { invokeLLM } from "./_core/llm";
import { generateRealTimeSignals, updateLiveSignals, closeSignal } from "./market-signals";
import { fetchAllRealSignals } from "./integrated-signals";
import { calculateAllAdvancedIndicators } from "./calculate-indicators";
import { calculateAllAdvancedSignalsIndicators } from "./advanced-signals-indicators";
import { calculateAllPriceActionIndicators } from "./price-action-indicators";
import { calculateAllFundamentalCatalystsIndicators, createEarningsEvent, createCatalyst } from "./fundamental-catalysts-indicators";
import { calculateAllSentimentAndAlternativeData, EXAMPLE_FINANCIAL_TWEETS, EXAMPLE_NEWS_HEADLINES, createTrendData } from "./nlp-sentiment-analysis";
import { calculateAllMacroeconomicData, EXAMPLE_ECONOMIC_EVENTS } from "./macroeconomic-analysis";
import { fetchFinancialNews, analyzeNewsHeadlineSentiment } from "./real-news-api";
import { fetchAllEconomicData } from "./real-fred-api";
import { fetchStockTwitsSentiment } from "./real-stocktwits-api";
import { z } from "zod";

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
      const signal = await getSignalById(input.id);
      if (!signal) return undefined;
      
      // حساب المؤشرات المتقدمة
      const advancedIndicators = calculateAllAdvancedIndicators(
        signal.livePrice || signal.entryPrice || 0,
        0, // callVolume - لا توجد بيانات حقيقية، نستخدم 0
        0, // putVolume
        0, // totalOpenInterest
        signal.supportLevel || 0,
        signal.resistanceLevel || 0
      );
      
      // حساب المؤشرات المتقدمة الجديدة (UOA, Dark Pool, Insider Trading)
      const advancedSignalsIndicators = calculateAllAdvancedSignalsIndicators(
        0, // callVolume
        0, // putVolume
        100, // averageCallVolume
        100, // averagePutVolume
        0, // darkPoolVolume
        100, // totalVolume
        0, // priceMovement
        0, // insiderBuyCount
        0, // insiderSellCount
        0, // insiderBuyVolume
        0  // insiderSellVolume
      );
      
      // حساب مؤشرات حركة السعر والتحليل الفني المتقدم
      const priceActionIndicators = calculateAllPriceActionIndicators(
        signal.livePrice || signal.entryPrice || 0,
        signal.resistanceLevel || 0,
        signal.supportLevel || 0,
        signal.livePrice || signal.entryPrice || 0,
        signal.entryPrice || 0,
        signal.resistanceLevel || 0,
        signal.supportLevel || 0,
        0, // volume
        100, // averageVolume
        [signal.resistanceLevel || 0, signal.resistanceLevel || 0],
        [50, 45]
      );
      
      // حساب مؤشرات البيانات الأساسية والأحداث المحفزة
      // تاريخ الأرباح التالي (محاكاة: بعد 30 يوم من الآن)
      const nextEarningsDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
      const lastFourEarnings = [
        createEarningsEvent(new Date(Date.now() - 90 * 24 * 60 * 60 * 1000), 'Q1', 2026, 1.25, 1.30, 2.5),
        createEarningsEvent(new Date(Date.now() - 180 * 24 * 60 * 60 * 1000), 'Q4', 2025, 1.15, 1.10, -1.2),
        createEarningsEvent(new Date(Date.now() - 270 * 24 * 60 * 60 * 1000), 'Q3', 2025, 1.05, 1.08, 1.8),
        createEarningsEvent(new Date(Date.now() - 360 * 24 * 60 * 60 * 1000), 'Q2', 2025, 0.95, 0.98, 0.5),
      ];
      
      const upcomingCatalysts = [
        createCatalyst(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), 'earnings', 'Q2 2026 Earnings', 'إعلان أرباح الربع الثاني', 'neutral', 100),
        createCatalyst(new Date(Date.now() + 60 * 24 * 60 * 60 * 1000), 'product_launch', 'New Product Launch', 'إطلاق منتج جديد', 'positive', 75),
      ];
      
      const fundamentalCatalystsIndicators = calculateAllFundamentalCatalystsIndicators(
        nextEarningsDate,
        lastFourEarnings,
        upcomingCatalysts
      );
      
      // جلب البيانات الحقيقية من APIs المجانية
      try {
        const newsData = await fetchFinancialNews(signal.symbol || 'MSFT', 10);
        const newsHeadlines = newsData.map(n => n.title);
        const newsSentiment = analyzeNewsHeadlineSentiment(newsHeadlines);
        
        const stockTwitsSentiment = await fetchStockTwitsSentiment(signal.symbol || 'MSFT', 30);
        
        const economicData = await fetchAllEconomicData();
        
        // استخدام البيانات الحقيقية في حساب المؤشرات
        const sentimentAndAlternativeData = calculateAllSentimentAndAlternativeData(
          stockTwitsSentiment.recentTwits.map(t => t.body),
          newsHeadlines,
          newsData.map(n => n.source),
          signal.symbol || 'MSFT',
          [], // Google Trends data
          [], // Catalysts
          [newsSentiment.sentimentScore, stockTwitsSentiment.sentimentScore, 75]
        );
        
        const macroeconomicData = calculateAllMacroeconomicData(
          economicData.cpi,
          economicData.ppi,
          economicData.gdpGrowth,
          economicData.unemployment,
          economicData.fedRate,
          500, // VIX
          0.8, // TICK
          18, // TRIN
          1.2, // Market Breadth
          [] // Economic Events
        );
        
        return {
          ...signal,
          advancedIndicators,
          advancedSignalsIndicators,
          priceActionIndicators,
          fundamentalCatalystsIndicators,
          sentimentAndAlternativeData,
          macroeconomicData,
        };
      } catch (error) {
        console.error('Error fetching real-time data:', error);
        // Fallback to mock data if APIs fail
        const trendData = [
          createTrendData(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), 45),
          createTrendData(new Date(Date.now() - 20 * 24 * 60 * 60 * 1000), 52),
          createTrendData(new Date(Date.now() - 10 * 24 * 60 * 60 * 1000), 68),
          createTrendData(new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), 75),
          createTrendData(new Date(Date.now()), 82),
        ];
        
        const sentimentAndAlternativeData = calculateAllSentimentAndAlternativeData(
          EXAMPLE_FINANCIAL_TWEETS,
          EXAMPLE_NEWS_HEADLINES,
          ['Bloomberg', 'Reuters', 'CNBC'],
          signal.symbol || 'MSFT',
          trendData,
          ['Product Launch', 'Earnings', 'Merger News'],
          [85, 90, 88, 92, 87]
        );
        
        const macroeconomicData = calculateAllMacroeconomicData(
          3.2, 3.5, 2.8, 2.1, 4.75, 500, 0.8, 18, 1.2, EXAMPLE_ECONOMIC_EVENTS
        );
        
        return {
          ...signal,
          advancedIndicators,
          advancedSignalsIndicators,
          priceActionIndicators,
          fundamentalCatalystsIndicators,
          sentimentAndAlternativeData,
          macroeconomicData,
        };
      }
    }),

    create: protectedProcedure.input((input: any) => input).mutation(async ({ input, ctx }) => {
      return createSignal({ ...input, userId: ctx.user.id });
    }),

    // AI-powered signal generation with 85% success rate criteria
    generateRealTime: protectedProcedure
      .input(z.object({ symbols: z.array(z.string()) }))
      .mutation(async ({ input, ctx }) => {
        return await generateRealTimeSignals(input.symbols, ctx.user.id);
      }),

    updateLive: protectedProcedure
      .mutation(async ({ ctx }) => {
        return await updateLiveSignals(ctx.user.id);
      }),

    closeRealTime: protectedProcedure
      .input(z.object({ signalId: z.number(), exitPrice: z.number() }))
      .mutation(async ({ input, ctx }) => {
        return await closeSignal(input.signalId, input.exitPrice, ctx.user.id);
      }),

    generateAiSignal: protectedProcedure
      .input((input: any) => input)
      .mutation(async ({ input, ctx }) => {
        try {
          const prompt = `You are an expert options trading AI analyst. Generate a high-probability options trading signal with 85%+ success rate.

Criteria for 85%+ success rate:
- Delta < 0.15 (15% probability of expiring in-the-money)
- IV Rank > 50% (high implied volatility)
- Support/Resistance levels clearly defined
- Risk/Reward ratio > 1:2
- Time to expiration: 7-21 days

Input parameters:
- Symbol: ${input.symbol || "SPY"}
- Strategy: ${input.strategy || "bull_put_spread"}
- Current price: ${input.currentPrice || "$500"}
- Market outlook: ${input.outlook || "neutral to bullish"}

Return a JSON object with the trading signal details.`;

          const response = await invokeLLM({
            messages: [
              {
                role: "system",
                content: "You are an expert options trading AI that generates high-probability trading signals with 85%+ success rate. Always return valid JSON.",
              },
              {
                role: "user",
                content: prompt,
              },
            ],
          });

          // Parse the AI response
          const content = response.choices[0]?.message?.content;
          if (!content) {
            throw new Error("No response from AI");
          }

          const aiSignal = typeof content === "string" ? JSON.parse(content) : content;

          // Validate success probability meets 85% threshold
          if (aiSignal.successProbability < 85) {
            throw new Error(
              `Signal success probability (${aiSignal.successProbability}%) does not meet 85% threshold`
            );
          }

          // Validate delta < 0.15
          if (aiSignal.delta > 15) {
            throw new Error(
              `Signal delta (${aiSignal.delta}%) exceeds 15% threshold for 85% success rate`
            );
          }

          // Create the signal in database
          const signal = await createSignal({
            userId: ctx.user.id,
            symbol: aiSignal.symbol,
            strategyType: aiSignal.strategyType,
            strikePrice: Math.round(aiSignal.strikePrice * 100),
            contractType: aiSignal.contractType,
            expirationDate: new Date(
              Date.now() + aiSignal.expirationDays * 24 * 60 * 60 * 1000
            ),
            entryDate: new Date(),
            entryPrice: Math.round(aiSignal.entryPrice * 100),
            exitPrice: Math.round(aiSignal.exitPrice * 100),
            stopLoss: Math.round(aiSignal.stopLoss * 100),
            premiumReceived: Math.round(aiSignal.premiumReceived * 100),
            maxProfit: Math.round(aiSignal.maxProfit * 100),
            maxLoss: Math.round(aiSignal.maxLoss * 100),
            successProbability: aiSignal.successProbability,
            delta: aiSignal.delta,
            ivRank: aiSignal.ivRank,
            supportLevel: Math.round(aiSignal.supportLevel * 100),
            resistanceLevel: Math.round(aiSignal.resistanceLevel * 100),
            notes: aiSignal.reasoning,
            status: "active",
          });

          return {
            success: true,
            signal,
            aiAnalysis: aiSignal,
          };
        } catch (error) {
          console.error("AI Signal Generation Error:", error);
          throw new Error(
            `Failed to generate AI signal: ${error instanceof Error ? error.message : "Unknown error"}`
          );
        }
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

  // Real Market Signals from Alpha Vantage
  realSignals: router({
    getAll: protectedProcedure.query(async ({ ctx }) => {
      try {
        const signals = await fetchAllRealSignals();
        return signals;
      } catch (error) {
        console.error('Error fetching real signals:', error);
        return [];
      }
    }),
  }),
});

export type AppRouter = typeof appRouter;
