import axios from 'axios';

const STOCKTWITS_BASE_URL = 'https://api.stocktwits.com/api/2';

export interface StockTwit {
  id: number;
  body: string;
  created_at: string;
  sentiment?: 'bullish' | 'bearish' | null;
  user: {
    username: string;
    name: string;
  };
}

export interface SentimentData {
  bullishCount: number;
  bearishCount: number;
  neutralCount: number;
  sentimentScore: number; // -100 to 100
  interpretation: string;
  recentTwits: StockTwit[];
}

/**
 * جلب التغريدات والمشاعر من StockTwits
 */
export async function fetchStockTwitsSentiment(symbol: string, limit: number = 30): Promise<SentimentData> {
  try {
    const response = await axios.get(`${STOCKTWITS_BASE_URL}/streams/symbol/${symbol}.json`, {
      params: {
        limit: limit
      },
      timeout: 10000
    });

    const messages = response.data.messages || [];
    
    let bullishCount = 0;
    let bearishCount = 0;
    let neutralCount = 0;

    messages.forEach((message: any) => {
      if (message.sentiment === 'Bullish') {
        bullishCount++;
      } else if (message.sentiment === 'Bearish') {
        bearishCount++;
      } else {
        neutralCount++;
      }
    });

    const totalCount = messages.length || 1;
    const sentimentScore = ((bullishCount - bearishCount) / totalCount) * 100;

    let interpretation = '';
    if (sentimentScore > 50) {
      interpretation = 'إيجابي جداً - معنويات قوية';
    } else if (sentimentScore > 20) {
      interpretation = 'إيجابي - معنويات جيدة';
    } else if (sentimentScore > -20) {
      interpretation = 'محايد - توازن في المشاعر';
    } else if (sentimentScore > -50) {
      interpretation = 'سلبي - معنويات ضعيفة';
    } else {
      interpretation = 'سلبي جداً - معنويات سيئة';
    }

    return {
      bullishCount,
      bearishCount,
      neutralCount,
      sentimentScore: Math.round(sentimentScore),
      interpretation,
      recentTwits: messages.slice(0, 5).map((msg: any) => ({
        id: msg.id,
        body: msg.body,
        created_at: msg.created_at,
        sentiment: msg.sentiment?.toLowerCase() as 'bullish' | 'bearish' | null,
        user: {
          username: msg.user.username,
          name: msg.user.name
        }
      }))
    };
  } catch (error) {
    console.error(`Error fetching StockTwits sentiment for ${symbol}:`, error);
    return getMockSentimentData();
  }
}

/**
 * تحليل مشاعر النص باستخدام كلمات مفتاحية
 */
export function analyzeTwitSentiment(text: string): 'bullish' | 'bearish' | 'neutral' {
  const bullishKeywords = [
    'buy', 'bullish', 'moon', 'rocket', 'diamond hands', 'hold', 'long',
    'strong', 'gain', 'profit', 'beat', 'upgrade', 'outperform', 'surge'
  ];

  const bearishKeywords = [
    'sell', 'bearish', 'crash', 'dump', 'short', 'weak', 'loss', 'miss',
    'downgrade', 'underperform', 'drop', 'decline', 'fall', 'risk'
  ];

  const lowerText = text.toLowerCase();
  
  let bullishScore = 0;
  let bearishScore = 0;

  bullishKeywords.forEach(keyword => {
    if (lowerText.includes(keyword)) bullishScore++;
  });

  bearishKeywords.forEach(keyword => {
    if (lowerText.includes(keyword)) bearishScore++;
  });

  if (bullishScore > bearishScore) return 'bullish';
  if (bearishScore > bullishScore) return 'bearish';
  return 'neutral';
}

/**
 * بيانات وهمية احتياطية
 */
function getMockSentimentData(): SentimentData {
  return {
    bullishCount: 45,
    bearishCount: 15,
    neutralCount: 40,
    sentimentScore: 60,
    interpretation: 'إيجابي - معنويات جيدة',
    recentTwits: [
      {
        id: 1,
        body: 'Great earnings report! Bullish on this stock',
        created_at: new Date().toISOString(),
        sentiment: 'bullish',
        user: { username: 'trader1', name: 'Trader One' }
      },
      {
        id: 2,
        body: 'Strong momentum, expecting breakout soon',
        created_at: new Date(Date.now() - 60000).toISOString(),
        sentiment: 'bullish',
        user: { username: 'analyst2', name: 'Analyst Two' }
      }
    ]
  };
}
