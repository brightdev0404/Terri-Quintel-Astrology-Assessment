import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";
import { map } from "rxjs/operators";

export interface Planet {
  sign: string;
  degree: number;
}

export interface Chart {
  id: string;
  name: string;
  birthDate: string;
  birthTime: string;
  birthLocation: string;
  sunSign: string;
  moonSign: string;
  risingSign: string;
  planets: {
    sun: Planet;
    moon: Planet;
    mercury: Planet;
    venus: Planet;
    mars: Planet;
    jupiter: Planet;
    saturn: Planet;
    uranus: Planet;
    neptune: Planet;
    pluto: Planet;
  };
}

export interface CalculateChartRequest {
  birthDate: string;
  birthTime: string;
  birthLocation: string;
}

export interface ChartsResponse {
  success: boolean;
  count: number;
  total: number;
  page: number;
  pages: number;
  data: Chart[];
}

export interface CalculateChartResponse {
  success: boolean;
  data: Chart;
}

@Injectable({
  providedIn: "root",
})
export class ChartService {
  private apiUrl = "/api";

  constructor(private http: HttpClient) {}

  getAllCharts(
    page: number = 1,
    limit: number = 10
  ): Observable<ChartsResponse> {
    const params = new URLSearchParams();
    params.set("page", page.toString());
    params.set("limit", limit.toString());
    return this.http.get<ChartsResponse>(
      `${this.apiUrl}/charts?${params.toString()}`
    );
  }

  getChartById(id: string): Observable<Chart> {
    return this.http.get<Chart>(`${this.apiUrl}/charts/${id}`);
  }

  calculateChart(
    request: CalculateChartRequest
  ): Observable<CalculateChartResponse> {
    return this.http.post<CalculateChartResponse>(
      `${this.apiUrl}/charts/calculate`,
      request
    );
  }

  initializeProject(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/init`);
  }
}
