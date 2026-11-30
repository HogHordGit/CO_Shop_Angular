import { Injectable } from '@angular/core';

import {
  HttpClient,
  HttpHeaders,
  HttpParams
} from '@angular/common/http';

import { Observable } from 'rxjs';

import { adminAnalyticsURL } from '../DbLinks/UrlLinks';

import {
  AnalyticsPeriod,
  AnalyticsSummary,
  AnalyticsOnline,
  AnalyticsTraffic,
  AnalyticsPage,
  AnalyticsProduct,
  AnalyticsTechnical,
  AnalyticsClick,
  AnalyticsScroll
} from '../types/admin-analytics.interface';


@Injectable({
  providedIn: 'root'
})
export class AdminAnalyticsService {

  private readonly baseURL = adminAnalyticsURL;

  constructor(
    private http: HttpClient
  ) {}


  // Формування заголовка авторизації

  private getHeaders(): HttpHeaders {

    const token = typeof window !== 'undefined'
      ? localStorage.getItem('token')
      : null;

    let headers = new HttpHeaders();

    if (token) {

      headers = headers.set(
        'Authorization',
        `Bearer ${token}`
      );
    }

    return headers;
  }


  // Формування GET-запиту

  private getData<T>(
    endpoint: string,
    days?: AnalyticsPeriod
  ): Observable<T> {

    let params = new HttpParams();

    if (days !== undefined) {

      params = params.set(
        'days',
        days.toString()
      );
    }

    return this.http.get<T>(
      `${this.baseURL}/${endpoint}`,
      {
        headers: this.getHeaders(),
        params: params
      }
    );
  }


  // Загальна статистика

  getSummary(
    days: AnalyticsPeriod = 7
  ): Observable<AnalyticsSummary> {

    return this.getData<AnalyticsSummary>(
      'summary',
      days
    );
  }


  // Активні відвідувачі

  getOnline(): Observable<AnalyticsOnline> {

    return this.getData<AnalyticsOnline>(
      'online'
    );
  }


  // Динаміка відвідуваності

  getTraffic(
    days: AnalyticsPeriod = 7
  ): Observable<AnalyticsTraffic[]> {

    return this.getData<AnalyticsTraffic[]>(
      'traffic',
      days
    );
  }


  // Статистика сторінок

  getPages(
    days: AnalyticsPeriod = 7
  ): Observable<AnalyticsPage[]> {

    return this.getData<AnalyticsPage[]>(
      'pages',
      days
    );
  }


  // Статистика товарів

  getProducts(
    days: AnalyticsPeriod = 7
  ): Observable<AnalyticsProduct[]> {

    return this.getData<AnalyticsProduct[]>(
      'products',
      days
    );
  }


  // Типи пристроїв

  getDevices(
    days: AnalyticsPeriod = 7
  ): Observable<AnalyticsTechnical[]> {

    return this.getData<AnalyticsTechnical[]>(
      'devices',
      days
    );
  }


  // Браузери

  getBrowsers(
    days: AnalyticsPeriod = 7
  ): Observable<AnalyticsTechnical[]> {

    return this.getData<AnalyticsTechnical[]>(
      'browsers',
      days
    );
  }


  // Операційні системи

  getOperatingSystems(
    days: AnalyticsPeriod = 7
  ): Observable<AnalyticsTechnical[]> {

    return this.getData<AnalyticsTechnical[]>(
      'os',
      days
    );
  }


  // Натискання кнопок

  getClicks(
    days: AnalyticsPeriod = 7
  ): Observable<AnalyticsClick[]> {

    return this.getData<AnalyticsClick[]>(
      'clicks',
      days
    );
  }


  // Глибина прокручування

  getScroll(
    days: AnalyticsPeriod = 7
  ): Observable<AnalyticsScroll[]> {

    return this.getData<AnalyticsScroll[]>(
      'scroll',
      days
    );
  }
}
