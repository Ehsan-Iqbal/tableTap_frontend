import { SharedService } from './../../auth/shared.service';
import { CommonModule } from '@angular/common';
import { Component, ElementRef, OnInit } from '@angular/core';
import { AuthService } from '../../auth/auth.service';
import Swal from 'sweetalert2';
import { FormsModule } from '@angular/forms';

declare var bootstrap: any;

interface Staff {
  _id: string;
  first_name: string;
  last_name: string;
  email: string;
  status: boolean;
  role: { key: string; name: string };
  assign_tables_count?: number;
}

interface Restaurant {
  _id: string;
  name: string;
}

@Component({
  selector: 'app-staff',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './staff.component.html',
  styleUrls: ['./staff.component.scss'],
})
export class StaffComponent implements OnInit {
  firstName: string = '';
  lastName: string = '';
  email: string = '';
  password: string = '';
  showPassword: boolean = false;

  selectedRole: string = '';
  roles: string[] = ['Manager', 'Waiter'];

  selectedRestaurant: string = '';
  restaurants: Restaurant[] = [];

  reservations: Staff[] = [];
  filteredReservations: Staff[] = [];
  resturantId: any = '';

  searchTerm: string = '';

  selectedStaff: Staff = {
    _id: '',
    first_name: '',
    last_name: '',
    email: '',
    status: false,
    role: { key: '', name: '' },
    assign_tables_count: 0,
  };

  roleName: string = '';

  waiters: Staff[] = [];
  selectedWaiterId: string = '';

  constructor(
    private authService: AuthService,
    private el: ElementRef,
    private shared: SharedService
  ) {}

  ngOnInit() {
    this.resturantId = localStorage.getItem('selectedRestaurantId') as string;
    if (this.resturantId) {
      this.loadStaff();
    }

    this.shared.selectedRestaurant$.subscribe((id) => {
      if (id) {
        this.resturantId = id;
        this.loadStaff();
      }
    });
  }

  loadWaiters() {
    if (!this.resturantId) return;

    this.authService.getWaiters(this.resturantId).subscribe({
      next: (res: any) => {
        this.waiters = res.data || [];
      },
      error: (err) => {
        Swal.fire({
          icon: 'error',
          position: 'top',
          text: err.error?.message,
          showConfirmButton: true,
          timer: 3000,
          toast: true,
        });
      },
    });
  }

  openEditModal(staff: Staff) {
    this.selectedStaff = { ...staff };
    this.roleName = staff.role?.name || '';
    this.selectedRole = staff.role?.name || '';
  }

  openViewModal(staff: Staff) {
    this.selectedStaff = staff;
    this.roleName = staff.role?.name || '';
  }

  saveStaffChanges() {
    if (!this.selectedStaff) return;

    this.authService
      .patch(
        `staff/update?staff_id=${this.selectedStaff._id}&restaurant_id=${this.resturantId}`,
        {
          first_name: this.selectedStaff.first_name,
          last_name: this.selectedStaff.last_name,
          email: this.selectedStaff.email,
          role: this.selectedStaff.role?.key,
          status: this.selectedStaff.status === true ? 'true' : 'false',
        }
      )
      .subscribe({
        next: (res: any) => {
          const index = this.reservations.findIndex(
            (s) => s._id === this.selectedStaff?._id
          );
          if (index > -1 && this.selectedStaff) {
            this.reservations[index] = { ...this.selectedStaff };
          }

          this.filterStaff();

          const modalEl = this.el.nativeElement.querySelector('#editModal');
          const modal = bootstrap.Modal.getInstance(modalEl);
          modal?.hide();
        },
      });
  }

  toggleStaffStatus(newStatus: boolean, id: string) {
    const body = { status: newStatus };

    this.authService
      .patch(
        `staff/update?staff_id=${id}&restaurant_id=${this.resturantId}`,
        body
      )
      .subscribe({
        next: () => {
          const staffIndex = this.reservations.findIndex((s) => s._id === id);
          if (staffIndex > -1) {
            this.reservations[staffIndex].status = newStatus;
          }
          this.filterStaff();
        },
        error: (err) => {
          const staffIndex = this.reservations.findIndex((s) => s._id === id);
          if (staffIndex > -1) {
            this.reservations[staffIndex].status = !newStatus;
          }
          this.filterStaff();
        },
      });
  }

