import axios from 'axios';

const NEWS_API_KEY = process.env.NEWS_API_KEY || '';
const NEWS_API_BASE_URL = 'https://newsapi.org/v2';

export interface NewsArticle {
  title: string;
  description: string;
  url: string;
  source: string;
  publishedAt: string;
  sentiment?: 'positive' | 'negative' | 'neutral';
  sentimentScore?: number;
}

/**
 * جلب الأخبار المالية الحقيقية من NewsAPI
 */
export async function fetchFinancialNews(symbol: string, limit: number = 20): Promise<NewsArticle[]> {
  try {
    if (!NEWS_API_KEY) {
      console.warn('NEWS_API_KEY is not configured. Using mock data.');
      return getMockNewsData(symbol);
    }

    const query = `${symbol} stock OR ${symbol} earnings OR ${symbol} financial`;
    
    const response = await axios.get(`${NEWS_API_BASE_URL}/everything`, {
      params: {
        q: query,
        sortBy: 'publishedAt',
        language: 'en',
        pageSize: limit,
        apiKey: NEWS_API_KEY
      },
      timeout: 10000
    });

    return response.data.articles.map((article: any) => ({
      title: article.title,
      description: article.description || '',
      url: article.url,
      source: article.source.name,
      publishedAt: article.publishedAt
    }));
  } catch (error) {
    console.error(`Error fetching news for ${symbol}:`, error);
    return getMockNewsData(symbol);
  }
}

/**
 * تحليل مشاعر الأخبار باستخدام كلمات مفتاحية
 */
export function analyzeNewsHeadlineSentiment(headlines: string[]): {
  positiveCount: number;
  negativeCount: number;
  neutralCount: number;
  sentimentScore: number; // -100 to 100
  interpretation: string;
} {
  const positiveKeywords = [
    'beat', 'surge', 'rally', 'gain', 'profit', 'growth', 'bullish',
    'strong', 'upgrade', 'outperform', 'beat expectations', 'record',
    'momentum', 'breakout', 'soar', 'jump', 'rise', 'advance'
  ];

  const negativeKeywords = [
    'miss', 'drop', 'decline', 'loss', 'bearish', 'weak', 'downgrade',
    'underperform', 'miss expectations', 'crash', 'plunge', 'fall',
    'slump', 'selloff', 'concern', 'warning', 'risk', 'collapse'
  ];

  let positiveCount = 0;
  let negativeCount = 0;

  headlines.forEach(headline => {
    const lowerHeadline = headline.toLowerCase();
    
    positiveKeywords.forEach(keyword => {
      if (lowerHeadline.includes(keyword)) positiveCount++;
    });

    negativeKeywords.forEach(keyword => {
      if (lowerHeadline.includes(keyword)) negativeCount++;
    });
  });

  const neutralCount = headlines.length - positiveCount - negativeCount;
  const sentimentScore = ((positiveCount - negativeCount) / headlines.length) * 100;

  let interpretation = '';
  if (sentimentScore > 50) {
    interpretation = 'إيجابي جداً - الأخبار قوية';
  } else if (sentimentScore > 20) {
    interpretation = 'إيجابي - معنويات جيدة';
  } else if (sentimentScore > -20) {
    interpretation = 'محايد - لا توجد إشارات واضحة';
  } else if (sentimentScore > -50) {
    interpretation = 'سلبي - معنويات ضعيفة';
  } else {
    interpretation = 'سلبي جداً - الأخبار ضعيفة';
  }

  return {
    positiveCount,
    negativeCount,
    neutralCount,
    sentimentScore: Math.round(sentimentScore),
    interpretation
  };
}

/**
 * بيانات وهمية احتياطية
 */
function getMockNewsData(symbol: string): NewsArticle[] {
  return [
    {
      title: `${symbol} Reports Strong Q4 Earnings Beat`,
      description: 'Company exceeds analyst expectations with record revenue',
      url: '#',
      source: 'Bloomberg',
      publishedAt: new Date().toISOString()
    },
    {
      title: `${symbol} Launches New Product Line`,
      description: 'New product expected to drive growth in coming quarters',
      url: '#',
      source: 'Reuters',
      publishedAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
    },
    {
      title: `Analyst Upgrades ${symbol} to Buy`,
      description: 'Positive outlook on company fundamentals',
      url: '#',
      source: 'CNBC',
      publishedAt: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString()
    }
  ];
}
