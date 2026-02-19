import { Component } from "@angular/core";
import { Router } from "@angular/router";

@import '~bootstrap/dist/css/bootstrap.min.css';


@Component({
  selector: "app-employee-time-off",
  imports: [],
  templateUrl: "./employee-time-off.component.html",
  styleUrl: "./employee-time-off.component.css",
})
export class EmployeeTimeOffComponent {
  constructor(private router: Router) {}

  back(): void {
    this.router.navigate(["/crew"]);
  }
}
