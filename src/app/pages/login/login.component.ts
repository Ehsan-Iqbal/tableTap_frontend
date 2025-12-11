import { Component, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { AuthService } from './../../auth/auth.service';
import { CommonModule } from '@angular/common';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
})
export class LoginComponent implements OnInit {
  loading = false;
  loginForm!: FormGroup;
  showPassword: boolean = false;

  activeTab: 'login' | 'register' = 'login';

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private authService: AuthService
  ) {}
  ngOnInit(): void {
    let user = localStorage.getItem('userdata');
    let role = user ? JSON.parse(user)?.role : '';
    if (role == 'admin') {
      this.router.navigate(['/admin']);
    }else{
      this.router.navigate(['/superadmin']);
    }
    this.loginForm = this.fb.group({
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
      password: ['', [Validators.required, Validators.minLength(6)]],
    });
  }
  navigateTo(tab: 'login' | 'register'): void {
    this.activeTab = tab;
    this.router.navigate([`/${tab}`]);
  }
  togglePassword() {
    this.showPassword = !this.showPassword;
  }
  onSubmit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }
    this.loading = true;
    const { email, password } = this.loginForm.value;
    this.authService.post('login', { email, password }).subscribe({
      next: (res) => {
        this.loading = false;
        if (res.token) {
          localStorage.setItem('authtoken', res.token);
          localStorage.setItem('userdata', JSON.stringify(res.data));
          this.authService.setLoginStatus(true);
          this.authService.setRole(res.data?.role);
          if (res.data?.role === 'admin') {
            this.router.navigate(['/admin/dashboard']);
          } else if (res.data?.role === 'superadmin') {
            this.router.navigate(['/superadmin/dashboard']);
          }
        }
      },
      error: (err) => {
        this.loading = false;
        const errorMessage = err?.error?.message;
        Swal.fire({
          position: 'top',
          icon: 'error',
          text: errorMessage,
          toast: true,
          showConfirmButton: false,
          timer: 3000,
        });
      },
    });
  }
  isFieldInvalid(field: string): boolean {
    const control = this.loginForm.get(field);
    return !!(control && control.touched && control.invalid);
  }
}
