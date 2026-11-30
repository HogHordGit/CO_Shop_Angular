import {
  Component,
  OnInit,
  DestroyRef,
  Inject,
  PLATFORM_ID
} from '@angular/core';

import {
  CommonModule,
  isPlatformBrowser
} from '@angular/common';

import {
  takeUntilDestroyed
} from '@angular/core/rxjs-interop';

import { BaseChartDirective } from 'ng2-charts';

import {
  ChartConfiguration,
  ChartData
} from 'chart.js';

import {
  AdminAnalyticsService
} from '../../shared/services/admin-analytics.service';

import {
  AnalyticsSummary,
  AnalyticsPeriod,
  AnalyticsTechnical,
  AnalyticsProduct,
  AnalyticsPage,
  AnalyticsClick,
  AnalyticsScroll
} from '../../shared/types/admin-analytics.interface';

import {
  forkJoin,
  timer,
  EMPTY,
  exhaustMap,
  catchError,
  filter
} from 'rxjs';

@Component({
  selector: 'app-admin-analytics',
  standalone: true,

  imports: [
    CommonModule,
    BaseChartDirective
  ],

  templateUrl: './admin-analytics.component.html',
  styleUrl: './admin-analytics.component.scss'
})
export class AdminAnalyticsComponent implements OnInit {

  // General analytics

  summary: AnalyticsSummary | null = null;

  // Online visitors monitoring

  onlineVisitors: number | null = null;

  onlineLastUpdated: Date | null = null;

  onlineErrorMessage: string = '';

  private readonly onlineRefreshInterval = 30_000;

  selectedPeriod: AnalyticsPeriod = 7;

  isLoading: boolean = false;

  errorMessage: string = '';

  private readonly technicalChartColors: string[] = [
    '#2563eb',
    '#16a34a',
    '#ea580c',
    '#9333ea',
    '#dc2626',
    '#0891b2',
    '#ca8a04',
    '#64748b',
    '#db2777',
    '#4f46e5'
  ];

  // Behavioral analytics

  isBehaviorLoading: boolean = false;

  behaviorErrorMessage: string = '';

  clicks: AnalyticsClick[] = [];

  scrollData: AnalyticsScroll[] = [];

  scrollPages: string[] = [];

  selectedScrollPage: string = '';

  filteredScrollData: AnalyticsScroll[] = [];

  clicksChartData: ChartData<'bar'> = {
    labels: [],
    datasets: []
  };

  scrollChartData: ChartData<'bar'> = {
    labels: [],
    datasets: []
  };

  // Product and page analytics

  isContentLoading: boolean = false;

  contentErrorMessage: string = '';

  products: AnalyticsProduct[] = [];

  pages: AnalyticsPage[] = [];

  popularProductsChartData: ChartData<'bar'> = {
    labels: [],
    datasets: []
  };

  popularPagesChartData: ChartData<'bar'> = {
    labels: [],
    datasets: []
  };

  // Traffic analytics

  isTrafficLoading: boolean = false;

  trafficErrorMessage: string = '';

  trafficChartData: ChartData<'line'> = {
    labels: [],
    datasets: []
  };

// Technical analytics

  isTechnicalLoading: boolean = false;

  technicalErrorMessage: string = '';

  devicesChartData: ChartData<'doughnut'> = {
    labels: [],
    datasets: []
  };

  browsersChartData: ChartData<'doughnut'> = {
    labels: [],
    datasets: []
  };

  osChartData: ChartData<'doughnut'> = {
    labels: [],
    datasets: []
  };

  get isAnalyticsLoading(): boolean {

    return (
      this.isLoading ||
      this.isTrafficLoading ||
      this.isTechnicalLoading ||
      this.isContentLoading ||
      this.isBehaviorLoading
    );
  }

  // Traffic chart configuration

  trafficChartOptions: ChartConfiguration<'line'>['options'] = {

    responsive: true,

    maintainAspectRatio: false,

    interaction: {
      mode: 'index',
      intersect: false
    },

    plugins: {

      legend: {

        display: true,

        position: 'top',

        labels: {
          usePointStyle: true,
          padding: 20
        }
      },

      tooltip: {
        enabled: true
      }
    },

    scales: {

      x: {

        grid: {
          display: false
        },

        title: {
          display: true,
          text: 'Date'
        }
      },

      y: {

        beginAtZero: true,

        ticks: {
          precision: 0
        },

        title: {
          display: true,
          text: 'Count'
        }
      }
    }
  };