  togglePassword() {
    this.showPassword = !this.showPassword;
  }

  setRole(role: string) {
    this.selectedRole = role;
    this.roleName = role;
    if (this.selectedStaff) {
      this.selectedStaff.role = { key: role.toLowerCase(), name: role };
    }
  }
  loadRestaurants() {
    this.authService
      .get(`restaurant/list?restaurant_id=${this.resturantId.trim()}`)
      .subscribe({
        next: (res: any) => {
          this.restaurants = res.data || [];
          if (this.restaurants.length) {
            this.selectedRestaurant = this.restaurants[0]._id;
            this.loadStaff();
          }
        },
        error: (err) => {
          Swal.fire({
            position: 'top',
            icon: 'error',
            text: err.error?.message,
            showConfirmButton: true,
            toast: true,
            timer: 3000,
          });
        },
      });
  }
  loadStaff() {
    if (!this.resturantId) return;

    this.authService
      .get(`staff/list?restaurant_id=${this.resturantId}`)
      .subscribe({
        next: (res: any) => {
          const staffList = res.data?.staff || [];

          this.reservations = staffList.map((staff: any) => ({
            _id: staff._id,
            first_name: staff.first_name,
            last_name: staff.last_name,
            email: staff.email,
            status: staff.status,
            role: staff.role
              ? staff.role
              : { key: staff.role_id, name: 'Staff' },
            assign_tables_count: staff.assign_tables_count || 0,
          }));

          this.filteredReservations = [...this.reservations];
        },
        error: (err) => {
          Swal.fire({
            position: 'top',
            icon: 'error',
            text: err.error?.message,
            showConfirmButton: true,
            timer: 3000,
            toast: true,
          });
        },
      });
  }
  filterStaff() {
    const term = this.searchTerm.toLowerCase();
    this.filteredReservations = this.reservations.filter(
      (staff) =>
        staff.first_name.toLowerCase().includes(term) ||
        staff.last_name.toLowerCase().includes(term) ||
        staff.email.toLowerCase().includes(term)
    );
  }

  validateEmail(email: string): boolean {
    if (!email) return false;
    const pattern = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
    return pattern.test(email);
  }

  addStaff() {
    if (
      !this.firstName ||
      !this.email ||
      !this.password ||
      !this.selectedRole
    ) {
      Swal.fire({
        position: 'top',
        icon: 'warning',
        text: 'Please fill all required fields',
        toast: true,
        timer: 3000,
        showConfirmButton: false,
      });
      return;
    }

    if (this.password.length < 6) {
      Swal.fire({
        position: 'top',
        icon: 'warning',
        text: 'Password must be at least 6 characters long',
        toast: true,
        timer: 3000,
        showConfirmButton: false,
      });
      return;
    }

    const roleMap: { [key: string]: string } = {
      Manager: 'manager',
      Waiter: 'waiter',
    };
    const role = roleMap[this.selectedRole];

    const body = {
      first_name: this.firstName,
      last_name: this.lastName,
      email: this.email,
      password: this.password,
      role: role.toLowerCase(),
    };

    this.authService
      .post(`staff/add?restaurant_id=${this.resturantId}`, body)
      .subscribe({
        next: (res: any) => {
          Swal.fire({
            position: 'top',
            icon: 'success',
            text: res.message,
            showConfirmButton: false,
            toast: true,
            timer: 3000,
          });

          const newStaff: Staff = {
            _id: res.data?._id || Math.random().toString(),
            first_name: this.firstName,
            last_name: this.lastName,
            email: this.email,
            status: true,
            role: { key: role, name: this.selectedRole },
            assign_tables_count: res.data?.assign_tables_count,
          };

          this.reservations.push(newStaff);
          this.filterStaff();

          this.firstName = '';
          this.lastName = '';
          this.email = '';
          this.password = '';
          this.selectedRole = '';

          const modalEl = this.el.nativeElement.querySelector('#addModal');
          const modal = bootstrap.Modal.getInstance(modalEl);
          modal?.hide();
        },
        error: (err) => {
          Swal.fire({
            position: 'top',
            icon: 'error',
            text: err.error?.message,
            showConfirmButton: true,
            toast: true,
            timer: 3000,
          });
        },
      });
  }
}
