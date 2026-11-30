export type AnalyticsPeriod = 7 | 14 | 30 | 90;

// Загальна статистика

export interface AnalyticsSummary {

  total_visitors: number;
  total_sessions: number;
  total_page_views: number;
  total_product_views: number;
  total_button_clicks: number;

  online_visitors: number;

  avg_session_duration: number;
  avg_page_duration: number;
  avg_product_duration: number;
}


// Активні відвідувачі

export interface AnalyticsOnline {

  online_visitors: number;
}


// Динаміка відвідуваності

export interface AnalyticsTraffic {

  date: string;

  visitors: number;
  sessions: number;
  page_views: number;
  product_views: number;
  button_clicks: number;
}


// Статистика сторінок

export interface AnalyticsPage {

  page_url: string;

  page_views: number;
  unique_visitors: number;
  unique_sessions: number;

  avg_duration: number;
  total_duration: string | number;

  button_clicks: number;
}


// Статистика товарів

export interface AnalyticsProduct {

  product_id: number;
  product_name: string;
  product_image: string | null;
  product_price: number | null;

  product_views: number;
  unique_visitors: number;
  unique_sessions: number;

  avg_duration: number;
  total_duration: string | number;
}


// Пристрої, браузери та операційні системи

export interface AnalyticsTechnical {

  category: string;

  sessions: number;
  unique_visitors: number;

  avg_session_duration: number;
  percentage: number;
}


// Статистика натискань кнопок

export interface AnalyticsClick {

  button_id: string;
  page_url: string;

  total_clicks: number;
  unique_visitors: number;
  unique_sessions: number;

  percentage: number;
}


// Глибина прокручування

export interface AnalyticsScroll {

  page_url: string;

  depth_percent: number;

  total_reaches: number;
  unique_visitors: number;
  unique_sessions: number;

  page_visitors: number;
  reach_percentage: number;
}