  technicalChartOptions:
    ChartConfiguration<'doughnut'>['options'] = {

    responsive: true,

    maintainAspectRatio: false,

    cutout: '65%',

    plugins: {

      legend: {

        display: true,

        position: 'bottom',

        labels: {

          usePointStyle: true,

          padding: 15,

          font: {
            size: 12
          }
        }
      },

      tooltip: {

        enabled: true,

        callbacks: {

          label: (context) => {

            const value = Number(context.raw);

            const total = context.dataset.data.reduce(
              (sum, item) => sum + Number(item),
              0
            );

            const percentage = total > 0
              ? ((value / total) * 100).toFixed(1)
              : '0.0';

            return `${context.label}: ${value} sessions (${percentage}%)`;
          }
        }
      }
    }
  };

  contentChartOptions: ChartConfiguration<'bar'>['options'] = {

    responsive: true,

    maintainAspectRatio: false,

    indexAxis: 'y',

    plugins: {

      legend: {
        display: false
      },

      tooltip: {
        enabled: true
      }
    },

    scales: {

      x: {

        beginAtZero: true,

        ticks: {
          precision: 0
        },

        title: {
          display: true,
          text: 'Views'
        }
      },

      y: {

        grid: {
          display: false
        }
      }
    }
  };

  clicksChartOptions: ChartConfiguration<'bar'>['options'] = {

    responsive: true,

    maintainAspectRatio: false,

    indexAxis: 'y',

    plugins: {
      legend: {
        display: false
      }
    },

    scales: {
      x: {
        beginAtZero: true,

        ticks: {
          precision: 0
        },

        title: {
          display: true,
          text: 'Clicks'
        }
      },

      y: {
        grid: {
          display: false
        }
      }
    }
  };


  scrollChartOptions: ChartConfiguration<'bar'>['options'] = {

    responsive: true,

    maintainAspectRatio: false,

    plugins: {

      legend: {
        display: false
      },

      tooltip: {
        callbacks: {
          label: (context) =>
            `Visitors reached: ${context.parsed.y}%`
        }
      }
    },

    scales: {

      x: {
        grid: {
          display: false
        }
      },

      y: {

        beginAtZero: true,

        max: 100,

        ticks: {

          stepSize: 25,

          callback: (value) => `${value}%`
        },

        title: {
          display: true,
          text: 'Visitors reached'
        }
      }
    }
  };

  constructor(

    private adminAnalyticsService: AdminAnalyticsService,

    private destroyRef: DestroyRef,

    @Inject(PLATFORM_ID)
    private platformId: Object

  ) {}


  // Component initialization

  ngOnInit(): void {

    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    this.loadAnalytics();

    this.startOnlineMonitoring();
  }

  onScrollPageChange(event: Event): void {

    const select = event.target as HTMLSelectElement;

    this.selectedScrollPage = select.value;

    this.updateScrollChart();
  }

  formatButtonName(buttonId: string): string {

    const names: Record<string, string> = {

      view_all_new: 'View All New',

      view_less_new: 'View Less New',

      view_all_top: 'View All Top',

      view_less_top: 'View Less Top',

      login: 'Login',

      registration: 'Registration'
    };

    return names[buttonId] ?? buttonId;
  }

  // Load all analytics

  loadAnalytics(): void {

    if (this.isAnalyticsLoading) {
      return;
    }

    this.loadSummary();

    this.loadTraffic();

    this.loadTechnicalAnalytics();

    this.loadContentAnalytics();

    this.loadBehaviorAnalytics();
  }


  private startOnlineMonitoring(): void {

    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    timer(0, this.onlineRefreshInterval)

      .pipe(

        filter(() =>
          document.visibilityState === 'visible'
        ),

        exhaustMap(() =>

          this.adminAnalyticsService
            .getOnline()

            .pipe(

              catchError((error) => {

                console.error(
                  'Online visitors loading error:',
                  error
                );

                if (error.status === 401) {

                  this.onlineErrorMessage =
                    'Session expired. Please log in again.';

                } else if (error.status === 403) {

                  this.onlineErrorMessage =
                    'Administrator access required.';

                } else {

                  this.onlineErrorMessage =
                    'Unable to update online visitors.';
                }

                return EMPTY;
              })
            )
        ),

        takeUntilDestroyed(this.destroyRef)
      )

      .subscribe((data) => {

        this.onlineVisitors =
          Number(data.online_visitors);

        this.onlineLastUpdated = new Date();

        this.onlineErrorMessage = '';
      });
  }


