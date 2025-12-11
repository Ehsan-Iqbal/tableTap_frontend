import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
  AbstractControl,
  ValidationErrors,
} from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AuthService } from './../../auth/auth.service';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './reset-password.component.html',
  styleUrls: ['./reset-password.component.scss'],
})
export class ResetPasswordComponent {
  forgotForm: FormGroup;
  loading = false;
  serverMessage: string | null = null;
  isError = false;

  showPassword = false;
  showConfirmPassword = false;

  constructor(private fb: FormBuilder, private authService: AuthService) {
    this.forgotForm = this.fb.group(
      {
        password: ['', [Validators.required, Validators.minLength(6)]],
        confirmPassword: ['', [Validators.required]],
      },
      { validators: this.passwordsMatchValidator }
    );
  }

  toggleShowPassword() {
    this.showPassword = !this.showPassword;
  }

  toggleShowConfirmPassword() {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  passwordsMatchValidator(group: AbstractControl): ValidationErrors | null {
    const password = group.get('password')?.value;
    const confirm = group.get('confirmPassword')?.value;
    return password === confirm ? null : { passwordsMismatch: true };
  }

  isFieldInvalid(field: string): boolean {
    const control = this.forgotForm.get(field);
    if (
      field === 'confirmPassword' &&
      this.forgotForm.errors?.['passwordsMismatch']
    ) {
      return !!(control && control.touched);
    }
    return !!(control && control.touched && control.invalid);
  }

  // onSubmit() {
  //   if (this.forgotForm.invalid) {
  //     this.forgotForm.markAllAsTouched();
  //     return;
  //   }

  //   const token = localStorage.getItem('authtoken');
  //   if (!token) {
  //     this.isError = true;
  //     return;
  //   }

  //   const password = this.forgotForm.get('password')?.value;
  //   const payload = { token, new_password: password };

  //   this.loading = true;

  //   this.authService.post('reset-password', payload).subscribe({
  //     next: (res) => {
  //       this.serverMessage = res?.message ?? null;
  //       this.isError = false;
  //       this.loading = false;
  //       localStorage.setItem('authtoken', token);
  //     },
  //     error: (err) => {
  //       this.serverMessage = err?.error?.message ?? null;
  //       this.isError = true;
  //       this.loading = false;
  //     }
  //   });
  // }
  onSubmit() {
    if (this.forgotForm.invalid) {
      this.forgotForm.markAllAsTouched();
      return;
    }

    const token = localStorage.getItem('authtoken');
    if (!token) {
      this.isError = true;
      return;
    }

    const password = this.forgotForm.get('password')?.value;
    const payload = { token, new_password: password };

    this.loading = true;

    this.authService.post('reset-password', payload).subscribe({
      next: (res) => {
        this.serverMessage = res?.message ?? null;
        this.isError = false;
        this.loading = false;
        localStorage.setItem('authtoken', token);
      },
      error: (err) => {
        this.serverMessage = err?.error?.message ?? null;
        this.isError = true;
        this.loading = false;
      },
    });
  }

  onResendOtp() {
    const token = localStorage.getItem('authtoken');
    if (!token) {
      this.isError = true;
      return;
    }

    this.loading = true;
    this.authService.resendOtp({ token }).subscribe({
      next: (res) => {
        this.serverMessage = res?.message ?? null;
        this.isError = false;
        this.loading = false;
      },
      error: (err) => {
        this.serverMessage = err?.error?.message ?? null;
        this.isError = true;
        this.loading = false;
      },
    });
  }
}
