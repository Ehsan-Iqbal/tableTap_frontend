import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import Swal from 'sweetalert2';
import { AuthService } from '../../auth/auth.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss'],
})
export class ProfileComponent implements OnInit {
  firstName = '';
  lastName = '';
  email = '';
  username: string | null = null;
  roleName: string | null = null;
  selectedImageFile: File | null = null;
  selectedImagePreview: string = '';

  password: string = '';
  confirmPassword: string = '';
  passwordError: string = '';

  constructor(private authService: AuthService) {}

  ngOnInit() {
    const userdata = JSON.parse(localStorage.getItem('userdata') || '{}');
    this.firstName = userdata?.first_name || '';
    this.lastName = userdata?.last_name || '';
    this.email = userdata?.email || '';
    this.username = `${this.firstName} ${this.lastName}`.trim();
    this.roleName = userdata?.name || '';
    this.selectedImagePreview = userdata?.user_img
      ? this.authService.getapi() + userdata?.user_img
      : '';
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (!input.files?.length) return;

    this.selectedImageFile = input.files[0];
    const reader = new FileReader();
    reader.onload = () => (this.selectedImagePreview = reader.result as string);
    reader.readAsDataURL(this.selectedImageFile);
  }

  checkPasswords() {
    if (this.password.length < 6) {
      this.passwordError = 'Password must be at least 6 characters';
      return;
    }

    if (this.password !== this.confirmPassword) {
      this.passwordError = 'Passwords do not match';
      return;
    }

    this.passwordError = '';
  }

  onSaveChanges() {
    if (this.passwordError) {
      Swal.fire({
        position: 'top',
        icon: 'error',
        title: this.passwordError,
        showConfirmButton: false,
        timer: 3000,
        toast: true,
      });
      return;
    }

    const formData = new FormData();
    formData.append('first_name', this.firstName);
    formData.append('last_name', this.lastName);
    if (this.selectedImageFile) {
      formData.append('user_img', this.selectedImageFile);
    }

    if (this.password) {
      formData.append('password', this.password);
    }

    this.authService.patch('update', formData).subscribe({
      next: (res: any) => {
        Swal.fire({
          position: 'top',
          icon: 'success',
          title: res?.message,
          showConfirmButton: false,
          timer: 3000,
          toast: true,
        });
        localStorage.setItem('userdata', JSON.stringify(res.data));
      },
      error: (err: any) => {
        Swal.fire({
          position: 'top',
          icon: 'error',
          title: err?.error?.message,
          showConfirmButton: false,
          timer: 3000,
          toast: true,
        });
      },
    });
  }
}
