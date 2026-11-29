import {
  Directive,
  HostListener,
  Input
} from '@angular/core';

import { AnalyticsService }
  from '../services/analytics.service';

@Directive({
  selector: '[appAnalyticsClick]',
  standalone: true
})
export class AnalyticsClickDirective {

  @Input('appAnalyticsClick')
  buttonId: string = '';

  @Input()
  analyticsProductId: number | null = null;

  constructor(
    private analyticsService: AnalyticsService
  ) {}

  @HostListener('click')
  onClick(): void {

    if (!this.buttonId.trim()) {
      return;
    }

    this.analyticsService.trackButtonClick(
      this.buttonId,
      this.analyticsProductId
    );
  }
}
