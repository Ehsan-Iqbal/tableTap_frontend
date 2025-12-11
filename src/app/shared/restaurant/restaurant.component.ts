import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { AuthService } from '../../auth/auth.service';
import { GoogleMapsModule } from '@angular/google-maps';
import Swal from 'sweetalert2';

declare var bootstrap: any;

@Component({
  selector: 'app-restaurant',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, GoogleMapsModule],
  templateUrl: './restaurant.component.html',
  styleUrls: ['./restaurant.component.scss'],
})
export class RestaurantComponent implements OnInit {
  cards: any[] = [];
  selectedCard: any = null;

  restaurantForm: FormGroup;
  selectedFiles: { [key: string]: File } = {};

  previewLogo: string | ArrayBuffer | null = 'images/restaurent-small.webp';
  previewBcg: string | ArrayBuffer | null = 'images/location-dish.jpg';

  selectedRestaurantId: string | null = null;

  constructor(private fb: FormBuilder, private authService: AuthService) {
    this.restaurantForm = this.fb.group({
      name: [''],
      phone: [''],
      address: [''],
      city: [''],
      state: [''],
      zip: [''],
      restaurant_bcg_img: [null],
      restaurant_logo: [null],
    });
  }

  ngOnInit(): void {
    this.getRestaurants();
  }

  openDeleteModal(card: any) {
    this.selectedRestaurantId = card.id;
    const modalEl: any = document.getElementById('deleteRestaurantModal');
    const modal = new bootstrap.Modal(modalEl);
    modal.show();
  }

  confirmDelete() {
    if (!this.selectedRestaurantId) return;
    this.authService
      .del(`restaurant/delete?restaurant_id=${this.selectedRestaurantId}`)
      .subscribe({
        next: (res) => {
          Swal.fire({
            position: 'top',
            icon: 'success',
            title: res.message,
            showConfirmButton: false,
            timer: 3000,
            toast: true,
          });
          this.cards = this.cards.filter(
            (c) => c.id !== this.selectedRestaurantId
          );
          this.selectedRestaurantId = null;
          const modalEl: any = document.getElementById('deleteRestaurantModal');
          const modal = bootstrap.Modal.getInstance(modalEl);
          modal?.hide();
        },
      });
  }

  getRestaurants() {
    this.authService.get('restaurant/list').subscribe({
      next: (res) => {
        if (res.status === 200 && res.data?.restaurant_list) {
          this.cards = res.data.restaurant_list.map((r: any) => ({
            id: r._id,
            name: r.title,
            location: r.city + ', ' + r.state,
            phone: r.contact_info,
            address: r.address,
            city: r.city,
            state: r.state,
            zipCode: r.zip_code,
            image: r.restaurant_bcg_img
              ? this.authService.getapi() + r.restaurant_bcg_img
              : '',
            logo: r.restaurant_logo
              ? this.authService.getapi() + r.restaurant_logo
              : '',
          }));
        }
      },
      error: (err) => {
        Swal.fire({
          position: 'top',
          icon: 'error',
          title: err.error?.message,
          showConfirmButton: false,
          timer: 3000,
          toast: true,
        });
      },
    });
  }

  onFileSelect(event: any, field: string) {
    if (event.target.files.length > 0) {
      const file = event.target.files[0];
      this.selectedFiles[field] = file;
      const reader = new FileReader();
      reader.onload = () => {
        if (field === 'restaurant_logo') this.previewLogo = reader.result;
        else if (field === 'restaurant_bcg_img')
          this.previewBcg = reader.result;
      };
      reader.readAsDataURL(file);
      this.restaurantForm.patchValue({ [field]: file });
    }
  }

  openAddModal() {
    this.restaurantForm.reset();
    this.previewLogo = 'images/restaurent-small.webp';
    this.previewBcg = 'images/location-dish.jpg';
    this.selectedFiles = {};

    const modalEl: any = document.getElementById('addLocationModal');
    const modal = new bootstrap.Modal(modalEl);
    modal.show();
  }

