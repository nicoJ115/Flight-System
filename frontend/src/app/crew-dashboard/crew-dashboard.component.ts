import { Component } from "@angular/core";
import { CommonModule } from "@angular/common";
import { Router } from "@angular/router";
import { RouterLink } from "@angular/router";

@Component({
  selector: "app-crew-dashboard",
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: "./crew-dashboard.component.html",
  styleUrls: ["./crew-dashboard.component.css"],
})
export class CrewDashboardComponent {
  constructor(private router: Router) {}

  logout(): void {
    this.router.navigate(["/"]);
  }
}
