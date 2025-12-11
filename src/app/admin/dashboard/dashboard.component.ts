import { SharedService } from './../../auth/shared.service';
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../auth/auth.service';
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
  FormsModule,
} from '@angular/forms';
import Swal from 'sweetalert2';

declare var bootstrap: any;

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule, FormsModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
})
export class DashboardComponent implements OnInit {
  submitted = false;
  user: any = null;
  resturantId: string = '';
  reservationForm!: FormGroup;

  availableTables: any[] = [];
  selectedTable: any = null;
  selectedSlot: string | null = null;
  selectedReservations: any[] = [];
  editingReservation: any = null;
  reservationToDelete: any = null;
  // restaurantId: string = '';
  upcomingReservations: any[] = [];
  displayTimeSlots: string[] = [];
  public totalTablesCount: number = 0;
  waitlist: any[] = [];

  newCustomer = {
    first_name: '',
    last_name: '',
    contact_info: '',
    email: '',
    guests: '',
    notes: '',
    booking_date: new Date().toISOString().split('T')[0],
  };

  summaryCards = [
    {
      label: 'Current Location',
      value: 'Main Branch',
      icon: 'ri-store-2-line',
      action: null,
    },
    {
      label: 'Total Reservations',
      value: 0,
      icon: 'ri-bookmark-3-line',
      action: null,
    },
    {
      label: 'Active Staff',
      value: 0,
      icon: 'ri-group-line',
      action: 'staff',
    },
  ];

  cardStats = [
    { icon: 'ri-user-unfollow-line', label: 'Service', value: 0 },
    { icon: 'ri-bill-line', label: 'Bill', value: 0 },
    { icon: 'ri-user-follow-line', label: 'Assigned', value: 0 },
    { icon: 'ri-user-unfollow-line', label: 'Unassigned', value: 0 },
  ];

  timeSlots: string[] = [
    '6:00-6:30',
    '6:30-7:00',
    '7:00-8:30',
    '8:30-9:00',
    '9:00-9:30',
    '9:30-10:00',
    '10:00-10:30',
    '10:30-11:00',
    '11:00-11:30',
    '11:30-12:00',
  ];

  constructor(
    private router: Router,
    private authService: AuthService,
    private fb: FormBuilder,
    private SharedService: SharedService
  ) {}

  public get totalTables(): number {
    const tableCard = this.summaryCards.find((c) => c.label === 'Total Tables');
    return tableCard ? Number(tableCard.value) : 0;
  }

  ngOnInit(): void {
    const userData = localStorage.getItem('userdata');
    if (userData) {
      this.user = JSON.parse(userData);
    } else {
      this.router.navigate(['/login']);
      return;
    }

    const role = this.user?.role;

    if (role === 'superadmin') {
      this.summaryCards = this.summaryCards.filter(
        (c) =>
          c.label === 'Current Location' ||
          c.label === 'Active Staff' ||
          c.label === 'Total Reservations'
      );
    }

    this.reservationForm = this.fb.group({
      firstname: ['', Validators.required],
      lastname: [''],
      phone: ['', Validators.required],
      email: [''],
      guests: ['', Validators.required],
      date: ['', Validators.required],
      notes: [''],
    });

    this.displayTimeSlots = this.timeSlots.map((slot) => {
      const [start, end] = slot.split('-');
      return `${this.formatTime(start)} - ${this.formatTime(end)}`;
    });

    const storedRestaurantId = localStorage.getItem('selectedRestaurantId');
    if (storedRestaurantId) {
      this.resturantId = storedRestaurantId;
      this.triggerRestaurantAPIs(storedRestaurantId);
    }

    this.SharedService.selectedRestaurant$.subscribe((restaurantId) => {
      if (!restaurantId) return;

      this.resturantId = restaurantId;
      this.triggerRestaurantAPIs(restaurantId);
    });

    const totalTables = localStorage.getItem('totalTables');
    this.totalTablesCount = totalTables ? Number(totalTables) : 0;
  }

  private triggerRestaurantAPIs(restaurantId: string): void {
    this.loadRestaurantDetails();
    this.loadActiveStaffCount();
    this.loadReservationCount();
    this.loadUpcomingReservations();
    this.loadWaitlist();
    this.loadAssignedWaiters();
    this.loadUnassignedWaiters();
    this.loadTableCount();
  }

