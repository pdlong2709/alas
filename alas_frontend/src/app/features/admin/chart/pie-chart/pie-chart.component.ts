import { CommonModule, isPlatformBrowser } from '@angular/common';
import {
  Component,
  inject,
  Input,
  OnChanges,
  PLATFORM_ID,
  SimpleChanges,
} from '@angular/core';
import {
  ApexChart,
  ApexDataLabels,
  ApexLegend,
  ApexNoData,
  ApexNonAxisChartSeries,
  ApexPlotOptions,
  ApexResponsive,
  ApexStroke,
  ApexTooltip,
  NgApexchartsModule,
} from 'ng-apexcharts';

export interface PieChartDataItem {
  label: string;
  value: number;
  color?: string;
}

export type PieChartOptions = {
  series: ApexNonAxisChartSeries;
  chart: ApexChart;
  labels: string[];
  colors: string[];
  responsive: ApexResponsive[];
  legend: ApexLegend;
  dataLabels: ApexDataLabels;
  tooltip: ApexTooltip;
  plotOptions: ApexPlotOptions;
  stroke: ApexStroke;
  noData: ApexNoData;
};

@Component({
  selector: 'app-pie-chart',
  standalone: true,
  imports: [CommonModule, NgApexchartsModule],
  templateUrl: './pie-chart.component.html',
  styleUrl: './pie-chart.component.scss',
})
export class PieChartComponent implements OnChanges {
  @Input() data: PieChartDataItem[] | null = null;
  @Input() series: number[] = [];
  @Input() labels: string[] = [];

  @Input() title = '';
  @Input() height = 320;
  @Input() donut = true;
  @Input() donutSize = '65%';
  @Input() animate = true;
  @Input() animationSpeed = 700;
  @Input() showLegend = true;
  @Input() showDataLabels = true;
  @Input() showDonutTotal = true;
  @Input() totalLabel = 'Tổng';
  @Input() valueSuffix = '';
  @Input() noDataText = 'Không có dữ liệu';
  @Input() colors: string[] = [];
  @Input() customOptions: Partial<PieChartOptions> = {};

  readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  chartOptions: PieChartOptions = this.createDefaultOptions();
  hasData = false;

  private readonly defaultColors = [
    '#1d4ed8',
    '#059669',
    '#f59e0b',
    '#ef4444',
    '#0ea5e9',
    '#7c3aed',
    '#9333ea',
    '#14b8a6',
  ];

  ngOnChanges(_: SimpleChanges): void {
    this.buildChartOptions();
  }

  private createDefaultOptions(): PieChartOptions {
    return {
      series: [],
      chart: {
        type: this.donut ? 'donut' : 'pie',
        height: this.height,
        toolbar: { show: false },
        animations: {
          enabled: this.animate,
          easing: 'easeinout',
          speed: this.animationSpeed,
          animateGradually: {
            enabled: true,
            delay: 110,
          },
          dynamicAnimation: {
            enabled: true,
            speed: Math.max(350, this.animationSpeed - 120),
          },
        },
      },
      labels: [],
      colors: this.defaultColors,
      responsive: [],
      legend: {
        show: this.showLegend,
        position: 'bottom',
        fontSize: '13px',
      },
      dataLabels: {
        enabled: this.showDataLabels,
      },
      tooltip: {},
      plotOptions: {
        pie: {
          donut: {
            size: this.donutSize,
            labels: {
              show: this.donut,
              total: {
                show: this.donut && this.showDonutTotal,
                label: this.totalLabel,
                formatter: () => `0${this.valueSuffix}`,
              },
            },
          },
        },
      },
      stroke: {
        width: 2,
        colors: ['#ffffff'],
      },
      noData: {
        text: this.noDataText,
      },
    };
  }