  onPeriodChange(event: Event): void {

    const select = event.target as HTMLSelectElement;

    const period = Number(select.value);

    if (
      period !== 7 &&
      period !== 14 &&
      period !== 30 &&
      period !== 90
    ) {
      return;
    }

    if (
      this.isAnalyticsLoading ||
      this.selectedPeriod === period
    ) {
      return;
    }

    this.selectedPeriod = period;

    this.loadAnalytics();
  }

  // Load general statistics

  loadSummary(): void {

    if (this.isLoading) {
      return;
    }

    this.isLoading = true;

    this.errorMessage = '';

    this.adminAnalyticsService
      .getSummary(this.selectedPeriod)
      .pipe(
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({

        next: (data) => {

          this.summary = data;

          this.isLoading = false;

          console.log(
            'Analytics summary:',
            data
          );
        },

        error: (error) => {

          console.error(
            'Analytics loading error:',
            error
          );

          this.summary = null;

          if (error.status === 401) {

            this.errorMessage =
              'Your session has expired. Please log in again.';

          } else if (error.status === 403) {

            this.errorMessage =
              'Administrator access is required.';

          } else {

            this.errorMessage =
              'Failed to load analytics data.';
          }

          this.isLoading = false;
        }
      });
  }


  // Load website traffic

  loadTraffic(): void {

    if (this.isTrafficLoading) {
      return;
    }

    this.isTrafficLoading = true;

    this.trafficErrorMessage = '';

    this.adminAnalyticsService
      .getTraffic(this.selectedPeriod)
      .pipe(
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({

        next: (data) => {

          this.trafficChartData = {

            labels: data.map(
              item => item.date
            ),

            datasets: [

              {
                label: 'Visitors',

                data: data.map(
                  item => item.visitors
                ),

                borderColor: '#2563eb',
                backgroundColor: '#2563eb',

                tension: 0.3,
                borderWidth: 2,
                pointRadius: 3,
                fill: false
              },

              {
                label: 'Sessions',

                data: data.map(
                  item => item.sessions
                ),

                borderColor: '#16a34a',
                backgroundColor: '#16a34a',

                tension: 0.3,
                borderWidth: 2,
                pointRadius: 3,
                fill: false
              },

              {
                label: 'Page Views',

                data: data.map(
                  item => item.page_views
                ),

                borderColor: '#9333ea',
                backgroundColor: '#9333ea',

                tension: 0.3,
                borderWidth: 2,
                pointRadius: 3,
                fill: false
              },

              {
                label: 'Product Views',

                data: data.map(
                  item => item.product_views
                ),

                borderColor: '#ea580c',
                backgroundColor: '#ea580c',

                tension: 0.3,
                borderWidth: 2,
                pointRadius: 3,
                fill: false
              },

              {
                label: 'Button Clicks',

                data: data.map(
                  item => item.button_clicks
                ),

                borderColor: '#64748b',
                backgroundColor: '#64748b',

                tension: 0.3,
                borderWidth: 2,
                pointRadius: 3,
                fill: false,

                hidden: true
              }
            ]
          };

          this.isTrafficLoading = false;

          console.log(
            'Analytics traffic:',
            data
          );
        },

        error: (error) => {

          console.error(
            'Traffic loading error:',
            error
          );

          this.trafficChartData = {
            labels: [],
            datasets: []
          };

          if (error.status === 401) {

            this.trafficErrorMessage =
              'Your session has expired. Please log in again.';

          } else if (error.status === 403) {

            this.trafficErrorMessage =
              'Administrator access is required.';

          } else {

            this.trafficErrorMessage =
              'Failed to load traffic data.';
          }

          this.isTrafficLoading = false;
        }
      });
  }

  private createTechnicalChart(
    data: AnalyticsTechnical[]
  ): ChartData<'doughnut'> {

    return {

      labels: data.map(
        item => item.category
      ),

      datasets: [

        {
          data: data.map(
            item => Number(item.sessions)
          ),

          backgroundColor: data.map(
            (_, index) =>

              this.technicalChartColors[
              index % this.technicalChartColors.length
                ]
          ),

          borderColor: '#ffffff',

          borderWidth: 2,

          hoverOffset: 6
        }
      ]
    };
  }

  loadTechnicalAnalytics(): void {

    if (this.isTechnicalLoading) {
      return;
    }

    this.isTechnicalLoading = true;

    this.technicalErrorMessage = '';

    forkJoin({

      devices: this.adminAnalyticsService
        .getDevices(this.selectedPeriod),

      browsers: this.adminAnalyticsService
        .getBrowsers(this.selectedPeriod),

      operatingSystems: this.adminAnalyticsService
        .getOperatingSystems(this.selectedPeriod)

    })
      .pipe(
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({

        next: (data) => {

          this.devicesChartData =
            this.createTechnicalChart(data.devices);

          this.browsersChartData =
            this.createTechnicalChart(data.browsers);

          this.osChartData =
            this.createTechnicalChart(data.operatingSystems);

          this.isTechnicalLoading = false;

          console.log(
            'Technical analytics:',
            data
          );
        },

        error: (error) => {

          console.error(
            'Technical analytics loading error:',
            error
          );

          this.devicesChartData = {
            labels: [],
            datasets: []
          };

          this.browsersChartData = {
            labels: [],
            datasets: []
          };

          this.osChartData = {
            labels: [],
            datasets: []
          };

          if (error.status === 401) {

            this.technicalErrorMessage =
              'Your session has expired. Please log in again.';

          } else if (error.status === 403) {

            this.technicalErrorMessage =
              'Administrator access is required.';

          } else {

            this.technicalErrorMessage =
              'Failed to load technical analytics.';
          }

          this.isTechnicalLoading = false;
        }
      });
  }


  loadContentAnalytics(): void {

    if (this.isContentLoading) {
      return;
    }

    this.isContentLoading = true;

    this.contentErrorMessage = '';

    forkJoin({

      products: this.adminAnalyticsService
        .getProducts(this.selectedPeriod),

      pages: this.adminAnalyticsService
        .getPages(this.selectedPeriod)

    })
      .pipe(
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({

        next: (data) => {

          // Sort products by views

          this.products = [...data.products].sort(
            (a, b) =>
              Number(b.product_views) -
              Number(a.product_views)
          );


          // Sort pages by views

          this.pages = [...data.pages].sort(
            (a, b) =>
              Number(b.page_views) -
              Number(a.page_views)
          );


          // Select five most popular products

          const topProducts = this.products
            .filter(item => Number(item.product_views) > 0)
            .slice(0, 5);


          // Select five most popular pages

          const topPages = this.pages
            .filter(item => Number(item.page_views) > 0)
            .slice(0, 5);


          // Popular products chart

          this.popularProductsChartData = {

            labels: topProducts.map(
              item => item.product_name
            ),

            datasets: [

              {
                label: 'Product Views',

                data: topProducts.map(
                  item => Number(item.product_views)
                ),

                backgroundColor: '#2563eb',

                borderRadius: 5,

                maxBarThickness: 32
              }
            ]
          };


          // Popular pages chart

          this.popularPagesChartData = {

            labels: topPages.map(
              item => item.page_url
            ),

            datasets: [

              {
                label: 'Page Views',

                data: topPages.map(
                  item => Number(item.page_views)
                ),

                backgroundColor: '#16a34a',

                borderRadius: 5,

                maxBarThickness: 32
              }
            ]
          };

          this.isContentLoading = false;

          console.log(
            'Content analytics:',
            data
          );
        },

        error: (error) => {

          console.error(
            'Content analytics loading error:',
            error
          );

          this.products = [];

          this.pages = [];

          this.popularProductsChartData = {
            labels: [],
            datasets: []
          };

          this.popularPagesChartData = {
            labels: [],
            datasets: []
          };

          if (error.status === 401) {

            this.contentErrorMessage =
              'Your session has expired. Please log in again.';

          } else if (error.status === 403) {

            this.contentErrorMessage =
              'Administrator access is required.';

          } else {

            this.contentErrorMessage =
              'Failed to load content analytics.';
          }

          this.isContentLoading = false;
        }
      });
  }

  updateScrollChart(): void {

    this.filteredScrollData = this.scrollData

      .filter(
        item =>
          item.page_url === this.selectedScrollPage
      )

      .sort(
        (a, b) =>
          Number(a.depth_percent) -
          Number(b.depth_percent)
      );


    this.scrollChartData = {

      labels: this.filteredScrollData.map(
        item => `${item.depth_percent}%`
      ),

      datasets: [

        {
          label: 'Visitors reached (%)',

          data: this.filteredScrollData.map(
            item => Number(item.reach_percentage)
          ),

          backgroundColor: [
            '#2563eb',
            '#0891b2',
            '#16a34a',
            '#9333ea'
          ],

          borderRadius: 5,

          maxBarThickness: 60
        }
      ]
    };
  }

  loadBehaviorAnalytics(): void {

    if (this.isBehaviorLoading) {
      return;
    }

    this.isBehaviorLoading = true;

    this.behaviorErrorMessage = '';

    forkJoin({

      clicks: this.adminAnalyticsService
        .getClicks(this.selectedPeriod),

      scroll: this.adminAnalyticsService
        .getScroll(this.selectedPeriod)

    })
      .pipe(
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({

        next: (data) => {

          // Button click statistics

          this.clicks = [...data.clicks].sort(
            (a, b) =>
              Number(b.total_clicks) -
              Number(a.total_clicks)
          );


          // Aggregate clicks by button ID

          const groupedClicks = new Map<string, number>();

          for (const item of this.clicks) {

            const previous =
              groupedClicks.get(item.button_id) ?? 0;

            groupedClicks.set(
              item.button_id,
              previous + Number(item.total_clicks)
            );
          }

          const sortedClicks = [...groupedClicks.entries()]
            .sort((a, b) => b[1] - a[1]);


          // Button clicks chart

          this.clicksChartData = {

            labels: sortedClicks.map(
              item => this.formatButtonName(item[0])
            ),

            datasets: [

              {
                label: 'Button Clicks',

                data: sortedClicks.map(
                  item => item[1]
                ),

                backgroundColor: '#2563eb',

                borderRadius: 5,

                maxBarThickness: 32
              }
            ]
          };


          // Scroll depth statistics

          this.scrollData = data.scroll;

          this.scrollPages = [

            ...new Set(
              this.scrollData.map(
                item => item.page_url
              )
            )

          ].sort();


          // Select default page

          if (!this.scrollPages.includes(
            this.selectedScrollPage
          )) {

            this.selectedScrollPage =
              this.scrollPages.includes('/home/main-site')

                ? '/home/main-site'

                : this.scrollPages[0] ?? '';
          }


          this.updateScrollChart();

          this.isBehaviorLoading = false;

          console.log(
            'Behavior analytics:',
            data
          );
        },

        error: (error) => {

          console.error(
            'Behavior analytics loading error:',
            error
          );

          this.clicks = [];

          this.scrollData = [];

          this.scrollPages = [];

          this.filteredScrollData = [];

          this.selectedScrollPage = '';

          this.clicksChartData = {
            labels: [],
            datasets: []
          };

          this.scrollChartData = {
            labels: [],
            datasets: []
          };

          if (error.status === 401) {

            this.behaviorErrorMessage =
              'Your session has expired. Please log in again.';

          } else if (error.status === 403) {

            this.behaviorErrorMessage =
              'Administrator access is required.';

          } else {

            this.behaviorErrorMessage =
              'Failed to load behavior analytics.';
          }

          this.isBehaviorLoading = false;
        }
      });
  }


  // Convert seconds into readable duration

  formatDuration(seconds: number): string {

    const totalSeconds = Math.max(
      0,
      Math.floor(seconds)
    );

    const hours = Math.floor(
      totalSeconds / 3600
    );

    const minutes = Math.floor(
      (totalSeconds % 3600) / 60
    );

    const remainingSeconds =
      totalSeconds % 60;

    if (hours > 0) {

      return `${hours}h ${minutes}m ${remainingSeconds}s`;
    }

    if (minutes > 0) {

      return `${minutes}m ${remainingSeconds}s`;
    }

    return `${remainingSeconds}s`;
  }
}
