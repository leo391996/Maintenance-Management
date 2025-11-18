import { Component } from '@angular/core';
import { MaintenanceService } from '../maintenance.service';
import { CommonModule, DatePipe } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { HttpClient } from '@angular/common/http';
import { MatTableDataSource } from '@angular/material/table';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatCardModule } from '@angular/material/card'; 
import { NgApexchartsModule } from "ng-apexcharts";

import {
  ApexNonAxisChartSeries,
  ApexPlotOptions,
  ApexChart,
  ApexResponsive,
  ApexLegend
} from 'ng-apexcharts';

export type ChartOptions = {
  series: ApexNonAxisChartSeries;
  chart: ApexChart;
  labels: string[];
  responsive: ApexResponsive[];
  legend: ApexLegend;
  plotOptions: ApexPlotOptions;
};

@Component({
  selector: 'app-assetdashboard',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatCardModule,
    NgApexchartsModule
  ],
  providers: [DatePipe, MaintenanceService],
  templateUrl: './assetdashboard.component.html',
  styleUrls: ['./assetdashboard.component.css']
})
export class AssetdashboardComponent {

  public chartOptions: ChartOptions = {
    series: [],
    chart: {
      type: "donut"
    },
    labels: [],
    responsive: [{
      breakpoint: 480,
      options: {
        chart: {
          width: 300
        },
        legend: {
          position: "bottom"
        }
      }
    }],
    legend: {
      position: "right"
    },
    plotOptions: {
      pie: {
        donut: {
          size: "70%"
        }
      }
    }
  };

  data: any[] = []; // Raw equipment data
  filteredData = new MatTableDataSource<any>();

  displayedColumns: string[] = [
    'equipmentid', 'equipmentname', 'status',
    'failureCount', 'totalDowntime', 'totalUptime', 'mttr', 'mtbf'
  ];

  statusFilter = '';
  failureFrom: Date | null = null;
  failureTo: Date | null = null;

  constructor(
    private fb: FormBuilder,
    private datePipe: DatePipe,
    private equipmentService: MaintenanceService,
    private snackBar: MatSnackBar,
    private dialog: MatDialog,
    private http: HttpClient
  ) {}

  ngOnInit(): void {
    this.urlgetmethod();
  }

  urlgetmethod(): void {
    this.http.get<any>('http://localhost:4000/api/user/equipment').subscribe({
      next: (res) => {
        this.data = res;
        this.filteredData.data = this.data;
        this.applyFilters();


      },
      error: (err) => {
        console.error('Failed to retrieve equipment data:', err);
      }
    });
  }

  applyFilters() {
    this.filteredData.data = this.data.filter(eq => {
      const statusMatch = !this.statusFilter || eq.status === this.statusFilter;

      const dateMatch = !this.failureFrom && !this.failureTo
        ? true
        : (eq.failureEvents || []).some((event: { start: string | number | Date }) => {
            const start = new Date(event.start);
            return (!this.failureFrom || start >= this.failureFrom) &&
                   (!this.failureTo || start <= this.failureTo);
          });

      return statusMatch && dateMatch;
    });

    console.log('Filtered Data:', this.filteredData.data);

            // ✅ Chart setup here after data is ready
        const data = this.filteredData.data;
        const statusCount: { [key: string]: number } = {};

        data.forEach(item => {
          const status = item.status || 'Unknown';
          statusCount[status] = (statusCount[status] || 0) + 1;
        });

        this.chartOptions.series = Object.values(statusCount) as ApexNonAxisChartSeries;
        this.chartOptions.labels = Object.keys(statusCount);
  }

  applyStatusFilter() {
    this.filteredData.data = this.data.filter(item =>
      this.statusFilter ? item.status === this.statusFilter : true
    );
  }

  clearFilters() {
    this.statusFilter = '';
    this.failureFrom = null;
    this.failureTo = null;
    this.applyFilters();
  }

  viewDetails(row: any) {
    console.log('View details:', row);
  }
}