  get f() {
    return this.reservationForm.controls;
  }

  loadTableCount() {
    if (!this.resturantId) return;
    this.authService
      .get(`table/list?restaurant_id=${this.resturantId}`)
      .subscribe({
        next: (res: any) => {
          this.totalTablesCount = res.data?.tables_list?.length || 0;
          localStorage.setItem('totalTables', this.totalTablesCount.toString());
        },
      });
  }

  loadActiveStaffCount() {
    if (!this.resturantId) return;
    this.authService
      .get(`staff/list?restaurant_id=${this.resturantId}`)
      .subscribe({
        next: (res: any) => {
          const staffList = res.data?.staff || [];
          const staffCard = this.summaryCards.find(
            (c) => c.label === 'Active Staff'
          );
          if (staffCard) staffCard.value = staffList.length;
        },
      });
  }

  loadRestaurantDetails() {
    if (!this.resturantId) return;
    this.authService.get(`restaurant/list`).subscribe({
      next: (res: any) => {
        if (res.status === 200 && res.data?.restaurant_list?.length) {
          const selected = res.data.restaurant_list.find(
            (r: any) => r._id === this.resturantId
          );
          if (selected) {
            const summaryCard = this.summaryCards.find(
              (c) => c.label === 'Current Location'
            );
            if (summaryCard) summaryCard.value = selected.address;
          }
        }
      },
    });
  }

  loadReservationCount() {
    if (!this.resturantId) return;
    this.authService
      .get(`reservation/list?restaurant_id=${this.resturantId}&page=1&limit=10`)
      .subscribe({
        next: (res: any) => {
          const reservationCard = this.summaryCards.find(
            (c) => c.label === 'Total Reservations'
          );
          if (reservationCard)
            reservationCard.value = res.data?.total_count || 0;
        },
      });
  }

  onNext() {
    if (!this.reservationForm.valid) {
      this.reservationForm.markAllAsTouched();
      return;
    }
    if (!this.resturantId) return;
    const guests = this.reservationForm.value.guests;

    this.authService
      .get(
        `reservation/guests?restaurant_id=${this.resturantId}&guests=${guests}`
      )
      .subscribe({
        next: (res: any) => {
          this.availableTables = res.data || [];

          const nextModal = document.getElementById('nextModal');
          if (nextModal) {
            const modalInstance = new (window as any).bootstrap.Modal(
              nextModal
            );
            modalInstance.show();
          }
        },
        error: (err) => {
          Swal.fire({
            icon: 'error',
            position: 'top',
            text: err.error?.message || 'Failed to load available tables',
            timer: 3000,
            showConfirmButton: false,
          });
        },
      });
  }

  selectTable(table: any) {
    this.selectedTable = table;
    this.selectedSlot = null;
  }

  selectSlot(slot: string) {
    if (!this.selectedTable) return;
    this.selectedSlot = slot;
  }

  onSave() {
    if (!this.selectedTable || !this.selectedSlot) return;

    const { firstname, lastname, phone, email, guests, date, notes } =
      this.reservationForm.value;

    const [time_slot_start, time_slot_end] = this.selectedSlot.split('-');
    const body = {
      first_name: firstname,
      last_name: lastname,
      contact_info: phone,
      email,
      guests,
      booking_date: new Date(date).toISOString(),
      time_slot_start: new Date(`${date}T${time_slot_start}:00`).toISOString(),
      time_slot_end: new Date(`${date}T${time_slot_end}:00`).toISOString(),
      notes,
    };

    this.authService
      .post(
        `reservation/add?table_id=${this.selectedTable._id}&restaurant_id=${this.resturantId}`,
        body
      )
      .subscribe({
        next: () => {
          Swal.fire({
            position: 'top',
            icon: 'success',
            text: 'Reservation added',
            timer: 3000,
            showConfirmButton: false,
          });
        },
        error: (err) => {
          Swal.fire({
            position: 'top',
            icon: 'error',
            text: err.error?.message || 'Failed to add reservation',
            timer: 3000,
            showConfirmButton: false,
          });
        },
      });
  }
  private formatTime(time: string): string {
    const [hourStr, minute] = time.split(':');
    let hour = parseInt(hourStr, 10);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    hour = hour % 12 || 12;
    return `${hour}:${minute} ${ampm}`;
  }

