import { AuthService } from './../../auth/auth.service';
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-subscriptions',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './subscriptions.component.html',
  styleUrls: ['./subscriptions.component.scss'],
})
export class SubscriptionsComponent implements OnInit {
  plans: any[] = [];
  restaurantId: string = '';

  constructor(private authService: AuthService) {}

  ngOnInit(): void {
    this.restaurantId = localStorage.getItem('selectedRestaurantId') || '';
    
    if (!this.restaurantId) {
      Swal.fire({
        position: 'top',
        icon: 'error',
        text: 'Restaurant ID is missing!',
        timer: 3000,
        showConfirmButton: false,
        toast: true,
      });
      return;
    }

    this.loadPlans();
  }

  loadPlans() {
    this.authService.get('plan/list').subscribe({
      next: (res: any) => {
        this.plans = res.data?.plans || [];
      },
      error: (err) => {
        Swal.fire({
          icon: 'error',
          position: 'top',
          timer: 3000,
          text: err?.error?.message,
          toast: true,
          showConfirmButton: false,
        });
      },
    });
  }

  subscribe(plan: any) {
    const endpoint = `subscription/create?restaurant_id=${this.restaurantId}&plan_id=${plan._id}`;

    this.authService.post(endpoint, {}).subscribe({
      next: (res: any) => {
        const checkoutUrl = res.data?.url;
        if (checkoutUrl) {
          Swal.fire({
            icon: 'success',
            position: 'top',
            text: res.message,
            timer: 3000,
            showConfirmButton: false,
            toast: true,
            willClose: () => {
              window.location.href = checkoutUrl;
            },
          });
        } 
      },
      error: (err) => {
        Swal.fire({
          icon: 'error',
          position: 'top',
          timer: 3000,
          text: err?.error?.message,
          showConfirmButton: false,
          toast: true,
        });
      },
    });
  }
}

