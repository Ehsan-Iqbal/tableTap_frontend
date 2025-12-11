import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../auth/auth.service';
import Swal from 'sweetalert2';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

@Component({
  selector: 'app-customer',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './customer.component.html',
  styleUrl: './customer.component.scss',
})
export class CustomerComponent implements OnInit {
  reservations: any[] = [];
  allReservations: any[] = [];
  restaurantId: string = '';
  totalReservations: number = 0;

  constructor(private auth: AuthService) {}

  ngOnInit(): void {
    const storedRestaurantId = localStorage.getItem('selectedRestaurantId');
    if (storedRestaurantId) {
      this.restaurantId = storedRestaurantId;
      this.loadReservations();
    }
  }

  loadReservations(page: number = 1, limit: number = 10) {
    if (!this.restaurantId) return;

    this.auth
      .get(
        `reservation/list?restaurant_id=${this.restaurantId}&page=${page}&limit=${limit}`
      )
      .subscribe({
        next: (res: any) => {
          this.reservations = res.data.available_reservations || [];
          this.allReservations = [...this.reservations];
          this.totalReservations = res.data.total || 0;
          this.auth.setTotalReservations(this.totalReservations);
        },
        error: (err) => {
          Swal.fire({
            icon: 'error',
            position: 'top',
            title: err.error?.message,
            timer: 3000,
            showConfirmButton: false,
            toast: true,
          });
        },
      });
  }

  onSearch(event: any) {
    const query = event.target.value.toLowerCase();
    if (!query) {
      this.reservations = [...this.allReservations];
      return;
    }
    this.reservations = this.allReservations.filter(
      (res) =>
        (res.first_name && res.first_name.toLowerCase().includes(query)) ||
        (res.last_name && res.last_name.toLowerCase().includes(query)) ||
        (res.email && res.email.toLowerCase().includes(query)) ||
        (res.contact_info && res.contact_info.toLowerCase().includes(query))
    );
  }

  exportToPDF() {
    const doc = new jsPDF();
    doc.text('Customer List', 14, 10);

    autoTable(doc, {
      head: [['First Name', 'Last Name', 'Email', 'Phone']],
      body: this.reservations.map((res) => [
        res.first_name,
        res.last_name,
        res.email,
        res.contact_info,
      ]),
    });

    Swal.fire({
      toast: true,
      position: 'top',
      title: 'Downloading started...',
      showConfirmButton: false,
      timer: 3000,
    });

    doc.save(`customersList.pdf`);
  }
}
