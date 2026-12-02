
export type AIPeriod = 7 | 14 | 30 | 90;


export interface AIRequest {
  question: string;
  days: AIPeriod;
}


export interface AIAnalyticsPeriod {
  days: number;
  start: string;
  end: string;
  timezone: string;

  local_start_date?: string;
  local_end_date?: string;
}


export interface AIUsage {
  input_tokens: number;
  output_tokens: number;
  thinking_tokens: number;
  total_tokens: number;
}


export interface AIPerformance {
  database_time_ms: number;
  ai_response_time_ms: number;
  total_time_ms: number;
  context_size_bytes: number;
}


export interface AIResponse {
  message: string;
  answer: string;
  model: string;
  period: AIAnalyticsPeriod;
  usage: AIUsage;
  performance: AIPerformance;
  generated_at: string;
}


export interface AIChatMessage {
  id: number;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;

  period?: AIPeriod;
  response?: AIResponse;
}
