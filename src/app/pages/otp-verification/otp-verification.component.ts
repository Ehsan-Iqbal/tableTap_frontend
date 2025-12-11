import { Component, OnDestroy } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from './../../auth/auth.service';
import { Subscription, interval } from 'rxjs';
import Swal from 'sweetalert2';

interface AuthResponse {
  token?: string;
  message?: string;
  success?: boolean;
}

@Component({
  selector: 'app-otp-verification',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './otp-verification.component.html',
  styleUrls: ['./otp-verification.component.scss'],
})
export class OTPVerificationComponent implements OnDestroy {
  otpForm: FormGroup;
  otpControls = ['digit1', 'digit2', 'digit3', 'digit4'];
  loading = false;
  serverMessage: string | null = null;
  isSuccess = false;
  timerValue = 60;
  timerSubscription?: Subscription;
  timerExpired = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.otpForm = this.fb.group({});
    this.otpControls.forEach((ctrl) => {
      this.otpForm.addControl(
        ctrl,
        this.fb.control('', [
          Validators.required,
          Validators.pattern(/^[0-9]$/),
        ])
      );
    });
    this.startTimer();
  }

  onInput(event: any, index: number) {
    const input = event.target as HTMLInputElement;
    const value = input.value.replace(/\D/g, '');
    this.otpForm.get(this.otpControls[index])?.setValue(value);
    if (value && index < this.otpControls.length - 1) {
      const next = document.querySelector<HTMLInputElement>(
        `[formControlName="${this.otpControls[index + 1]}"]`
      );
      next?.focus();
    }
  }

  onKeyDown(event: KeyboardEvent, index: number) {
    const input = event.target as HTMLInputElement;
    if (event.key === 'Backspace') {
      if (input.value) {
        this.otpForm.get(this.otpControls[index])?.setValue('');
      } else if (index > 0) {
        const prev = document.querySelector<HTMLInputElement>(
          `[formControlName="${this.otpControls[index - 1]}"]`
        );
        this.otpForm.get(this.otpControls[index - 1])?.setValue('');
        prev?.focus();
      }
    }
  }

  onPaste(event: ClipboardEvent) {
    event.preventDefault();
    const pasteData = event.clipboardData?.getData('text') || '';
    const digits = pasteData.replace(/\D/g, '').split('');
    if (digits.length === this.otpControls.length) {
      this.otpControls.forEach((ctrl, i) => {
        this.otpForm.get(ctrl)?.setValue(digits[i] || '');
      });
      const lastInput = document.querySelector<HTMLInputElement>(
        `[formControlName="${this.otpControls[this.otpControls.length - 1]}"]`
      );
      lastInput?.focus();
    }
  }

  startTimer() {
    this.timerExpired = false;
    this.timerValue = 60;
    this.timerSubscription?.unsubscribe();
    this.timerSubscription = interval(1000).subscribe(() => {
      this.timerValue--;
      if (this.timerValue <= 0) {
        this.timerExpired = true;
        this.timerSubscription?.unsubscribe();
      }
    });
  }

  formatTime(seconds: number): string {
    const min = Math.floor(seconds / 60);
    const sec = seconds % 60;
    return `${min.toString().padStart(2, '0')}:${sec
      .toString()
      .padStart(2, '0')}`;
  }

 onSubmit(): void {
  if (this.otpForm.invalid) return;
  this.loading = true;

  const otp_code_str = this.otpControls
    .map((ctrl) => this.otpForm.get(ctrl)?.value)
    .join('');
  const otp_code = Number(otp_code_str);
  const token = localStorage.getItem('authtoken');

  this.authService.post('verify-otp', { otp_code, token }).subscribe({
    next: (res: any) => {
      this.loading = false;
      Swal.fire({
        position: 'top',
        icon: res.status === 200 ? 'success' : 'error',
        title: res.status === 200 ? 'Success' : 'Error',
        text: res.message,  
        showConfirmButton: false,
        timer: 2000,
      }).then(() => {
        if (res.status === 200) {
          this.otpForm.reset();
          this.router.navigate(['./admin/dashboard']);
        }
      });
    },
    error: (err) => {
      this.loading = false;
      Swal.fire({
        position: 'top',
        icon: 'error',
        text: err.error?.message,
        showConfirmButton: false,
        timer: 2000,
      });
    },
  });
}


resendOTP() {
  if (!this.timerExpired) return;
  const token = localStorage.getItem('authtoken');
  if (!token) {
    Swal.fire({
      position: 'top',
      icon: 'error',
      title: 'Error',
      showConfirmButton: false,
      timer: 2000,
    });
    return;
  }
  this.loading = true;
  this.authService.post('resend-otp', { token }).subscribe({
    next: (res: AuthResponse) => {
      this.loading = false;
      Swal.fire({
        position: 'top',
        icon: 'success',
        text: res.message,  
        showConfirmButton: false,
        timer: 2000,
      });
      this.startTimer();
      this.serverMessage = null;
      this.isSuccess = true;
    },
    error: (err) => {
      this.loading = false;
      Swal.fire({
        position: 'top',
        icon: 'error',
        title: 'Error',
        text: err.error?.message, 
        showConfirmButton: false,
        timer: 2000,
      });
      this.isSuccess = false;
    },
  });
}
  ngOnDestroy() {
    this.timerSubscription?.unsubscribe();
  }
}
