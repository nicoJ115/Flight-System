import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-manage-flights',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './manage-flights.component.html',
  styleUrls: ['./manage-flights.component.css']
})
export class ManageFlightsComponent implements OnInit {

  constructor(private router: Router) {}
  showModal = false;
  allFlights = [
  { flightNumber: "AA101", origin: "DFW", destination: "LAX", date: "2026-03-01" },
  { flightNumber: "UA220", origin: "ORD", destination: "SFO", date: "2026-03-02" },
  { flightNumber: "DL330", origin: "ATL", destination: "JFK", date: "2026-03-03" },
  { flightNumber: "SW450", origin: "PHX", destination: "LAS", date: "2026-03-04" },
  { flightNumber: "JB550", origin: "BOS", destination: "MCO", date: "2026-03-05" },
  { flightNumber: "AA777", origin: "MIA", destination: "SEA", date: "2026-03-06" },
  { flightNumber: "UA889", origin: "DEN", destination: "IAD", date: "2026-03-07" },
  { flightNumber: "DL902", origin: "MSP", destination: "SLC", date: "2026-03-08" },
  { flightNumber: "SW333", origin: "HOU", destination: "SAN", date: "2026-03-09" },
  { flightNumber: "AA444", origin: "CLT", destination: "PHL", date: "2026-03-10" },
  { flightNumber: "UA515", origin: "EWR", destination: "LAX", date: "2026-03-11" },
  { flightNumber: "DL616", origin: "JFK", destination: "ATL", date: "2026-03-12" },
  { flightNumber: "SW717", origin: "DAL", destination: "ABQ", date: "2026-03-13" },
  { flightNumber: "AA818", origin: "DFW", destination: "ORD", date: "2026-03-14" },
  { flightNumber: "UA919", origin: "SFO", destination: "SEA", date: "2026-03-15" },
  { flightNumber: "DL202", origin: "LAX", destination: "HNL", date: "2026-03-16" },
  { flightNumber: "SW303", origin: "LAS", destination: "PHX", date: "2026-03-17" },
  { flightNumber: "AA404", origin: "MIA", destination: "DFW", date: "2026-03-18" },
  { flightNumber: "UA505", origin: "IAD", destination: "DEN", date: "2026-03-19" },
  { flightNumber: "DL606", origin: "SLC", destination: "MSP", date: "2026-03-20" }
];

  filteredFlights = [...this.allFlights];
  searchTerm = '';

  

  newFlight = {
    flightNumber: '',
    origin: '',
    destination: '',
    date: ''
  };

  ngOnInit(): void {}

  logout() {
    this.router.navigate(['/']);
  }

  searchFlights() {
    const term = this.searchTerm.toLowerCase();
    this.filteredFlights = this.allFlights.filter(f =>
      f.flightNumber.toLowerCase().includes(term) ||
      f.origin.toLowerCase().includes(term) ||
      f.destination.toLowerCase().includes(term)
    );
  }

  openModal() {
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
    this.newFlight = { flightNumber: '', origin: '', destination: '', date: '' };
  }

  saveFlight() {
    this.allFlights.push({ ...this.newFlight });
    this.filteredFlights = [...this.allFlights];
    this.closeModal();
  }
}