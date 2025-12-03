import { Component, OnInit } from "@angular/core";
import { CommonModule } from "@angular/common";
import { ChartService, Chart, ChartsResponse } from "../services/chart.service";

// tried using HttpClient directly but service is cleaner
// import { HttpClient } from '@angular/common/http';

@Component({
  selector: "app-task1",
  standalone: true,
  imports: [CommonModule],
  templateUrl: "./task1.component.html",
  styleUrls: ["./task1.component.css"],
})
export class Task1Component implements OnInit {
  charts: Chart[] = [];
  loading: boolean = false;
  error: string | null = null;

  // pagination stuff
  currentPage: number = 1;
  totalPages: number = 1;
  totalCharts: number = 0;
  pageSize: number = 10;
  count: number = 0;

  constructor(private chartService: ChartService) {}

  ngOnInit(): void {
    // load charts on init
    this.loadCharts();
  }

  loadCharts(page: number = 1): void {
    this.loading = true;
    this.currentPage = page;
    this.error = null;

    this.chartService.getAllCharts(page, this.pageSize).subscribe({
      next: (response) => {
        // console.log('got response:', response);
        this.loading = false;
        if (response.success) {
          this.charts = response.data || [];
          this.currentPage = response.page;
          this.totalPages = response.pages;
          this.totalCharts = response.total;
          this.count = response.count;
        } else {
          this.charts = [];
          this.error = "Couldn't load charts. Is the backend running?";
        }
      },
      error: (err) => {
        console.error("error loading charts:", err);
        this.loading = false;
        this.error = "Couldn't load charts. Is the backend running?";
      },
    });
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages && page !== this.currentPage) {
      this.loadCharts(page);
    }
  }

  previousPage(): void {
    if (this.currentPage > 1) {
      this.goToPage(this.currentPage - 1);
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.goToPage(this.currentPage + 1);
    }
  }

  getPageNumbers(): number[] {
    const pages: number[] = [];
    const maxPagesToShow = 5;

    // calculate which pages to show
    let startPage = Math.max(
      1,
      this.currentPage - Math.floor(maxPagesToShow / 2)
    );
    let endPage = Math.min(this.totalPages, startPage + maxPagesToShow - 1);

    if (endPage - startPage < maxPagesToShow - 1) {
      startPage = Math.max(1, endPage - maxPagesToShow + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }

    return pages;
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  }

  // convert planets object to array for easier display
  getPlanetsArray(
    chart: Chart
  ): Array<{ name: string; sign: string; degree: number }> {
    return [
      { name: "Sun", ...chart.planets.sun },
      { name: "Moon", ...chart.planets.moon },
      { name: "Mercury", ...chart.planets.mercury },
      { name: "Venus", ...chart.planets.venus },
      { name: "Mars", ...chart.planets.mars },
      { name: "Jupiter", ...chart.planets.jupiter },
      { name: "Saturn", ...chart.planets.saturn },
      { name: "Uranus", ...chart.planets.uranus },
      { name: "Neptune", ...chart.planets.neptune },
      { name: "Pluto", ...chart.planets.pluto },
    ];
  }
}
