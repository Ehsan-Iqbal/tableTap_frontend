import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AuthService } from './../../auth/auth.service';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './forgot-password.component.html',
  styleUrls: ['./forgot-password.component.scss']
})
export class ForgotPasswordComponent {
  forgotForm: FormGroup;
  loading = false;
  serverMessage: string | null = null;   

  constructor(
    private fb: FormBuilder,
    private authService: AuthService
  ) {
    this.forgotForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]]
    });

    const savedEmail = localStorage.getItem('forgotEmail');
    if (savedEmail) {
      this.forgotForm.patchValue({ email: savedEmail });
    }
  }

  onSubmit() {
    if (this.forgotForm.invalid) {
      this.forgotForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.serverMessage = null;   
    const { email } = this.forgotForm.value;

    // Save email to localStorage
    localStorage.setItem('forgotEmail', email);

    this.sendForgotPassword(email);
  }

  resendEmail() {
    const savedEmail = localStorage.getItem('forgotEmail');
    if (!savedEmail) {
      this.serverMessage = 'Please enter your email first';
      return;
    }

    this.loading = true;
    this.serverMessage = null;
    this.sendForgotPassword(savedEmail);
  }

  private sendForgotPassword(email: string) {
    this.authService.post('forget-password', { email }).subscribe({  
      next: (res: any) => {
        this.loading = false;

        // Save token from response to localStorage if exists
        if (res.token) {
          localStorage.setItem('authtoken', res.token);
        }

        this.serverMessage = res.message || 'Password reset email sent successfully.';
      },
      error: (err) => {
        this.loading = false;
        this.serverMessage = err.error?.message || 'Something went wrong';
      }
    });
  }

  // isFieldInvalid(field: string): boolean {
  //   const control = this.forgotForm.get(field);
  //   return !!(control && control.touched && control.invalid);
  // }
}
