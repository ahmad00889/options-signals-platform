/**
 * معالجة اللغات الطبيعية (NLP) لتحليل المشاعر:
 * 1. X/Twitter Sentiment - تحليل مشاعر التغريدات المالية
 * 2. News Sentiment - تحليل مشاعر العناوين الإخبارية
 * 3. Google Trends - تحليل اتجاهات البحث
 */

export interface SentimentAnalysis {
  text: string;
  sentiment: 'very_positive' | 'positive' | 'neutral' | 'negative' | 'very_negative';
  score: number; // -1 to 1
  confidence: number; // 0-100
  keywords: string[];
}

export interface XSentimentData {
  tweets: SentimentAnalysis[];
  averageSentiment: number; // -1 to 1
  sentimentDistribution: {
    veryPositive: number;
    positive: number;
    neutral: number;
    negative: number;
    veryNegative: number;
  };
  trendingKeywords: string[];
  engagementScore: number; // 0-100
  score: number; // 0-100
  interpretation: string;
}

export interface NewsSentimentData {
  headlines: SentimentAnalysis[];
  averageSentiment: number; // -1 to 1
  sources: string[];
  recentNewsCount: number;
  newsScore: number; // 0-100
  interpretation: string;
}

export interface GoogleTrendsData {
  searchTerm: string;
  trendingUp: boolean;
  trendIntensity: number; // 0-100
  relatedSearches: string[];
  peakDate?: Date;
  trendsScore: number; // 0-100
  interpretation: string;
}

export interface SentimentAndAlternativeData {
  xSentiment: XSentimentData;
  newsSentiment: NewsSentimentData;
  googleTrends: GoogleTrendsData;
  combinedScore: number; // 0-100
  overallSentimentSignal: 'strong_bullish' | 'bullish' | 'neutral' | 'bearish' | 'strong_bearish';
}

/**
 * قاموس الكلمات الإيجابية والسلبية للتحليل السريع
 */
const POSITIVE_KEYWORDS = [
  'bullish', 'buy', 'strong', 'excellent', 'great', 'amazing',
  'profit', 'gain', 'surge', 'rocket', 'moon', 'boom',
  'breakthrough', 'success', 'growth', 'expansion', 'upgrade',
  'approval', 'deal', 'partnership', 'innovation', 'record',
  'outperform', 'beat', 'exceed', 'rally', 'jump'
];

const NEGATIVE_KEYWORDS = [
  'bearish', 'sell', 'weak', 'terrible', 'bad', 'awful',
  'loss', 'crash', 'plunge', 'collapse', 'dump', 'tank',
  'fail', 'decline', 'drop', 'downgrade', 'miss', 'delay',
  'scandal', 'lawsuit', 'recall', 'bankruptcy', 'warning',
  'underperform', 'slump', 'tumble', 'bearish', 'risk'
];

/**
 * تحليل المشاعر من نص باستخدام تقنيات NLP بسيطة
 */
export function analyzeSentiment(text: string): SentimentAnalysis {
  const lowerText = text.toLowerCase();
  
  // حساب الكلمات الإيجابية والسلبية
  let positiveCount = 0;
  let negativeCount = 0;
  const foundKeywords: string[] = [];

  POSITIVE_KEYWORDS.forEach(keyword => {
    const regex = new RegExp(`\\b${keyword}\\b`, 'gi');
    const matches = lowerText.match(regex);
    if (matches) {
      positiveCount += matches.length;
      foundKeywords.push(keyword);
    }
  });

  NEGATIVE_KEYWORDS.forEach(keyword => {
    const regex = new RegExp(`\\b${keyword}\\b`, 'gi');
    const matches = lowerText.match(regex);
    if (matches) {
      negativeCount += matches.length;
      foundKeywords.push(keyword);
    }
  });

  // حساب درجة المشاعر
  const totalKeywords = positiveCount + negativeCount;
  let sentimentScore = 0;
  let confidence = 0;

  if (totalKeywords > 0) {
    sentimentScore = (positiveCount - negativeCount) / totalKeywords;
    confidence = Math.min(100, (totalKeywords / 10) * 100);
  } else {
    // إذا لم توجد كلمات مفتاحية، استخدم طول النص كمؤشر
    confidence = Math.min(50, (text.length / 100) * 10);
  }

  // تحديد نوع المشاعر
  let sentiment: 'very_positive' | 'positive' | 'neutral' | 'negative' | 'very_negative';
  if (sentimentScore >= 0.5) {
    sentiment = 'very_positive';
  } else if (sentimentScore >= 0.2) {
    sentiment = 'positive';
  } else if (sentimentScore > -0.2) {
    sentiment = 'neutral';
  } else if (sentimentScore > -0.5) {
    sentiment = 'negative';
  } else {
    sentiment = 'very_negative';
  }

  return {
    text,
    sentiment,
    score: sentimentScore,
    confidence,
    keywords: foundKeywords.filter((k, i, arr) => arr.indexOf(k) === i),
  };
}

