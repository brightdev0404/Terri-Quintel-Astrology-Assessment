import { Component } from "@angular/core";
import { CommonModule } from "@angular/common";
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from "@angular/forms";
import {
  ChartService,
  Chart,
  CalculateChartRequest,
} from "../services/chart.service";

@Component({
  selector: "app-task2",
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: "./task2.component.html",
  styleUrls: ["./task2.component.css"],
})
export class Task2Component {
  chartForm: FormGroup;
  loading: boolean = false;
  error: string | null = null;
  chartResult: Chart | null = null;
  maxDate: string;

  constructor(private fb: FormBuilder, private chartService: ChartService) {
    // set max date to today (can't calculate future charts)
    const today = new Date();
    this.maxDate = today.toISOString().split("T")[0];

    // build the form
    this.chartForm = this.fb.group({
      birthDate: ["", [Validators.required]],
      birthTime: ["", [Validators.required]],
      birthLocation: ["", [Validators.required]],
    });
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.chartForm.get(fieldName);
    // show error if invalid and user has interacted with it
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  onSubmit(): void {
    if (this.chartForm.invalid) {
      // mark all fields as touched to show errors
      Object.keys(this.chartForm.controls).forEach((key) => {
        this.chartForm.get(key)?.markAsTouched();
      });
      return;
    }

    this.loading = true;
    this.error = null;
    this.chartResult = null;

    const formValue = this.chartForm.value;
    const request: CalculateChartRequest = {
      birthDate: formValue.birthDate,
      birthTime: formValue.birthTime,
      birthLocation: formValue.birthLocation.trim(),
    };

    // console.log('submitting:', request);

    this.chartService.calculateChart(request).subscribe({
      next: (response) => {
        this.loading = false;
        if (response.success && response.data) {
          this.chartResult = response.data;
          // clear form after success
          this.chartForm.reset();
        } else {
          this.error = "Something went wrong calculating the chart. Try again?";
        }
      },
      error: (err) => {
        console.error("chart calculation error:", err);
        this.loading = false;
        // check if it's a validation error from backend
        if (err.error && err.error.message) {
          this.error = err.error.message;
        } else {
          this.error = "Something went wrong calculating the chart. Try again?";
        }
      },
    });
  }

  resetForm(): void {
    this.chartForm.reset();
    this.error = null;
    this.chartResult = null;
  }

  clearResult(): void {
    this.chartResult = null;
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
