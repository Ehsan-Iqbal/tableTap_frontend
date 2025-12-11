import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Component, ElementRef, OnInit } from '@angular/core';
import { AuthService } from '../../auth/auth.service';
import { QRCodeModule } from 'angularx-qrcode';

import Swal from 'sweetalert2';

declare var bootstrap: any;

@Component({
  selector: 'app-tables',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, QRCodeModule],
  templateUrl: './tables.component.html',
  styleUrls: ['./tables.component.scss'],
})
export class TablesComponent implements OnInit {
  restaurantId: string = '';
  waiters: any[] = [];
  tables: any[] = [];

  title: string = '';
  capacity: number | null = null;
  description: string = '';
  selectedWaiterId: string = '';

  editTableId: string = '';
  editTitle: string = '';
  editCapacity: number | null = null;
  editDescription: string = '';
  editWaiterId: string = '';

  tableToDeleteId: string = '';
  tableToDeleteTitle: string = '';
  qrValue: string = '';

  constructor(private authService: AuthService, private el: ElementRef) {}

  ngOnInit(): void {
    this.restaurantId = localStorage.getItem('selectedRestaurantId') || '';
    this.loadTables();
    this.loadWaiters();
  }

  loadTables() {
    if (!this.restaurantId) return;

    this.authService
      .get(`table/list?restaurant_id=${this.restaurantId}`)
      .subscribe({
        next: (res: any) => {
          this.tables = res.data?.tables_list || [];
          localStorage.setItem('totalTables', this.tables.length.toString());
        },
        error: (err) => {
          Swal.fire({
            position: 'top',
            icon: 'error',
            text: err.error?.message,
            timer: 3000,
            showConfirmButton: true,
            toast: true,
          });
        },
      });
  }

  loadWaiters() {
    if (!this.restaurantId) return;

    this.authService
      .get(
        `table/waiter/list?restaurant_id=${this.restaurantId}&role_key=waiter`
      )
      .subscribe({
        next: (res: any) => {
          this.waiters = res.data?.waiters || [];
        },
        error: (err) => {
          Swal.fire({
            position: 'top',
            icon: 'error',
            text: err.error?.message,
            timer: 3000,
            showConfirmButton: true,
            toast: true,
          });
        },
      });
  }

  saveTable() {
    if (!this.title || !this.capacity || !this.selectedWaiterId) {
      return;
    }

    const body = {
      title: this.title,
      capacity: this.capacity,
      description: this.description,
    };
    if (this.capacity < 1) {
      return;
    }

    const url = `table/add?waiter_id=${this.selectedWaiterId}&restaurant_id=${this.restaurantId}`;
    this.authService.post(url, body).subscribe({
      next: (res: any) => {
        Swal.fire({
          icon: 'success',
          position: 'top',
          text: res.message,
          timer: 3000,
          showConfirmButton: false,
          toast: true,
        });

        this.title = '';
        this.capacity = null;
        this.description = '';
        this.selectedWaiterId = '';

        const modalEl = this.el.nativeElement.querySelector('#addModal');
        const modal = bootstrap.Modal.getInstance(modalEl);
        modal?.hide();

        this.loadTables();
      },
      error: (err) => {
        Swal.fire({
          icon: 'error',
          position: 'top',
          text: err.error?.message,
          timer: 3000,
          showConfirmButton: true,
          toast: true,
        });
      },
    });
  }

  openEditModal(table: any) {
    this.editTableId = table._id;
    this.editTitle = table.title;
    this.editCapacity = table.capacity;
    this.editDescription = table.description;
    this.editWaiterId = table.waiter_id;

    const modalEl = this.el.nativeElement.querySelector('#editModal');
    const modal = new bootstrap.Modal(modalEl);
    modal.show();
  }

  updateTable() {
    if (
      !this.editTableId ||
      !this.editTitle ||
      !this.editCapacity ||
      !this.editWaiterId
    ) {
      Swal.fire({
        icon: 'warning',
        position: 'top',
        text: 'Please fill all required fields',
        timer: 3000,
        showConfirmButton: false,
        toast: true,
      });
      return;
    }

    const body = {
      title: this.editTitle,
      capacity: this.editCapacity,
      description: this.editDescription,
    };

    const url = `table/update?table_id=${this.editTableId}&restaurant_id=${this.restaurantId}&waiter_id=${this.editWaiterId}`;
    this.authService.patch(url, body).subscribe({
      next: (res: any) => {
        Swal.fire({
          position: 'top',
          toast: true,
          icon: 'success',
          text: res.message,
          timer: 3000,
          showConfirmButton: false,
        });

        this.loadTables();

        const modalEl = this.el.nativeElement.querySelector('#editModal');
        const modal = bootstrap.Modal.getInstance(modalEl);
        modal?.hide();
      },
      error: (err) => {
        Swal.fire({
          icon: 'error',
          position: 'top',
          text: err.error?.message,
          timer: 3000,
          showConfirmButton: true,
          toast: true,
        });
      },
    });
  }

  setTableToDelete(tableId: string, title: string) {
    this.tableToDeleteId = tableId;
    this.tableToDeleteTitle = title;
  }

  deleteTable() {
    if (!this.tableToDeleteId) return;

    const url = `table/delete?table_id=${this.tableToDeleteId}`;
    this.authService.del(url).subscribe({
      next: (res: any) => {
        Swal.fire({
          icon: 'success',
          position: 'top',
          text: res.message,
          timer: 3000,
          showConfirmButton: false,
          toast: true,
        });

        this.tables = this.tables.filter((t) => t._id !== this.tableToDeleteId);

        const modalEl = this.el.nativeElement.querySelector(
          '#deleteRestaurantModal'
        );
        const modal = bootstrap.Modal.getInstance(modalEl);
        modal?.hide();
      },
      error: (err) => {
        Swal.fire({
          icon: 'error',
          position: 'top',
          text: err.error?.message,
          timer: 3000,
          showConfirmButton: true,
          toast: true,
        });
      },
    });
  }

  openViewModal(table: any) {
    const baseUrl = window.location.origin;
    this.qrValue = `https://1cade44ab5e6.ngrok-free.app/service?table_id=${table._id}`;

    const modalEl = this.el.nativeElement.querySelector('#viewModal');
    const modal = new bootstrap.Modal(modalEl);
    modal.show();
  }
}