/**
 * تحليل مشاعر التغريدات (X/Twitter)
 */
export function analyzeXSentiment(
  tweets: string[] = [],
  engagementMetrics: number[] = []
): XSentimentData {
  // تحليل المشاعر لكل تغريدة
  const analyzedTweets = tweets.map(tweet => analyzeSentiment(tweet));

  // حساب متوسط المشاعر
  const totalScore = analyzedTweets.reduce((sum, t) => sum + t.score, 0);
  const averageSentiment = analyzedTweets.length > 0 ? totalScore / analyzedTweets.length : 0;

  // توزيع المشاعر
  const sentimentDistribution = {
    veryPositive: analyzedTweets.filter(t => t.sentiment === 'very_positive').length,
    positive: analyzedTweets.filter(t => t.sentiment === 'positive').length,
    neutral: analyzedTweets.filter(t => t.sentiment === 'neutral').length,
    negative: analyzedTweets.filter(t => t.sentiment === 'negative').length,
    veryNegative: analyzedTweets.filter(t => t.sentiment === 'very_negative').length,
  };

  // جمع الكلمات المفتاحية
  const allKeywords: string[] = [];
  analyzedTweets.forEach(t => {
    t.keywords.forEach(k => allKeywords.push(k));
  });
  const keywordFrequency: { [key: string]: number } = {};
  allKeywords.forEach(keyword => {
    keywordFrequency[keyword] = (keywordFrequency[keyword] || 0) + 1;
  });
  const trendingKeywords = Object.entries(keywordFrequency)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([keyword]) => keyword);
  
  // تحويل Set إلى Array بدلاً من استخدام spread operator
  const uniqueKeywords: string[] = [];
  const keywordSet = new Set(allKeywords);
  keywordSet.forEach(keyword => uniqueKeywords.push(keyword));

  // حساب درجة الانخراط
  const engagementScore = engagementMetrics.length > 0 
    ? Math.min(100, (engagementMetrics.reduce((a, b) => a + b, 0) / engagementMetrics.length) * 10)
    : 50;

  // حساب الدرجة الكلية
  const sentimentScore = Math.round(((averageSentiment + 1) / 2) * 100);
  const score = Math.round((sentimentScore * 0.7 + engagementScore * 0.3));

  let interpretation: string;
  if (score >= 80) {
    interpretation = '🟢 مشاعر إيجابية جداً - الجمهور متفائل جداً';
  } else if (score >= 60) {
    interpretation = '🟢 مشاعر إيجابية - الجمهور متفائل';
  } else if (score >= 40) {
    interpretation = '⚪ مشاعر محايدة - آراء متقسمة';
  } else if (score >= 20) {
    interpretation = '🔴 مشاعر سلبية - الجمهور متخوف';
  } else {
    interpretation = '🔴 مشاعر سلبية جداً - الجمهور خائف جداً';
  }

  return {
    tweets: analyzedTweets,
    averageSentiment,
    sentimentDistribution,
    trendingKeywords,
    engagementScore,
    score,
    interpretation,
  };
}

/**
 * تحليل مشاعر الأخبار
 */
export function analyzeNewsSentiment(
  headlines: string[] = [],
  sources: string[] = []
): NewsSentimentData {
  // تحليل المشاعر لكل عنوان
  const analyzedHeadlines = headlines.map(headline => analyzeSentiment(headline));

  // حساب متوسط المشاعر
  const totalScore = analyzedHeadlines.reduce((sum, h) => sum + h.score, 0);
  const averageSentiment = analyzedHeadlines.length > 0 ? totalScore / analyzedHeadlines.length : 0;

  // حساب الدرجة
  const newsScore = Math.round(((averageSentiment + 1) / 2) * 100);

  let interpretation: string;
  if (newsScore >= 80) {
    interpretation = '📰 أخبار إيجابية جداً - عناوين صعودية';
  } else if (newsScore >= 60) {
    interpretation = '📰 أخبار إيجابية - عناوين محفزة';
  } else if (newsScore >= 40) {
    interpretation = '📰 أخبار محايدة - عناوين متوازنة';
  } else if (newsScore >= 20) {
    interpretation = '📰 أخبار سلبية - عناوين هبوطية';
  } else {
    interpretation = '📰 أخبار سلبية جداً - عناوين مقلقة';
  }

  return {
    headlines: analyzedHeadlines,
    averageSentiment,
    sources,
    recentNewsCount: headlines.length,
    newsScore,
    interpretation,
  };
}

/**
 * تحليل اتجاهات البحث (Google Trends)
 */
