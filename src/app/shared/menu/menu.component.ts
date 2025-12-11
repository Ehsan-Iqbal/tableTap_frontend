import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { AuthService } from '../../auth/auth.service';
import { SharedService } from '../../auth/shared.service';
import Swal from 'sweetalert2';

declare var bootstrap: any;

@Component({
  selector: 'app-menu',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './menu.component.html',
  styleUrls: ['./menu.component.scss'],
})
export class MenuComponent implements OnInit {
  searchTerm: string = '';
  categories: any[] = [];
  menuItems: any[] = [];
  restaurantId: string = '';

  menuTitle: string = '';
  categoryId: string = '';
  price: number | null = null;
  salePrice: number | null = null;
  description: string = '';

  menuSelectedFile: File | null = null;
  menuPreview: string = '';

  variants: any[] = [];

  constructor(
    public authService: AuthService,
    private sharedService: SharedService
  ) {}

  get filteredMenuItems() {
    if (!this.searchTerm.trim()) {
      return this.menuItems;
    }
    return this.menuItems.filter((item) =>
      (item.menu_title || '')
        .toLowerCase()
        .includes(this.searchTerm.toLowerCase())
    );
  }
  openModal(id: string) {
    const modalEl = document.getElementById(id);
    if (modalEl) {
      const modal = new bootstrap.Modal(modalEl);
      modal.show();
    }
  }
  submitCategory(form: NgForm) {
    if (!form.valid) return;

    const formData = new FormData();
    formData.append('title', form.value.title);

    if (this.menuSelectedFile) {
      formData.append('category_img', this.menuSelectedFile);
    }

    this.authService
      .post(`category/add/?restaurant_id=${this.restaurantId}`, formData)
      .subscribe({
        next: (res: any) => {
          Swal.fire({
            position: 'top',
            icon: 'success',
            title: res.message,
            showConfirmButton: false,
            timer: 3000,
            toast: true,
          });
          form.resetForm();
          this.menuSelectedFile = null;
          this.menuPreview = 'images/location-dish.jpg';
          this.loadCategories();

          const modalEl: any = document.getElementById('menuModal');
          const modal = bootstrap.Modal.getInstance(modalEl);
          modal?.hide();
        },
        error: (err: any) => {
          Swal.fire({
            position: 'top',
            icon: 'error',
            title: err.error?.message,
            showConfirmButton: true,
            timer: 3000,
            toast: true,
          });
        },
      });
  }

  ngOnInit(): void {
    this.sharedService.categories$.subscribe((cats) => {
      this.categories = cats;
    });

    this.restaurantId = localStorage.getItem('selectedRestaurantId') || '';
    if (this.restaurantId && this.categories.length === 0) {
      this.loadCategories();
    }
    this.loadMenus();
  }

  loadCategories(): void {
    this.authService
      .get(`category/list?restaurant_id=${this.restaurantId}`)
      .subscribe({
        next: (res: any) => {
          this.categories = res.data?.category_list || [];
        },
        error: (err) => console.error('Error fetching categories:', err),
      });
  }

  loadMenus(): void {
    this.authService
      .get(`menu/list?restaurant_id=${this.restaurantId}`)
      .subscribe({
        next: (res: any) => {
          this.menuItems = res.data?.menu_list || [];
        },
        error: (err) => console.error('Error fetching menus:', err),
      });
  }

  onFileSelected(event: any) {
    if (event.target.files && event.target.files.length > 0) {
      this.menuSelectedFile = event.target.files[0];

      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.menuPreview = e.target?.result as string;
      };

      reader.readAsDataURL(this.menuSelectedFile!);
    }
  }

  addVariant() {
    this.variants.push({
      variant_title: '',
      variant_price: null,
      variant_sale_price: null,
    });
  }

  removeVariant(index: number) {
    this.variants.splice(index, 1);
  }
  validateSalePrice(): boolean {
    if (this.salePrice !== null && this.salePrice < 1) {
      return false;
    }
    return true;
  }

  submitMenu() {
    if (!this.menuTitle || !this.price || !this.categoryId) {
      return;
    }

    if (!this.validateSalePrice()) {
      return;
    }

    const formData = new FormData();
    formData.append('menu_title', this.menuTitle);
    formData.append('price', String(this.price));
    if (this.salePrice !== null)
      formData.append('sale_price', String(this.salePrice));
    formData.append('description', this.description);

    if (this.menuSelectedFile) {
      formData.append('menu_image', this.menuSelectedFile);
    }

    this.variants.forEach((variant) => {
      formData.append(`variant_title`, variant.variant_title);
      formData.append(`variant_price`, String(variant.variant_price));
      if (variant.variant_sale_price !== null) {
        formData.append(
          `variant_sale_price`,
          String(variant.variant_sale_price)
        );
      }
    });

    this.authService
      .post(
        `menu/add/?restaurant_id=${this.restaurantId}&category_id=${this.categoryId}`,
        formData
      )
      .subscribe({
        next: (res: any) => {
          Swal.fire({
            position: 'top',
            icon: 'success',
            title: res.message,
            showConfirmButton: false,
            timer: 3000,
            toast: true,
          });
          this.loadMenus();
          this.resetForm();
          const modalEl: any = document.getElementById('addModal');
          const modal = bootstrap.Modal.getInstance(modalEl);
          modal?.hide();
        },
      });
  }

  resetForm() {
    this.menuTitle = '';
    this.categoryId = '';
    this.price = null;
    this.salePrice = null;
    this.description = '';
    this.menuSelectedFile = null;
    this.menuPreview = 'images/location-dish.jpg';
    this.variants = [];
  }
}
