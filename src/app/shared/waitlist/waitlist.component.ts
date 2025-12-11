import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../auth/auth.service';
import { SharedService } from '../../auth/shared.service';
import Swal from 'sweetalert2';

declare var bootstrap: any;

interface Customer {
  _id?: string;
  first_name: string;
  last_name?: string;
  contact_info?: string;
  guests: number | string; 
  notes?: string;
  email?: string;
  type?: string;
  time?: string;
  booking_date?: string;
}

interface Table {
  _id: string;
  title: string;
  capacity: number;
}

@Component({
  selector: 'app-waitlist',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './waitlist.component.html',
  styleUrls: ['./waitlist.component.scss']
})
export class WaitlistComponent implements OnInit {
  
  searchTerm: string = '';
  waitlist: Customer[] = [];
  filteredWaitlist: Customer[] = [];
  restaurantId: string | null = null;

  selectedCustomer: Customer | null = null;
  availableTables: Table[] = [];
  selectedTable: Table | null = null;
  selectedSlot: string | null = null;
  selectedDate: string = new Date().toISOString().split('T')[0]; 
  selectedToDelete: Customer | null = null;

constructor(private auth: AuthService,private shared: SharedService) {}

  newCustomer: Customer = {
    first_name: '',
    last_name: '',
    contact_info: '',
    email: '',
    guests: 0,
    notes: '',
    booking_date: this.selectedDate
  };

  timeSlots: string[] = [
    '6:00-6:30', '6:30-7:00', '7:00-8:30', '8:30-9:00',
    '9:00-9:30', '9:30-10:00', '10:00-10:30', '10:30-11:00',
    '11:00-11:30', '11:30-12:00',
  ];
  displayTimeSlots: string[] = [];


  ngOnInit() {
    this.restaurantId = localStorage.getItem('selectedRestaurantId');
    if (this.restaurantId) this.getWaitlist();
    
      this.shared.selectedRestaurant$.subscribe((id) => {
    if (id) {
      this.restaurantId = id;
      this.getWaitlist(); 
    }
    });

    this.displayTimeSlots = this.timeSlots.map(slot => {
      const [start, end] = slot.split('-');
      return `${this.formatTime(start)} - ${this.formatTime(end)}`;
    });
  }

  validateEmail(email: string | undefined): boolean {
  if (!email) return false; // empty email is invalid
  const pattern = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
  return pattern.test(email);
}


  private formatTime(time: string): string {
    const [hourStr, minute] = time.split(':');
    let hour = parseInt(hourStr, 10);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    hour = hour % 12 || 12;
    return `${hour}:${minute} ${ampm}`;
  }

  private convertTo24Hour(time: string): string {
    const [t, modifier] = time.split(' ');
    let [hours, minutes] = t.split(':').map(Number);
    if (modifier === 'PM' && hours < 12) hours += 12;
    if (modifier === 'AM' && hours === 12) hours = 0;
    return `${hours.toString().padStart(2,'0')}:${minutes.toString().padStart(2,'0')}:00`;
  }

  getWaitlist() {
    if (!this.restaurantId) return;

    this.auth.get(`waitlist/list?restaurant_id=${this.restaurantId}`).subscribe({
      next: (res: any) => {
        this.waitlist = res?.data?.waitlist || [];
        this.filteredWaitlist = [...this.waitlist];
      },
      error: () => {
        this.waitlist = [];
        this.filteredWaitlist = [];
      }
    });
  }

  searchWaitlist() {
    const term = this.searchTerm.toLowerCase();
    this.filteredWaitlist = this.waitlist.filter(customer =>
      customer.first_name.toLowerCase().includes(term) ||
      customer.last_name?.toLowerCase().includes(term) ||
      customer.type?.toLowerCase().includes(term)
    );
  }

  openAssignTableModal(customer: Customer) {
    this.selectedCustomer = customer;
    this.selectedTable = null;
    this.selectedSlot = null;

    if (!this.restaurantId || !customer.guests) return;

    this.auth.get(`reservation/guests?restaurant_id=${this.restaurantId}&guests=${customer.guests}`).subscribe({
      next: (res: any) => {
        this.availableTables = res.data || [];
      }
    });
  }

