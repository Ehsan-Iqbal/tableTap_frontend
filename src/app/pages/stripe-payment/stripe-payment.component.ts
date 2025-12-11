import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../auth/auth.service';

@Component({
  selector: 'app-stripe-payment',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './stripe-payment.component.html',
  styleUrls: ['./stripe-payment.component.scss']
})
export class StripePaymentComponent implements OnInit {
  subscriptionData: any = null;

  constructor(private authService: AuthService) {}

  ngOnInit(): void {
    const urlParams = new URLSearchParams(window.location.search);
    const sessionId = urlParams.get('session_id');
    if (sessionId) {
      this.verifySubscription(sessionId);
    }
  }

  verifySubscription(sessionId: string) {
    this.authService.get('subscription/success?session_id=' + sessionId).subscribe({
      next: (res: any) => {
        this.subscriptionData = res.data; 
      },
      error: (err) => {
        console.error('Verification failed:', err);
      }
    });
  }
}