  openViewModal(card: any) {
    this.selectedCard = card;
    const modalEl: any = document.getElementById('viewModal');
    const modal = new bootstrap.Modal(modalEl);
    modal.show();
  }

  openEditModal(card: any) {
    this.selectedRestaurantId = card.id;
    this.restaurantForm.patchValue({
      name: card.name,
      phone: card.phone,
      address: card.address || '',
      city: card.city || '',
      state: card.state || '',
      zip: card.zipCode || '',
    });
    this.previewLogo = card.logo;
    this.previewBcg = card.image;
    const modalEl: any = document.getElementById('editModal');
    const modal = new bootstrap.Modal(modalEl);
    modal.show();
  }

  onEditSubmit() {
    if (this.restaurantForm.invalid || !this.selectedRestaurantId) return;
    const formData = this.buildFormData();
    this.authService
      .patch(
        `restaurant/update?restaurant_id=${this.selectedRestaurantId}`,
        formData
      )
      .subscribe({
        next: (res) => {
          Swal.fire({
            position: 'top',
            icon: 'success',
            title: res.message,
            showConfirmButton: false,
            timer: 3000,
            toast: true,
          });
          this.cards = this.cards.map((c: any) =>
            c.id === this.selectedRestaurantId
              ? {
                  ...c,
                  name: this.restaurantForm.get('name')?.value,
                  phone: this.restaurantForm.get('phone')?.value,
                  location:
                    this.restaurantForm.get('city')?.value +
                    ', ' +
                    this.restaurantForm.get('state')?.value,
                  image: this.previewBcg as string,
                  logo: this.previewLogo as string,
                }
              : c
          );
          const modalEl: any = document.getElementById('editModal');
          const modal = bootstrap.Modal.getInstance(modalEl);
          modal?.hide();
        },
        error: (err) => {
          Swal.fire({
            position: 'top',
            icon: 'error',
            title: err.error?.message,
            showConfirmButton: false,
            toast: true,
            timer: 3000,
          });
        },
      });
  }

  onSubmit() {
    if (this.restaurantForm.invalid) return;
    const formData = this.buildFormData();
    this.authService.post(`restaurant/add`, formData).subscribe({
      next: (res) => {
        Swal.fire({
          position: 'top',
          icon: 'success',
          title: res.message,
          showConfirmButton: false,
          timer: 3000,
          toast: true,
        });
        const newCard: any = {
          id: res.data._id,
          name: this.restaurantForm.get('name')?.value,
          location:
            this.restaurantForm.get('city')?.value +
            ', ' +
            this.restaurantForm.get('state')?.value,
          phone: this.restaurantForm.get('phone')?.value,
          image: this.previewBcg as string,
          logo: this.previewLogo as string,
        };
        this.cards.push(newCard);
        this.restaurantForm.reset();
        this.previewLogo = 'images/restaurent-small.webp';
        this.previewBcg = 'images/location-dish.jpg';
        this.selectedFiles = {};
        const modalEl: any = document.getElementById('addLocationModal');
        const modal = bootstrap.Modal.getInstance(modalEl);
        modal?.hide();
      },
      error: (err) => {
        Swal.fire({
          position: 'top',
          icon: 'error',
          title: err.error?.message,
          showConfirmButton: false,
          timer: 3000,
          toast: true,
        });
      },
    });
  }

  private buildFormData(): FormData {
    const formData = new FormData();
    formData.append('title', this.restaurantForm.get('name')?.value);
    formData.append('contact_info', this.restaurantForm.get('phone')?.value);
    formData.append('address', this.restaurantForm.get('address')?.value);
    formData.append('city', this.restaurantForm.get('city')?.value);
    formData.append('state', this.restaurantForm.get('state')?.value);
    formData.append('zip_code', this.restaurantForm.get('zip')?.value);
    if (this.selectedFiles['restaurant_logo']) {
      formData.append('restaurant_logo', this.selectedFiles['restaurant_logo']);
    }
    if (this.selectedFiles['restaurant_bcg_img']) {
      formData.append(
        'restaurant_bcg_img',
        this.selectedFiles['restaurant_bcg_img']
      );
    }
    return formData;
  }
}