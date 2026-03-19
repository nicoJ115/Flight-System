import { Component, OnInit } from '@angular/core';
import { FlightService } from '../services/flight.service';
import { Flight, Layover } from '../models';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from "@angular/router";

type NewFlight = Omit<Flight, 'id' | 'createdAt'>;

@Component({
  selector: 'app-manage-flights',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './manage-flights.component.html',
  styleUrls: ['./manage-flights.component.css']
})
export class ManageFlightsComponent implements OnInit {
  flights: Flight[] = [];
  filteredFlights: Flight[] = [];
  selectedLayoverIndex: number | null = null;
  selectedFlight: Flight | null = null;
  editedLayover: any = { location: '', duration: 0, hotel: null };
  isLayoverModalOpen: boolean = false;

  searchTerm = '';
  showModal = false;
  editingFlightId: string | null = null;

  newFlight: NewFlight = this.getEmptyFlight();

  constructor(private flightService: FlightService, private router: Router) {}

  ngOnInit(): void {
    this.loadFlights();
  }

  loadFlights() {
    this.flightService.getAll().subscribe(data => {
      data.forEach(flight => {
        // If layovers is a string, parse it
        if (typeof flight.layovers === 'string') {
          try {
            flight.layovers = JSON.parse(flight.layovers);
          } catch {
            flight.layovers = [];
          }
        }
      });

      this.flights = data;
      this.filteredFlights = data;
    });
  }

  getEmptyFlight(): NewFlight {
    return {
      flightNumber: '',
      origin: '',
      destination: '',
      departureTime: new Date(),
      arrivalTime: new Date(),
      status: 'scheduled',
      aircraftType: '',
      miles: 0,
      totalSeats: 0,
      availableSeats: 0,
      price: 0,
      layovers: []
    };
  }

  openModal() {
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
    this.editingFlightId = null;
    this.newFlight = this.getEmptyFlight();
  }

  addLayover() {
    const layover: Layover = {
      location: '',
      duration: 0,
      hotel: null
    };
    this.newFlight.layovers.push(layover);
  }

  editLayover(flight: any, index: number) {
    this.selectedFlight = flight;
    this.selectedLayoverIndex = index;

    this.editedLayover = { ...flight.layovers[index] };

    this.isLayoverModalOpen = true;
  }

  saveLayover() {
    if (!this.selectedFlight || this.selectedLayoverIndex === null) return;

    // Update local array
    this.selectedFlight.layovers[this.selectedLayoverIndex] = {
      ...this.editedLayover
    };

    // Push updated layovers to Firestore
    this.flightService.update(this.selectedFlight.id, {
      layovers: this.selectedFlight.layovers
    })
    .then(() => console.log("Layover updated"))
    .catch(err => console.error("Error updating layover:", err));

    this.closeLayoverModal();
  }

  removeLayoverFromFlight(flight: any, index: number) {
    // Remove from local array
    flight.layovers.splice(index, 1);

    // Save updated layovers back to Firestore
    this.flightService.update(flight.id, { layovers: flight.layovers })
      .then(() => console.log("Layover removed"))
      .catch(err => console.error("Error removing layover:", err));
  }

  removeLayover(index: number) {
    this.newFlight.layovers.splice(index, 1);
  }

  closeLayoverModal() {
    this.isLayoverModalOpen = false;
    this.selectedLayoverIndex = null;
    this.editedLayover = { location: '', duration: 0, hotel: null };
  }

  async saveFlight() {
    console.log('Save clicked');
    // auto-set available seats when creating
    if (!this.editingFlightId) {
      this.newFlight.availableSeats = this.newFlight.totalSeats;
    }

    if (this.editingFlightId) {
      await this.flightService.update(this.editingFlightId, this.newFlight);
    } else {
      await this.flightService.create({
        ...this.newFlight,
        createdAt: new Date()
      });
    }

    this.closeModal();
  }

  editFlight(flight: Flight) {
    this.editingFlightId = flight.id;

    this.newFlight = {
      flightNumber: flight.flightNumber,
      origin: flight.origin,
      destination: flight.destination,
      departureTime: new Date(flight.departureTime),
      arrivalTime: new Date(flight.arrivalTime),
      status: flight.status,
      miles: flight.miles,
      aircraftType: flight.aircraftType,
      totalSeats: flight.totalSeats,
      availableSeats: flight.availableSeats,
      price: flight.price,
      layovers: [...flight.layovers]
    };

    this.showModal = true;
  }

  async deleteFlight(id: string) {
    await this.flightService.delete(id);
  }

  searchFlights() {
    const term = this.searchTerm.toLowerCase();

    this.filteredFlights = this.flights.filter(f =>
      f.flightNumber.toLowerCase().includes(term) ||
      f.origin.toLowerCase().includes(term) ||
      f.destination.toLowerCase().includes(term) ||
      f.departureTime.toString().toLowerCase().includes(term) ||
      f.arrivalTime.toString().toLowerCase().includes(term)
    );
  }

  back() {
    this.router.navigate(["/admin"]);
  }

  nav(page: string) {
    this.router.navigate([`/${page}`]);
  }

  formatDate(value: any): string | null {
    if (!value) return null;

    // Firestore Timestamp
    if (typeof value.toDate === 'function') {
      value = value.toDate();
    }

    // If it's already a Date
    if (value instanceof Date && !isNaN(value.getTime())) {
      return value.toISOString().slice(0, 16);
    }

    // If it's a string (e.g., from ngModel)
    const parsed = new Date(value);
    if (!isNaN(parsed.getTime())) {
      return parsed.toISOString().slice(0, 16);
    }

    return null;
  }

  updateDeparture(value: string) {
    this.newFlight.departureTime = new Date(value);
  }

  updateArrival(value: string) {
    this.newFlight.arrivalTime = new Date(value);
  }
}