  private buildChartOptions(): void {
    const normalizedData = this.normalizeData();
    const series = normalizedData.map((item) => item.value);
    const labels = normalizedData.map((item) => item.label);

    const itemColors = normalizedData.map((item) => item.color).filter(Boolean) as string[];
    const resolvedColors = this.colors.length
      ? this.colors
      : itemColors.length === normalizedData.length
        ? itemColors
        : this.defaultColors;

    const total = series.reduce((sum, value) => sum + value, 0);
    this.hasData = series.length > 0 && total > 0;

    const baseOptions: PieChartOptions = {
      series,
      chart: {
        type: this.donut ? 'donut' : 'pie',
        height: this.height,
        toolbar: { show: false },
        animations: {
          enabled: this.animate,
          easing: 'easeinout',
          speed: this.animationSpeed,
          animateGradually: {
            enabled: true,
            delay: 110,
          },
          dynamicAnimation: {
            enabled: true,
            speed: Math.max(350, this.animationSpeed - 120),
          },
        },
      },
      labels,
      colors: resolvedColors,
      legend: {
        show: this.showLegend,
        position: 'bottom',
        fontSize: '13px',
      },
      dataLabels: {
        enabled: this.showDataLabels,
      },
      tooltip: {
        y: {
          formatter: (value: number) => `${value}${this.valueSuffix}`,
        },
      },
      stroke: {
        width: 2,
        colors: ['#ffffff'],
      },
      plotOptions: {
        pie: {
          donut: {
            size: this.donutSize,
            labels: {
              show: this.donut,
              total: {
                show: this.donut && this.showDonutTotal,
                label: this.totalLabel,
                formatter: () => `${total}${this.valueSuffix}`,
              },
            },
          },
        },
      },
      noData: {
        text: this.noDataText,
      },
      responsive: [
        {
          breakpoint: 768,
          options: {
            chart: {
              height: Math.max(240, this.height - 40),
            },
            legend: {
              position: 'bottom',
            },
          },
        },
      ],
    };

    this.chartOptions = this.mergeOptions(baseOptions, this.customOptions);
  }

  private normalizeData(): PieChartDataItem[] {
    if (this.data?.length) {
      return this.data
        .filter((item) => Number.isFinite(item.value) && item.value >= 0)
        .map((item) => ({
          label: item.label,
          value: item.value,
          color: item.color,
        }));
    }

    return this.series
      .map((value, index) => ({
        label: this.labels[index] ?? `Nhóm ${index + 1}`,
        value,
      }))
      .filter((item) => Number.isFinite(item.value) && item.value >= 0);
  }

  private mergeOptions(
    baseOptions: PieChartOptions,
    customOptions: Partial<PieChartOptions>,
  ): PieChartOptions {
    return {
      ...baseOptions,
      ...customOptions,
      chart: {
        ...baseOptions.chart,
        ...customOptions.chart,
      },
      legend: {
        ...baseOptions.legend,
        ...customOptions.legend,
      },
      dataLabels: {
        ...baseOptions.dataLabels,
        ...customOptions.dataLabels,
      },
      tooltip: {
        ...baseOptions.tooltip,
        ...customOptions.tooltip,
      },
      stroke: {
        ...baseOptions.stroke,
        ...customOptions.stroke,
      },
      noData: {
        ...baseOptions.noData,
        ...customOptions.noData,
      },
      plotOptions: {
        ...baseOptions.plotOptions,
        ...customOptions.plotOptions,
        pie: {
          ...baseOptions.plotOptions?.pie,
          ...customOptions.plotOptions?.pie,
          donut: {
            ...baseOptions.plotOptions?.pie?.donut,
            ...customOptions.plotOptions?.pie?.donut,
            labels: {
              ...baseOptions.plotOptions?.pie?.donut?.labels,
              ...customOptions.plotOptions?.pie?.donut?.labels,
              total: {
                ...baseOptions.plotOptions?.pie?.donut?.labels?.total,
                ...customOptions.plotOptions?.pie?.donut?.labels?.total,
              },
            },
          },
        },
      },
      responsive: customOptions.responsive ?? baseOptions.responsive,
    };
  }
}
