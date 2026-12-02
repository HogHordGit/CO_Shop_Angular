import { Injectable } from '@angular/core';

import {
  HttpClient,
  HttpHeaders
} from '@angular/common/http';

import { Observable } from 'rxjs';

import { aiChatURL } from '../DbLinks/UrlLinks';

import {
  AIRequest,
  AIResponse
} from '../types/ai.interface';


@Injectable({
  providedIn: 'root'
})
export class AIAssistantService {

  constructor(
    private http: HttpClient
  ) {}


  private getHeaders(): HttpHeaders {

    const token =
      typeof window !== 'undefined'
        ? localStorage.getItem('token')
        : null;

    let headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });

    if (token) {

      headers = headers.set(
        'Authorization',
        `Bearer ${token}`
      );
    }

    return headers;
  }


  sendMessage(
    request: AIRequest
  ): Observable<AIResponse> {

    return this.http.post<AIResponse>(

      aiChatURL,

      request,

      {
        headers: this.getHeaders(),
        transferCache: false
      }
    );
  }
}
