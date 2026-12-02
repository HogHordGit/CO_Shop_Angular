import {
  Component,
  DestroyRef,
  ElementRef,
  ViewChild,
  Inject,
  PLATFORM_ID
} from '@angular/core';

import {
  CommonModule,
  isPlatformBrowser
} from '@angular/common';

import { FormsModule } from '@angular/forms';

import {
  takeUntilDestroyed
} from '@angular/core/rxjs-interop';

import { MarkdownModule } from 'ngx-markdown';

import { finalize } from 'rxjs';

import {
  AIAssistantService
} from '../../shared/services/ai-assistant.service';

import {
  AIChatMessage,
  AIPeriod
} from '../../shared/types/ai.interface';


@Component({
  selector: 'app-admin-ai-assistant',
  standalone: true,

  imports: [
    CommonModule,
    FormsModule,
    MarkdownModule
  ],

  templateUrl:
    './admin-ai-assistant.component.html',

  styleUrl:
    './admin-ai-assistant.component.scss'
})
export class AdminAiAssistantComponent {

  @ViewChild('chatContainer')
  chatContainer?: ElementRef<HTMLDivElement>;


  selectedPeriod: AIPeriod = 7;

  question: string = '';

  messages: AIChatMessage[] = [];

  isLoading: boolean = false;

  errorMessage: string = '';

  readonly maxQuestionLength = 2000;

  private nextMessageId = 1;


  readonly quickQuestions = [

    {
      title: 'Analyze Traffic',

      description:
        'Website traffic and visitor activity',

      question:
        'Проаналізуй динаміку відвідуваності вебсайту за обраний період.'
    },

    {
      title: 'Popular Products',

      description:
        'Most and least viewed products',

      question:
        'Проаналізуй популярність товарів та визнач товари з найбільшою і найменшою кількістю переглядів.'
    },

    {
      title: 'User Behavior',

      description:
        'Clicks, scroll depth and engagement',

      question:
        'Проаналізуй поведінку відвідувачів, натискання кнопок, глибину прокручування та тривалість взаємодії.'
    },

    {
      title: 'Technical Analytics',

      description:
        'Devices, browsers and operating systems',

      question:
        'Проаналізуй розподіл відвідувачів за пристроями, браузерами та операційними системами.'
    },

    {
      title: 'Find Problems',

      description:
        'Potential issues and unusual metrics',

      question:
        'Визнач можливі проблеми вебсайту та незвичайні статистичні показники. Відокремлюй факти від припущень.'
    },

    {
      title: 'Recommendations',

      description:
        'Suggestions for website improvement',

      question:
        'Сформуй практичні рекомендації для адміністратора щодо покращення роботи вебсайту на основі статистики.'
    }
  ];


  constructor(

    private aiService: AIAssistantService,

    private destroyRef: DestroyRef,

    @Inject(PLATFORM_ID)
    private platformId: Object

  ) {}


  selectQuickQuestion(question: string): void {

    if (this.isLoading) {
      return;
    }

    this.question = question;
  }


  sendMessage(): void {

    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    const normalizedQuestion =
      this.question.trim();

    if (
      !normalizedQuestion ||
      this.isLoading ||
      normalizedQuestion.length >
      this.maxQuestionLength
    ) {
      return;
    }


    const requestPeriod =
      this.selectedPeriod;


    this.messages.push({

      id: this.nextMessageId++,

      role: 'user',

      content: normalizedQuestion,

      timestamp: new Date(),

      period: requestPeriod
    });


    this.question = '';

    this.errorMessage = '';

    this.isLoading = true;

    this.scrollToBottom();


    this.aiService.sendMessage({

      question: normalizedQuestion,

      days: requestPeriod

    }).pipe(

      takeUntilDestroyed(this.destroyRef),

      finalize(() => {

        this.isLoading = false;
      })

    ).subscribe({

      next: response => {

        this.messages.push({

          id: this.nextMessageId++,

          role: 'assistant',

          content: response.answer,

          timestamp: new Date(
            response.generated_at
          ),

          period: requestPeriod,

          response: response
        });

        this.scrollToBottom();
      },


      error: error => {

        this.errorMessage =
          this.getErrorMessage(error.status);

        this.question = normalizedQuestion;

        this.scrollToBottom();
      }
    });
  }


  private getErrorMessage(
    status: number
  ): string {

    switch (status) {

      case 400:
        return 'Invalid request. Please check your question.';

      case 401:
        return 'Your session has expired. Please log in again.';

      case 403:
        return 'Administrator access is required.';

      case 409:
        return 'An AI request is already being processed.';

      case 429:
        return 'AI request limit exceeded. Please try again later.';

      case 503:
        return 'AI service is temporarily unavailable. Please try again later.';

      case 504:
        return 'AI service response timeout.';

      case 0:
        return 'Unable to connect to the server.';

      default:
        return 'Failed to generate AI response.';
    }
  }


  clearChat(): void {

    if (this.isLoading) {
      return;
    }

    this.messages = [];

    this.errorMessage = '';

    this.question = '';
  }


  onQuestionKeydown(
    event: KeyboardEvent
  ): void {

    if (
      event.key === 'Enter' &&
      !event.shiftKey &&
      !event.isComposing
    ) {

      event.preventDefault();

      this.sendMessage();
    }
  }


  private scrollToBottom(): void {

    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    setTimeout(() => {

      const container =
        this.chatContainer?.nativeElement;

      if (container) {

        container.scrollTop =
          container.scrollHeight;
      }

    }, 100);
  }


  trackByMessage(
    index: number,
    message: AIChatMessage
  ): number {

    return message.id;
  }
}
