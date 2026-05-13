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
  ApexAxisChartSeries,
  ApexChart,
  ApexDataLabels,
  ApexGrid,
  ApexLegend,
  ApexNoData,
  ApexPlotOptions,
  ApexResponsive,
  ApexStroke,
  ApexTooltip,
  ApexXAxis,
  ApexYAxis,
  NgApexchartsModule,
} from 'ng-apexcharts';

export interface ColumnChartDataItem {
  label: string;
  value: number;
  color?: string;
}

export interface ColumnChartSeriesItem {
  name: string;
  data: number[];
  color?: string;
}

export type ColumnChartOptions = {
  series: ApexAxisChartSeries;
  chart: ApexChart;
  xaxis: ApexXAxis;
  yaxis: ApexYAxis;
  colors: string[];
  responsive: ApexResponsive[];
  legend: ApexLegend;
  dataLabels: ApexDataLabels;
  tooltip: ApexTooltip;
  plotOptions: ApexPlotOptions;
  stroke: ApexStroke;
  grid: ApexGrid;
  noData: ApexNoData;
};

@Component({
  selector: 'app-column-chart',
  standalone: true,
  imports: [CommonModule, NgApexchartsModule],
  templateUrl: './column-chart.component.html',
  styleUrl: './column-chart.component.scss',
})
export class ColumnChartComponent implements OnChanges {
  @Input() data: ColumnChartDataItem[] | null = null;
  @Input() series: ColumnChartSeriesItem[] = [];
  @Input() categories: string[] = [];

  @Input() title = '';
  @Input() height = 320;
  @Input() horizontal = false;
  @Input() distributed = false;
  @Input() borderRadius = 6;
  @Input() columnWidth = '45%';
  @Input() animate = true;
  @Input() animationSpeed = 700;
  @Input() showLegend = false;
  @Input() showDataLabels = false;
  @Input() seriesName = 'Dữ liệu';
  @Input() valueSuffix = '';
  @Input() noDataText = 'Không có dữ liệu';
  @Input() colors: string[] = [];
  @Input() customOptions: Partial<ColumnChartOptions> = {};

  readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  chartOptions: ColumnChartOptions = this.createDefaultOptions();
  hasData = false;

  private readonly defaultColors = [
    '#1d4ed8',
    '#059669',
    '#f59e0b',
    '#ef4444',
    '#0ea5e9',
    '#7c3aed',
    '#14b8a6',
    '#a855f7',
  ];

  ngOnChanges(_: SimpleChanges): void {
    this.buildChartOptions();
  }

