import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../auth/auth.service';
import Swal from 'sweetalert2';
import { Router } from '@angular/router';

@Component({
  selector: 'app-reservations',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './reservations.component.html',
  styleUrl: './reservations.component.scss',
})
export class ReservationsComponent implements OnInit {
  reservationForm: FormGroup;
  availableTables: any[] = [];
  restaurantId: string = '';
  selectedTable: any = null;
  selectedSlot: string | null = null;
  activeTab: string = 'explore';
  reservations: any[] = [];
  allReservations: any[] = [];
  reservationToDelete: any = null;
  exploreReservationsList: any[] = [];
  upcomingReservationsList: any[] = [];
  editingReservation: any = null;
  viewReservation: any = null;

  selectedReservations: { tableId: string; slot: string }[] = [];

  cards = [
    { icon: 'ri-restaurant-line', label: 'Table', value: 'Royal Corner' },
    { icon: 'ri-calendar-line', label: 'Date', value: 'Wed, 04 July' },
    { icon: 'ri-time-line', label: 'Time', value: '7:30 PM' },
  ];

  timeSlots: string[] = [
    '17:00-17:30',
    '17:30-18:00',
    '18:00-18:30',
    '18:30-19:00',
    '19:00-19:30',
    '19:30-20:00',
    '20:00-20:30',
    '20:30-21:00',
    '21:00-21:30',
    '21:30-22:00',
    '22:00-22:30',
    '22:30-23:00',
    '23:00-23:30',
    '23:30-00:00',
  ];

  @ViewChild('closeNextModal') closeNextModal!:ElementRef;
  @ViewChild('closesaveModal') closesaveModal!:ElementRef;

  constructor(
    private router: Router,
    private fb: FormBuilder,
    private auth: AuthService
  ) {
    this.reservationForm = this.fb.group({
      firstname: ['', Validators.required],
      lastname: [''],
      phone: ['', Validators.required],
      // email: ['', [this.gmailValidator]],
      email: [
        '',
        [
          Validators.required,
          Validators.email,
          Validators.pattern(
            '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$'
          ),
        ],
      ],
      guests: ['', Validators.required],
      date: ['', Validators.required],
      notes: [''],
    });
  }

  ngOnInit(): void {
    const storedRestaurantId = localStorage.getItem('selectedRestaurantId');
    if (storedRestaurantId) {
      this.restaurantId = storedRestaurantId;
    }

    const storedTab = localStorage.getItem('activeTab');
    if (storedTab) {
      this.activeTab = storedTab;
    }

    if (this.activeTab === 'explore') {
      this.exploreReservations();
    } else if (this.activeTab === 'upcoming') {
      this.upcomingReservations();
    }
  }

  gmailValidator(control: any) {
    const email = control.value;
    if (!email) return null;
    const pattern = /^[a-zA-Z0-9._%+-]+@gmail\.com$/;
    return pattern.test(email) ? null : { gmail: true };
  }

  setActive(tab: string) {
    this.activeTab = tab;
    localStorage.setItem('activeTab', tab);

    if (tab === 'explore') {
      this.exploreReservations();
    } else if (tab === 'upcoming') {
      this.upcomingReservations();
    }
  }

  onSearch(event: any) {
    const query = event.target.value.toLowerCase();

    if (!query) {
      this.reservations = [...this.allReservations];
      return;
    }

    this.reservations = this.allReservations.filter(
      (res) =>
        res.name.toLowerCase().includes(query) ||
        res.phone.toLowerCase().includes(query) ||
        (res.email && res.email.toLowerCase().includes(query)) ||
        (res.table && res.table.toLowerCase().includes(query))
    );
  }

  exploreReservations(date?: string) {
    if (!this.restaurantId) return;
    let url = `reservation/explored?restaurant_id=${this.restaurantId}`;
    if (date) {
      const isoDate = new Date(date).toISOString();
      url += `&date=${isoDate}`;
    }
    this.auth.get(url).subscribe({
      next: (res: any) => {
        const mapped = (res.data || []).map((item: any) => ({
          _id: item._id,
          name: `${item.first_name} ${item.last_name || ''}`.trim(),
          phone: item.contact_info,
          email: item.email,
          guest: item.guests,
          table: item.table || '',
          date: new Date(item.booking_date).toLocaleDateString(),
          time: `${new Date(item.time_slot_start).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          })} - ${new Date(item.time_slot_end).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          })}`,
        }));
        this.allReservations = mapped;
        this.reservations = mapped;
      },
      error: (err) => {
        Swal.fire({
          icon: 'error',
          toast: true,
          position: 'top',
          text: err.error?.message,
          timer: 3000,
          showConfirmButton: false,
        });
      },
    });
  }