  loadUpcomingReservations() {
    if (!this.resturantId) return;
    this.authService
      .get(`reservation/upcoming?restaurant_id=${this.resturantId}`)
      .subscribe({
        next: (res: any) => {
          this.upcomingReservations = (res.data || []).map((item: any) => ({
            _id: item._id,
            name: `${item.first_name} ${item.last_name || ''}`.trim(),
            guests: item.guests,
            location: item.table?.title || '',
            date: new Date(item.booking_date).toLocaleDateString(),
            time: `${new Date(item.time_slot_start).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            })} - ${new Date(item.time_slot_end).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            })}`,
            phone: item.contact_info,
          }));
        },
      });
  }

  get topReservations() {
    return this.upcomingReservations.slice(0, 3);
  }

  viewAllReservations() {
    this.router.navigate(['admin/reservations']);
  }

  viewAllwaitlist() {
    this.router.navigate(['admin/waitlist']);
  }

  openWaitlistModal() {
    const modalEl = document.getElementById('addWaitlistModal');
    if (modalEl) {
      const modal = new bootstrap.Modal(modalEl);
      modal.show();
    }
  }

  saveWaitlist() {
    this.submitted = true;

    const {
      first_name,
      last_name,
      contact_info,
      email,
      guests,
      notes,
      booking_date,
    } = this.newCustomer;

    if (email && !email.includes('@')) {
      return;
    }

    const body = {
      first_name,
      last_name,
      contact_info,
      email,
      guests,
      notes,
      booking_date: new Date(booking_date).toISOString(),
    };
    this.authService
      .post(`waitlist/add?restaurant_id=${this.resturantId}`, body)
      .subscribe({
        next: (res: any) => {
          Swal.fire({
            position: 'top',
            icon: 'success',
            text: res.message || 'Waitlist entry added successfully',
            timer: 2000,
            showConfirmButton: false,
          });

          const entry = {
            name: `${first_name} ${last_name}`,
            guests,
          };
          this.waitlist.unshift(entry);

          this.newCustomer = {
            first_name: '',
            last_name: '',
            contact_info: '',
            email: '',
            guests: '',
            notes: '',
            booking_date: new Date().toISOString().split('T')[0],
          };
          this.submitted = false;

          const modalEl = document.getElementById('addWaitlistModal');
          const modal = bootstrap.Modal.getInstance(modalEl!);
          modal?.hide();
        },
        error: (err) => {
          Swal.fire({
            position: 'top',
            icon: 'error',
            text: err.error?.message || 'Failed to add waitlist entry',
            timer: 3000,
            showConfirmButton: false,
          });
        },
      });
  }

  loadWaitlist() {
    if (!this.resturantId) return;
    this.authService
      .get(`waitlist/list?restaurant_id=${this.resturantId}`)
      .subscribe({
        next: (res: any) => {
          this.waitlist = (res.data?.waitlist || []).map((item: any) => ({
            name: `${item.first_name} ${item.last_name}`,
            guests: item.guests,
          }));
        },
      });
  }

  loadUnassignedWaiters() {
    if (!this.resturantId) return;

    this.authService
      .get(`staff/unassigned-waiters?restaurant_id=${this.resturantId}`)
      .subscribe({
        next: (res: any) => {
          const unassignedCount = Array.isArray(res.data)
            ? res.data.length
            : res.data?.count || 0;

          const unassignedCard = this.cardStats.find(
            (c) => c.label === 'Unassigned'
          );
          if (unassignedCard) unassignedCard.value = unassignedCount;
        },
        error: (err) => {
          Swal.fire({
            icon: 'error',
            position: 'top',
            text: err?.error?.message,
            timer: 3000,
            showConfirmButton: false,
          });
        },
      });
  }

  loadAssignedWaiters() {
    if (!this.resturantId) return;

    this.authService
      .get(`staff/assigned-waiters?restaurant_id=${this.resturantId}`)
      .subscribe({
        next: (res: any) => {
          const count = Array.isArray(res.data)
            ? res.data.length
            : res.data?.count || 0;
          const card = this.cardStats.find((c) => c.label === 'Assigned');
          if (card) card.value = count;
        },
      });
  }

  logout(): void {
    localStorage.removeItem('userdata');
    this.router.navigate(['/login']);
  }
}
