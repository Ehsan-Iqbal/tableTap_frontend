import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from './../../auth/auth.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss'],
})
export class RegisterComponent {
  registerForm: FormGroup;
  submitted = false;
  activeTab: 'login' | 'register' = 'register';
  showPassword = false;
  showConfirmPassword = false;
  loading = false;
  responseMessage: string = '';

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private authService: AuthService
  ) {
    this.registerForm = this.fb.group(
      {
        firstName: ['', Validators.required],
        lastName: ['', Validators.required],
        // email: ['', [Validators.required, Validators.email]],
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
        confirmPassword: ['', Validators.required],
      },
      { validators: this.passwordMatchValidator }
    );
  }

  isFieldInvalid(field: string): boolean {
  const control = this.registerForm.get(field);
  return !!(control && control.touched && control.invalid);
}


  togglePasswordVisibility(field: 'password' | 'confirmPassword') {
    if (field === 'password') {
      this.showPassword = !this.showPassword;
    } else {
      this.showConfirmPassword = !this.showConfirmPassword;
    }
  }

  passwordMatchValidator(form: FormGroup) {
    const pass = form.get('password')?.value;
    const confirm = form.get('confirmPassword')?.value;
    return pass === confirm ? null : { passwordMismatch: true };
  }

  onSubmit() {
    this.submitted = true;

    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    this.loading = true;

    const { firstName, lastName, email, password } = this.registerForm.value;

    this.authService
      .post('register', {
        first_name: firstName,
        last_name: lastName,
        email,
        password,
      })
      .subscribe({
        next: (res: any) => {
          this.loading = false;

          if (res.token) {
            localStorage.setItem('authtoken', res.token);

            Swal.fire({
              position: 'top',
              icon: 'success',
              text: res.message,
              showConfirmButton: false,
              timer: 3000,
              toast: true,
            }).then(() => {
              this.router.navigate(['admin/dashboard']);
            });
          }
        },
        error: (err) => {
          this.loading = false;
          Swal.fire({
            icon: 'error',
            position: 'top',
            showConfirmButton: false,
            timer: 3000,
            toast: true,
            text: err.error.message,
          });
        },
      });
  }

  navigateTo(tab: 'login' | 'register') {
    this.activeTab = tab;
    this.router.navigate([`/${tab}`]);
  }
}