  upcomingReservations(date?: string) {
    if (!this.restaurantId) return;
    let url = `reservation/upcoming?restaurant_id=${this.restaurantId}`;
    if (date) {
      const isoDate = new Date(date).toISOString();
      url += `&date=${isoDate}`;
    }

    this.auth.get(url).subscribe({
      next: (res: any) => {
        const mapped = (res.data || []).map((item: any) => ({
          _id: item._id,
          name: `${item.first_name} ${item.last_name || ''}`.trim(),
          phone: item.contact_info,
          email: item.email,
          guest: item.guests,
          table: item.table?.title || '',
          date: new Date(item.booking_date).toLocaleDateString(),
          time: `${new Date(item.time_slot_start).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          })} - ${new Date(item.time_slot_end).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          })}`,
        }));
        this.allReservations = mapped;
        this.reservations = mapped;
        this.upcomingReservationsList = mapped;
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

  onDateChange(event: any) {
    const selectedDate = event.target.value;

    if (this.activeTab === 'explore') {
      this.exploreReservations(selectedDate || undefined);
    } else if (this.activeTab === 'upcoming') {
      this.upcomingReservations(selectedDate || undefined);
    }
  }

  get f() {
    return this.reservationForm.controls;
  }

  formatTo12Hour(time: string): string {
    const [hour, minute] = time.split(':').map(Number);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const hour12 = hour % 12 || 12;
    return `${hour12}:${minute.toString().padStart(2, '0')} ${ampm}`;
  }

  get displayTimeSlots() {
    return this.timeSlots.map((slot) => {
      const [start, end] = slot.split('-');
      return `${this.formatTo12Hour(start)} - ${this.formatTo12Hour(end)}`;
    });
  }

  onNext() {
    if (!this.reservationForm.valid) {
      this.reservationForm.markAllAsTouched();
      return;
    }

    if (!this.restaurantId) return;

    const guests = this.reservationForm.value.guests;
    if (guests < 1) {
    }
    this.auth
      .get(
        `reservation/guests?restaurant_id=${this.restaurantId}&guests=${guests}`
      )
      .subscribe({
        next: (res: any) => {
          this.availableTables = res.data || [];
          const nextModal = document.getElementById('nextModal');
          if (nextModal) {
            new (window as any).bootstrap.Modal(nextModal).show();
          }
        },
      });
  }

  selectTable(table: any) {
    this.selectedTable = table;
    this.selectedSlot = null;
  }

  selectSlot(slot: string) {
    if (!this.selectedTable) return;

    const alreadySelected = this.selectedReservations.find(
      (r) => r.slot === slot && r.tableId !== this.selectedTable._id
    );

    if (alreadySelected) {
      Swal.fire({
        position: 'top',
        title: 'This time slot is already reserved!',
        toast: true,
        icon: 'warning',
        timer: 3000,
        showConfirmButton: false,
      });
      return;
    }

    this.selectedSlot = slot;
    this.selectedReservations = this.selectedReservations.filter(
      (r) => r.tableId !== this.selectedTable._id
    );

    this.selectedReservations.push({
      tableId: this.selectedTable._id,
      slot: slot,
    });
  }

  isSlotDisabled(slot: string): boolean {
    return this.selectedReservations.some(
      (r) => r.slot === slot && r.tableId !== this.selectedTable?._id
    );
  }

  onSave() {
    if (!this.selectedTable || !this.selectedSlot) {
      return;
    }

    const { firstname, lastname, phone, email, guests, date, notes } =
      this.reservationForm.value;

    const [time_slot_start, time_slot_end] = this.selectedSlot.split('-');

    const startDateTime = new Date(`${date}T${time_slot_start}:00`);
    const endDateTime = new Date(`${date}T${time_slot_end}:00`);

    const body = {
      first_name: firstname,
      last_name: lastname,
      contact_info: phone,
      email,
      guests,
      booking_date: new Date(date).toISOString(),
      time_slot_start: startDateTime.toISOString(),
      time_slot_end: endDateTime.toISOString(),
      notes,
    };

    this.auth
      .post(
        `reservation/add?table_id=${this.selectedTable._id}&restaurant_id=${this.restaurantId}`,
        body
      )
      .subscribe({
        next: (res: any) => {
          if (res.status == 201) {
            this.reservations.unshift({
              name: `${firstname} ${lastname}`,
              phone,
              email,
              guest: guests,
              table: this.selectedTable.title,
              date,
              time: `${time_slot_start} - ${time_slot_end}`,
            });

            const nextModal = document.getElementById('nextModal');
            if (nextModal) {
              (window as any).bootstrap.Modal.getInstance(nextModal)?.hide();
            }
            const addModal = document.getElementById('addLocationModal');
            if (addModal) {
              (window as any).bootstrap.Modal.getInstance(addModal)?.hide();
            }
            this.reservationForm.reset();
            this.selectedTable = null;
            this.selectedSlot = null;

            Swal.fire({
              position: 'top',
              icon: 'success',
              text: res.message,
              timer: 3000,
              showConfirmButton: false,
              toast: true,
            });
          }
        },
        error: (err) => {
          Swal.fire({
            position: 'top',
            icon: 'error',
            text: err.error?.message,
            timer: 3000,
            showConfirmButton: false,
            toast: true,
          });
        },
      });
  }

  setReservationToDelete(reservation: any) {
    if (!reservation._id) {
    }
    this.reservationToDelete = reservation;
  }

  confirmDelete() {
    if (!this.reservationToDelete || !this.reservationToDelete._id) return;
    const reservationId = this.reservationToDelete._id;

    this.auth
      .del(`reservation/delete?reservation_id=${reservationId}`)
      .subscribe({
        next: (res: any) => {
          this.reservations = this.reservations.filter(
            (r) => r._id !== reservationId
          );

          this.allReservations = this.allReservations.filter(
            (r) => r._id !== reservationId
          );
          this.exploreReservationsList = this.exploreReservationsList.filter(
            (r) => r._id !== reservationId
          );
          this.upcomingReservationsList = this.upcomingReservationsList.filter(
            (r) => r._id !== reservationId
          );
          this.reservationToDelete = null;

          Swal.fire({
            position: 'top',
            icon: 'success',
            text: res?.message,
            timer: 3000,
            showConfirmButton: false,
            toast: true,
          });

          const modal = document.getElementById('deleteRestaurantModal');
          if (modal) {
            (window as any).bootstrap.Modal.getInstance(modal)?.hide();
          }
        },
      });
  }

  setReservationToEdit(reservation: any) {
    this.editingReservation = { ...reservation };

    const [firstName, ...lastNameArr] = reservation.name.split(' ');
    this.reservationForm.patchValue({
      firstname: firstName,
      lastname: lastNameArr.join(' ') || '',
      phone: reservation.phone,
      email: reservation.email,
      guests: reservation.guest,
      date: new Date(reservation.date).toISOString().substring(0, 10),
      notes: reservation.notes || '',
    });

    this.selectedTable =
      this.availableTables.find((t) => t.title === reservation.table) || null;

    if (reservation.time) {
      const [start, end] = reservation.time.split(' - ');
      const startHour = this.convertTo24Hour(start);
      const endHour = this.convertTo24Hour(end);
      this.selectedSlot = `${startHour}-${endHour}`;
    }
  }

  convertTo24Hour(time12h: string): string {
    const [time, modifier] = time12h.split(' ');
    let [hours, minutes] = time.split(':').map(Number);

    if (modifier === 'PM' && hours < 12) hours += 12;
    if (modifier === 'AM' && hours === 12) hours = 0;

    return `${hours.toString().padStart(2, '0')}:${minutes
      .toString()
      .padStart(2, '0')}`;
  }

  onNextOrUpdate() {
    if (!this.reservationForm.valid) {
      this.reservationForm.markAllAsTouched();
      return;
    }

    if (!this.restaurantId) return;

    const guests = this.reservationForm.value.guests;
    if (guests < 1) {
    }

    this.auth
      .get(
        `reservation/guests?restaurant_id=${this.restaurantId}&guests=${guests}`
      )
      .subscribe({
        next: (res: any) => {
          this.availableTables = res.data || [];

          const editModal = document.getElementById('editModal');
          if (editModal) {
            const modalInstance = (window as any).bootstrap.Modal.getInstance(
              editModal
            );
            if (modalInstance) modalInstance.hide();
          }

          const tablesModal = document.getElementById('availableTablesModal');
          if (tablesModal) {
            new (window as any).bootstrap.Modal(tablesModal).show();
          }
        },
      });
  }

  onSaveOrUpdate() {
    if (!this.selectedTable || !this.selectedSlot) {
      Swal.fire({
        position: 'top',
        icon: 'warning',
        text: 'Please select a table and time slot.',
        timer: 3000,
        showConfirmButton: false,
        toast: true,
      });
      return;
    }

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

    if (this.editingReservation && this.editingReservation._id) {
      const reservationId = this.editingReservation._id;
      const tableId = this.selectedTable._id;

      this.auth
        .patch(
          `reservation/update?reservation_id=${reservationId}&table_id=${tableId}`,
          body
        )
        .subscribe({
          next: (res: any) => {
            Swal.fire({
              icon: 'success',
              position: 'top',
              text: res.message,
              timer: 3000,
              showConfirmButton: false,
              toast: true,
            });
            
            const index = this.reservations.findIndex(
              (r) => r._id === reservationId
            );
            if (index !== -1) {
              this.reservations[index] = {
                _id: reservationId,
                name: `${body.first_name} ${body.last_name || ''}`,
                phone: body.contact_info,
                email: body.email,
                guest: body.guests,
                table: this.selectedTable.title,
                date: new Date(body.booking_date).toLocaleDateString(),
                time: `${new Date(body.time_slot_start).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })} - ${new Date(body.time_slot_end).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}`,
              };
            }

            this.closeNextModal.nativeElement.click();
            this.closesaveModal.nativeElement.click();

            this.editingReservation = null;
            this.selectedTable = null;
            this.selectedSlot = null;
            this.reservationForm.reset();
          },
          error: (err) => {
            Swal.fire({
              position: 'top',
              icon: 'error',
              text: err.error?.message,
              timer: 3000,
              showConfirmButton: false,
              toast: true,
            });
          },
        });
    } else {
      const tableId = this.selectedTable._id;

      this.auth
        .post(
          `reservation/add?table_id=${tableId}&restaurant_id=${this.restaurantId}`,
          body
        )
        .subscribe({
          next: (res: any) => {
            Swal.fire({
              icon: 'success',
              position: 'top',
              text: res.message,
              timer: 3000,
              showConfirmButton: false,
              toast: true,
            });

            const newReservation = {
              _id: res.data?._id || Math.random().toString(36).substr(2, 9),
              name: `${body.first_name} ${body.last_name || ''}`,
              phone: body.contact_info,
              email: body.email,
              guest: body.guests,
              table: this.selectedTable.title,
              date: new Date(body.booking_date).toLocaleDateString(),
              time: `${new Date(body.time_slot_start).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              })} - ${new Date(body.time_slot_end).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              })}`,
            };

            this.reservations.unshift(newReservation);
            this.allReservations.unshift(newReservation);

            this.selectedTable = null;
            this.selectedSlot = null;
            this.reservationForm.reset();
          },
          error: (err) => {
            Swal.fire({
              icon: 'error',
              position: 'top',
              text: err.error?.message,
              timer: 3000,
              showConfirmButton: false,
              toast: true,
            });
          },
        });
    }
  }

  openViewModal(reservationId: string) {
    this.auth
      .get(`reservation/details?reservation_id=${reservationId}`)
      .subscribe({
        next: (response: any) => {
          this.viewReservation = response.data;
          const viewModal = document.getElementById('viewModal');
          if (viewModal) {
            new (window as any).bootstrap.Modal(viewModal).show();
          }
        },
      });
  }
}
