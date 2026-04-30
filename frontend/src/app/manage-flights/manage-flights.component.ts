import { Component, OnInit } from '@angular/core';
import { FlightService } from '../services/flight.service';
import { Flight, Layover, User } from '../models';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from "@angular/router";
import { UserService } from '../services/user.service';
import { StaffService } from '../services/staff.service';
import { VoucherService } from '../services/voucher.service';

import { AdminNavbarComponent } from '../admin-navbar/admin-navbar.component';
import { firstValueFrom } from 'rxjs/internal/firstValueFrom';

type NewFlight = Omit<Flight, 'id' | 'createdAt'>;

@Component({
  selector: 'app-manage-flights',
  standalone: true,
  imports: [CommonModule, FormsModule, AdminNavbarComponent],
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
  staffList: User[] = [];
  searchTerm = '';
  showModal = false;
  editingFlightId: string | null = null;
  originalStatus: Flight['status'] | null = null;
  newFlight: NewFlight = this.getEmptyFlight();
  matchingConnectionFlights: Flight[] = [];

  constructor(private flightService: FlightService, private router: Router, private userService: UserService, private staffService: StaffService, private voucherService: VoucherService) {}

  async ngOnInit(): Promise<void> {
    this.loadFlights();
    this.staffList = await this.userService.getAllStaff();
    
  }

  loadFlights() {
    this.flightService.getAll().subscribe(data => {
      data.forEach(flight => {
        if (!flight.crew) flight.crew = [];

        // If layovers is a string, parse it
        if (typeof flight.layovers === 'string') {
          try {
            flight.layovers = JSON.parse(flight.layovers);
          } catch {
            flight.layovers = [];
          }
        }

        if(flight.departureTime && flight.arrivalTime) {
          const convertedDepatureTime = this.toJsDate(flight.departureTime);
          const convertedArrivalTime = this.toJsDate(flight.arrivalTime);
          if (convertedDepatureTime) {
            flight.departureTime = convertedDepatureTime;
          }
          if (convertedArrivalTime) {
            flight.arrivalTime = convertedArrivalTime;
          }
          console.log("Converted times for flight:", flight.id, flight.departureTime, flight.arrivalTime);
        }
      });

      this.flights = data;
      this.searchFlights();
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
      layovers: [],
      crew: []
    };
  }

  openModal() {
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
    this.editingFlightId = null;
    this.newFlight = this.getEmptyFlight();
    this.originalStatus = null;
  }

  addLayover() {
    const layover: Layover = {
      location: '',
      duration: 0,
      hotel: null,
      connectedFlightId: null,
      connectionChecked: false,
      connectedFlightNumber: null
    };

    this.newFlight.layovers.push(layover);
  }

  getConnectedFlightNumber(connectedFlightId: string | null | undefined): string | null {
    if (!connectedFlightId) return null;

    const connectedFlight = this.flights.find(f => f.id === connectedFlightId);
    return connectedFlight?.flightNumber || null;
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

  private addHours(date: Date, hours: number): Date {
    const updated = new Date(date);
    updated.setTime(updated.getTime() + hours * 60 * 60 * 1000);
    return updated;
  }

  private async handleLayoverConnections(): Promise<void> {
    if (!this.newFlight.layovers || this.newFlight.layovers.length === 0) return;

    for (const layover of this.newFlight.layovers) {
      const connectingFlights = await firstValueFrom(
        this.flightService.getByOriginDestination(
          layover.location,
          this.newFlight.destination
        )
      );

      if (connectingFlights.length > 0) {
        console.log(
          `Connecting flight found from ${layover.location} to ${this.newFlight.destination}:`,
          connectingFlights[0]
        );

        // Update main flight arrival to the connecting flight arrival
        this.newFlight.arrivalTime = this.toJsDate(connectingFlights[0].arrivalTime) || this.newFlight.arrivalTime;
      } else {
        const createConnection = confirm(
          `No connecting flight found from ${layover.location} to ${this.newFlight.destination}. Create one automatically?`
        );

        if (!createConnection) continue;

        const connectingDeparture = this.addHours(
          this.toJsDate(this.newFlight.arrivalTime) || new Date(this.newFlight.arrivalTime),
          Number(layover.duration)
        );

        // Simple estimate: use 2 hours if you do not calculate route time yet
        const connectingArrival = this.addHours(connectingDeparture, 2);

        const connectedFlightId = await this.flightService.create({
          flightNumber: `${this.newFlight.flightNumber}-C`,
          origin: layover.location,
          destination: this.newFlight.destination,
          departureTime: connectingDeparture,
          arrivalTime: connectingArrival,
          status: 'scheduled',
          aircraftType: this.newFlight.aircraftType,
          miles: 0,
          totalSeats: this.newFlight.totalSeats,
          availableSeats: this.newFlight.totalSeats,
          price: this.newFlight.price,
          layovers: [],
          crew: [],
          createdAt: new Date()
        });

        console.log('Created connecting flight:', connectedFlightId);

        this.newFlight.arrivalTime = connectingArrival;
      }
    }
  }

  async checkLayoverConnection(layover: any) {
    if (!layover.location || !this.newFlight.destination) {
      alert('Please enter a layover location and flight destination first.');
      return;
    }

    const matches = await firstValueFrom(
      this.flightService.getByOriginDestination(
        layover.location.trim(),
        this.newFlight.destination.trim()
      )
    );

    layover.connectionChecked = true;

    const mainArrival = this.toJsDate(this.newFlight.arrivalTime) || new Date();
    const layoverEnd = this.addHours(mainArrival, Number(layover.duration) || 0);

    const validFlights = matches.filter(f => {
      const departure = this.toJsDate(f.departureTime);
      return departure && departure >= layoverEnd;
    });

    validFlights.sort((a, b) =>
      this.toJsDate(a.departureTime)!.getTime() -
      this.toJsDate(b.departureTime)!.getTime()
    );

    if (validFlights.length > 0) {
      const best = validFlights[0];

      layover.connectedFlightId = best.id;
      layover.connectedFlightNumber = best.flightNumber;

      alert(`Connected flight found: ${best.flightNumber}`);
    } else {
      layover.connectedFlightId = null;
      layover.connectedFlightNumber = null;
    }
  }

  async createConnectingFlightForLayover(layover: any) {
    if (!layover.location || !this.newFlight.destination) {
      alert('Missing layover location or destination.');
      return;
    }

    const mainArrival = this.toJsDate(this.newFlight.arrivalTime) || new Date();
    const layoverHours = Number(layover.duration) || 0;

    const connectingDeparture = this.addHours(mainArrival, layoverHours);
    const connectingArrival = this.addHours(connectingDeparture, 2);

    const newId = await this.flightService.create({
      flightNumber: `${this.newFlight.flightNumber}-C`,
      origin: layover.location.trim(),
      destination: this.newFlight.destination.trim(),
      departureTime: connectingDeparture,
      arrivalTime: connectingArrival,
      status: 'scheduled',
      aircraftType: this.newFlight.aircraftType,
      miles: 0,
      totalSeats: this.newFlight.totalSeats,
      availableSeats: this.newFlight.totalSeats,
      price: this.newFlight.price,
      layovers: [],
      crew: [],
      createdAt: new Date()
    });

    layover.connectedFlightId = newId;
    layover.connectedFlightNumber = `${this.newFlight.flightNumber}-C`;
    layover.connectionChecked = true;

    this.newFlight.arrivalTime = connectingArrival;

    alert('Connecting flight ' + layover.connectedFlightNumber + ' created successfully.');
  }

  closeLayoverModal() {
    this.isLayoverModalOpen = false;
    this.selectedLayoverIndex = null;
    this.editedLayover = { location: '', duration: 0, hotel: null };
  }

  async saveFlight() {
    console.log('Save clicked');
    
    // Coerce numbers
    this.newFlight.miles = Number(this.newFlight.miles) || 0;
    this.newFlight.totalSeats = Number(this.newFlight.totalSeats) || 0;
    this.newFlight.availableSeats = Number(this.newFlight.availableSeats) || 0;
    this.newFlight.price = Number(this.newFlight.price) || 0;

    if (!this.editingFlightId) {
      this.newFlight.availableSeats = this.newFlight.totalSeats;
    }

    // sanitize layovers
    this.newFlight.layovers = this.newFlight.layovers
      .map(l => ({
        location: l.location ? l.location.trim() : '',
        duration: Number(l.duration) || 0,
        hotel: l.hotel ? l.hotel.trim() : null,
        connectedFlightId: l.connectedFlightId ?? null
      }))
      .filter(l => l.location !== '' && l.duration > 0);

    let flightId = this.editingFlightId;

    try {
      // UPDATE
      if (this.editingFlightId) {
        const wasCancelled = this.originalStatus === 'cancelled';
        const isCancelledNow = this.newFlight.status === 'cancelled';

        await this.flightService.update(this.editingFlightId, this.newFlight);
        flightId = this.editingFlightId;

        if(!wasCancelled && isCancelledNow) {
          await this.voucherService.issueVouchersForCancelledFlight(this.editingFlightId);
        }

      // CREATE
      } else {
        flightId = await this.flightService.create({
          ...this.newFlight,
          createdAt: new Date()
        });
      }

      // --- STAFF ASSIGNMENT SYNC ---
      if (flightId) {
        // Remove old assignments
        await this.staffService.clearAssignmentsForFlight(flightId);
        console.log("Syncing staff assignments for flight:", flightId);
        console.log("Crew:", this.newFlight.crew);


        // Add new assignments
        for (const staffId of this.newFlight.crew) {
          const staff = this.staffList.find(s => s.id === staffId);
          if (staff) {
            await this.staffService.assignStaffToFlight(
              flightId,
              staffId,
              staff.role
            );
          }
        }
      }

    } catch (e) {
      console.error("Error saving flight:", e);
      alert("Failed to save flight. Check console for details.");
    }

    this.closeModal();
    alert('Flight ' + this.newFlight.flightNumber + ' saved successfully.' );

  }

  editFlight(flight: any) {
    this.editingFlightId = flight.id;
    this.originalStatus = flight.status || 'scheduled';

    const parseDate = (d: any) => {
      if (!d) return new Date();
      if (typeof d.toDate === 'function') return d.toDate();
      return new Date(d);
    };

    this.newFlight = {
      flightNumber: flight.flightNumber || '',
      origin: flight.origin || '',
      destination: flight.destination || '',
      departureTime: parseDate(flight.departureTime),
      arrivalTime: parseDate(flight.arrivalTime),
      status: flight.status || 'scheduled',
      miles: flight.miles || 0,
      aircraftType: flight.aircraftType || '',
      totalSeats: flight.totalSeats || 0,
      availableSeats: flight.availableSeats ?? flight.totalSeats ?? 0,
      price: flight.price || 0,
      layovers: flight.layovers ? [...flight.layovers] : [],
      crew: flight.crew ? [...flight.crew] : []
    };


    this.showModal = true;
  }

  editConnectedFlight(connectedFlightId: string | null | undefined) {
    if (!connectedFlightId) return;

    const connectedFlight = this.flights.find(f => f.id === connectedFlightId);

    if (!connectedFlight) {
      alert('Connected flight could not be found.');
      return;
    }

    this.editFlight(connectedFlight);
  }

  async deleteFlight(id: string) {
    if (confirm('Are you sure you want to delete this flight?')) {
      await this.flightService.delete(id);
      this.loadFlights();
    }
  }

  searchFlights() {
    const term = this.searchTerm.toLowerCase();
    
    if (!term) {
      this.filteredFlights = this.flights;
      return;
    }

    this.filteredFlights = this.flights.filter(f =>
      (f.flightNumber?.toLowerCase() || '').includes(term) ||
      (f.origin?.toLowerCase() || '').includes(term) ||
      (f.destination?.toLowerCase() || '').includes(term)
    );
  }


  formatDate(value: any): string | null {
    if (!value) return null;

    let d: Date;
    // Firestore Timestamp
    if (typeof value.toDate === 'function') {
      d = value.toDate();
    } else if (value instanceof Date) {
      d = value;
    } else {
      d = new Date(value);
    }

    if (isNaN(d.getTime())) return null;

    const pad = (n: number) => n.toString().padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  toJsDate(value: any): Date | null {
    if (!value) return null;

    // Firestore Timestamp
    if (typeof value.toDate === 'function') {
      return value.toDate();
    }

    // Already a JS Date
    if (value instanceof Date) {
      return value;
    }

    // ISO string or number
    const d = new Date(value);
    return isNaN(d.getTime()) ? null : d;
  }

  updateDeparture(value: string) {
    this.newFlight.departureTime = new Date(value);
  }

  updateArrival(value: string) {
    this.newFlight.arrivalTime = new Date(value);
  }

  addCrew() {
    this.newFlight.crew?.push('');
  }

  removeCrew(index: number) {
    this.newFlight.crew?.splice(index, 1);
  }
}