  private createDefaultOptions(): ColumnChartOptions {
    return {
      series: [],
      chart: {
        type: 'bar',
        height: this.height,
        toolbar: { show: false },
        animations: {
          enabled: this.animate,
          easing: 'easeinout',
          speed: this.animationSpeed,
          animateGradually: {
            enabled: true,
            delay: 100,
          },
          dynamicAnimation: {
            enabled: true,
            speed: Math.max(350, this.animationSpeed - 120),
          },
        },
      },
      xaxis: {
        categories: [],
      },
      yaxis: {
        labels: {
          formatter: (value: number) => `${value}${this.valueSuffix}`,
        },
      },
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
        bar: {
          horizontal: this.horizontal,
          distributed: this.distributed,
          borderRadius: this.borderRadius,
          columnWidth: this.columnWidth,
        },
      },
      stroke: {
        show: false,
      },
      grid: {
        borderColor: '#e5e7eb',
        strokeDashArray: 3,
      },
      noData: {
        text: this.noDataText,
      },
    };
  }

  private buildChartOptions(): void {
    const normalizedData = this.normalizeData();
    const categories = this.resolveCategories(normalizedData);
    const series = this.resolveSeries(normalizedData);

    this.hasData =
      series.length > 0 &&
      series.some((item) => item.data.length > 0);

    const itemColors = normalizedData.map((item) => item.color).filter(Boolean) as string[];
    const resolvedColors = this.colors.length
      ? this.colors
      : itemColors.length === normalizedData.length && normalizedData.length > 0
        ? itemColors
        : this.defaultColors;

    const baseOptions: ColumnChartOptions = {
      series,
      chart: {
        type: 'bar',
        height: this.height,
        toolbar: { show: false },
        animations: {
          enabled: this.animate,
          easing: 'easeinout',
          speed: this.animationSpeed,
          animateGradually: {
            enabled: true,
            delay: 100,
          },
          dynamicAnimation: {
            enabled: true,
            speed: Math.max(350, this.animationSpeed - 120),
          },
        },
      },
      xaxis: {
        categories,
        labels: {
          trim: true,
          rotate: -15,
        },
      },
      yaxis: {
        labels: {
          formatter: (value: number) => `${value}${this.valueSuffix}`,
        },
      },
      colors: resolvedColors,
      legend: {
        show: this.showLegend,
        position: 'bottom',
        fontSize: '13px',
      },
      dataLabels: {
        enabled: this.showDataLabels,
        formatter: (value: number) => `${value}${this.valueSuffix}`,
      },
      tooltip: {
        y: {
          formatter: (value: number) => `${value}${this.valueSuffix}`,
        },
      },
      plotOptions: {
        bar: {
          horizontal: this.horizontal,
          distributed: this.distributed,
          borderRadius: this.borderRadius,
          columnWidth: this.columnWidth,
        },
      },
      stroke: {
        show: false,
      },
      grid: {
        borderColor: '#e5e7eb',
        strokeDashArray: 3,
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
            xaxis: {
              labels: {
                rotate: -30,
              },
            },
          },
        },
      ],
    };

    this.chartOptions = this.mergeOptions(baseOptions, this.customOptions);
  }

  private normalizeData(): ColumnChartDataItem[] {
    if (this.data?.length) {
      return this.data
        .filter((item) => Number.isFinite(item.value))
        .map((item) => ({
          label: item.label,
          value: item.value,
          color: item.color,
        }));
    }

    return [];
  }

  private resolveSeries(dataItems: ColumnChartDataItem[]): ApexAxisChartSeries {
    if (dataItems.length) {
      return [
        {
          name: this.seriesName,
          data: dataItems.map((item) => item.value),
        },
      ];
    }

    return this.series
      .filter((item) => Array.isArray(item.data))
      .map((item) => ({
        name: item.name,
        data: item.data.filter((value) => Number.isFinite(value)),
        color: item.color,
      }));
  }

  private resolveCategories(dataItems: ColumnChartDataItem[]): string[] {
    if (dataItems.length) {
      return dataItems.map((item) => item.label);
    }

    if (this.categories.length) {
      return this.categories;
    }

    const maxLength = this.series.reduce((max, item) => Math.max(max, item.data.length), 0);
    return Array.from({ length: maxLength }, (_, index) => `Nhóm ${index + 1}`);
  }

  private mergeOptions(
    baseOptions: ColumnChartOptions,
    customOptions: Partial<ColumnChartOptions>,
  ): ColumnChartOptions {
    return {
      ...baseOptions,
      ...customOptions,
      chart: {
        ...baseOptions.chart,
        ...customOptions.chart,
      },
      xaxis: {
        ...baseOptions.xaxis,
        ...customOptions.xaxis,
      },
      yaxis: {
        ...baseOptions.yaxis,
        ...customOptions.yaxis,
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
      plotOptions: {
        ...baseOptions.plotOptions,
        ...customOptions.plotOptions,
        bar: {
          ...baseOptions.plotOptions?.bar,
          ...customOptions.plotOptions?.bar,
        },
      },
      stroke: {
        ...baseOptions.stroke,
        ...customOptions.stroke,
      },
      grid: {
        ...baseOptions.grid,
        ...customOptions.grid,
      },
      noData: {
        ...baseOptions.noData,
        ...customOptions.noData,
      },
      responsive: customOptions.responsive ?? baseOptions.responsive,
    };
  }
}