export function analyzeGoogleTrends(
  searchTerm: string,
  trendData: { date: Date; volume: number }[] = [],
  relatedSearches: string[] = []
): GoogleTrendsData {
  // تحديد ما إذا كان الاتجاه صاعداً
  let trendingUp = false;
  let trendIntensity = 50;
  let peakDate: Date | undefined;

  if (trendData.length > 0) {
    // حساب معدل التغيير
    const recentVolume = trendData.slice(-5).reduce((sum, d) => sum + d.volume, 0) / 5;
    const olderVolume = trendData.slice(0, 5).reduce((sum, d) => sum + d.volume, 0) / 5;
    
    trendingUp = recentVolume > olderVolume;
    trendIntensity = Math.min(100, (recentVolume / Math.max(olderVolume, 1)) * 50);
    
    // العثور على ذروة الاتجاه
    const maxIndex = trendData.reduce((maxIdx, d, idx) => 
      d.volume > trendData[maxIdx].volume ? idx : maxIdx, 0);
    peakDate = trendData[maxIndex].date;
  }

  // حساب الدرجة
  let trendsScore = 50;
  if (trendingUp) {
    trendsScore = Math.min(100, 50 + trendIntensity);
  } else {
    trendsScore = Math.max(0, 50 - trendIntensity);
  }

  let interpretation: string;
  if (trendingUp && trendIntensity > 30) {
    interpretation = '📈 اتجاه صاعد قوي - زيادة مفاجئة في البحث';
  } else if (trendingUp) {
    interpretation = '📈 اتجاه صاعد - زيادة تدريجية في البحث';
  } else if (trendIntensity > 30) {
    interpretation = '📉 اتجاه هابط قوي - انخفاض في الاهتمام';
  } else {
    interpretation = '📊 اتجاه مستقر - اهتمام عادي';
  }

  return {
    searchTerm,
    trendingUp,
    trendIntensity,
    relatedSearches,
    peakDate,
    trendsScore,
    interpretation,
  };
}

/**
 * دالة شاملة لحساب جميع مؤشرات المشاعر والبيانات البديلة
 */
export function calculateAllSentimentAndAlternativeData(
  tweets: string[] = [],
  headlines: string[] = [],
  newsSources: string[] = [],
  searchTerm: string = '',
  trendData: { date: Date; volume: number }[] = [],
  relatedSearches: string[] = [],
  engagementMetrics: number[] = []
): SentimentAndAlternativeData {
  const xSentiment = analyzeXSentiment(tweets, engagementMetrics);
  const newsSentiment = analyzeNewsSentiment(headlines, newsSources);
  const googleTrends = analyzeGoogleTrends(searchTerm, trendData, relatedSearches);

  // حساب الدرجة المركبة
  // الأوزان:
  // X Sentiment: 35%
  // News Sentiment: 35%
  // Google Trends: 30%
  const combinedScore = Math.round(
    xSentiment.score * 0.35 + 
    newsSentiment.newsScore * 0.35 + 
    googleTrends.trendsScore * 0.30
  );

  // تحديد الإشارة الكلية
  let overallSentimentSignal: 'strong_bullish' | 'bullish' | 'neutral' | 'bearish' | 'strong_bearish';
  if (combinedScore >= 80) {
    overallSentimentSignal = 'strong_bullish';
  } else if (combinedScore >= 60) {
    overallSentimentSignal = 'bullish';
  } else if (combinedScore >= 40) {
    overallSentimentSignal = 'neutral';
  } else if (combinedScore >= 20) {
    overallSentimentSignal = 'bearish';
  } else {
    overallSentimentSignal = 'strong_bearish';
  }

  return {
    xSentiment,
    newsSentiment,
    googleTrends,
    combinedScore,
    overallSentimentSignal,
  };
}

/**
 * دالة مساعدة لإنشاء بيانات اتجاهات البحث
 */
export function createTrendData(
  date: Date,
  volume: number
): { date: Date; volume: number } {
  return { date, volume };
}

/**
 * أمثلة على التغريدات المالية
 */
export const EXAMPLE_FINANCIAL_TWEETS = [
  'MSFT is absolutely crushing it! Strong earnings beat and guidance raised. $MSFT 🚀',
  'Apple announced a groundbreaking new product. This is a game changer. $AAPL',
  'Tesla stock is down 5% after disappointing delivery numbers. Bearish signal.',
  'Google faces antitrust lawsuit. Negative news for $GOOGL shareholders.',
  'Amazon Q1 results exceeded expectations. Cloud business booming. $AMZN',
];

/**
 * أمثلة على العناوين الإخبارية
 */
export const EXAMPLE_NEWS_HEADLINES = [
  'Microsoft Reports Record Quarterly Revenue, Beats Expectations',
  'Apple Faces Regulatory Challenges in Europe',
  'Tesla Cuts Prices Again, Concerns About Margins',
  'Amazon Web Services Expands Data Center Capacity',
  'Google Antitrust Case Could Change Tech Industry',
];