  selectTable(table: Table) {
    this.selectedTable = table;
    this.selectedSlot = null;
  }

  selectSlot(slot: string) {
    this.selectedSlot = slot;
  }

  onSave() {
    if (!this.selectedTable || !this.selectedSlot || !this.selectedCustomer || !this.restaurantId) return;

    const [startTime, endTime] = this.selectedSlot.split(' - ');
    const bookingDate = this.selectedDate;

    const time_slot_start = new Date(`${bookingDate}T${this.convertTo24Hour(startTime)}`).toISOString();
    const time_slot_end = new Date(`${bookingDate}T${this.convertTo24Hour(endTime)}`).toISOString();

    const body = {
      first_name: this.selectedCustomer.first_name,
      last_name: this.selectedCustomer.last_name || '',
      contact_info: this.selectedCustomer.contact_info || '',
      guests: this.selectedCustomer.guests,
      notes: this.selectedCustomer.notes || '',
      booking_date: bookingDate,
      time_slot_start,
      time_slot_end,
    };

    if (!this.selectedCustomer._id) return;

    this.auth.patch(`waitlist/update?waitlist_id=${this.selectedCustomer._id}`, body).subscribe({
      next: () => {
        Swal.fire({
          position: 'top',
          icon: 'success',
          text: 'Waitlist updated successfully!',
          timer: 3000,
          showConfirmButton: false,
          toast: true,
        });

        this.selectedCustomer = null;
        this.selectedTable = null;
        this.selectedSlot = null;
        this.getWaitlist();

        const modalEl = document.getElementById('editModal');
        if (modalEl) bootstrap.Modal.getInstance(modalEl)?.hide();
      },
    });
  }

  onSaveNewCustomer() {
    if (!this.newCustomer.first_name || !this.newCustomer.contact_info) {
      Swal.fire('Error', 'First name and phone number are required', 'error');
      return;
    }
    if (!this.restaurantId) return;
    const guestCount = Number(this.newCustomer.guests);
    this.auth.post(`waitlist/add?restaurant_id=${this.restaurantId}`, this.newCustomer).subscribe({
      next: (res: any) => {
        Swal.fire({
          position: 'top',
          icon: 'success',
          text: res.message,
          timer: 3000,
          showConfirmButton: false,
          toast: true,
        });

        const modalEl = document.getElementById('addLocationModal');
        if (modalEl) bootstrap.Modal.getInstance(modalEl)?.hide();

        this.waitlist.unshift(res.data);
        this.filteredWaitlist.unshift(res.data);

        this.newCustomer = {
          first_name: '',
          last_name: '',
          contact_info: '',
          email: '',
          guests: '',
          notes: '',
          booking_date: this.selectedDate
        };
      },
    });
  }

  openDeleteModal(customer: Customer) {
  this.selectedToDelete = customer;
  const modalEl = document.getElementById('deleteRestaurantModal');
  if (modalEl) {
    const modal = new bootstrap.Modal(modalEl);
    modal.show();
  }
}

confirmDelete() {
  if (!this.selectedToDelete || !this.selectedToDelete._id || !this.restaurantId) return;

  this.auth.del(`waitlist/delete?waitlist_id=${this.selectedToDelete._id}`).subscribe({
    next: () => {
      Swal.fire({
        icon: 'success',
        position: 'top',
        text: 'Waitlist entry deleted successfully!',
        timer: 3000,
        showConfirmButton: false,
        toast: true,
      });

      this.waitlist = this.waitlist.filter(c => c._id !== this.selectedToDelete!._id);
      this.filteredWaitlist = this.filteredWaitlist.filter(c => c._id !== this.selectedToDelete!._id);

      const modalEl = document.getElementById('deleteRestaurantModal');
      if (modalEl) bootstrap.Modal.getInstance(modalEl)?.hide();

      this.selectedToDelete = null;
    },
  });
}
}