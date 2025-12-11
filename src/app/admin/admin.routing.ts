
import { Routes } from '@angular/router';
import { DashboardComponent } from '../admin/dashboard/dashboard.component';
import { AdminLayoutComponent } from '../layouts/admin-layout/admin-layout.component';
// import { authGuard } from '../auth/auth.guard';

export const adminRoute: Routes = [
  {
    path: '',
    children: [
      {
        path: '',
        component: DashboardComponent,
        data: {
          title: 'Dashboard',
        },
      },
      {
        path: 'dashboard',
        component: DashboardComponent,
        data: {
          title: 'Dashboard',
        },
      },
      {
        path: 'location',
        loadComponent: () =>
          import('../shared/restaurant/restaurant.component').then(
            (m) => m.RestaurantComponent
          ),
        data: {
          title: 'Restaurant',
        },
      },
      {
        path: 'menu',
        loadComponent: () =>
          import('../shared/menu/menu.component').then((m) => m.MenuComponent),
        data: {
          title: 'Menu',
        },
      },
      {
        path: 'reservations',
        loadComponent: () =>
          import('../shared/reservations/reservations.component').then(
            (m) => m.ReservationsComponent
          ),
        data: {
          title: 'Reservations',
        },
      },
      {
        path: 'waitlist',
        loadComponent: () =>
          import('../shared/waitlist/waitlist.component').then(
            (m) => m.WaitlistComponent
          ),
        data: {
          title: 'Waitlist',
        },
      },
      {
        path: 'profile',
        loadComponent: () =>
          import('../shared/profile/profile.component').then(
            (m) => m.ProfileComponent
          ),
        data: {
          title: 'Profile',
        },
      },
      {
        path: 'tables',
        loadComponent: () =>
          import('../shared/tables/tables.component').then(
            (m) => m.TablesComponent
          ),
        data: {
          title: 'Tables',
        },
      },
      {
        path: 'staff',
        loadComponent: () =>
          import('../shared/staff/staff.component').then(
            (m) => m.StaffComponent
          ),
        data: {
          title: 'Staff',
        },
      },
      {
        path: 'subscriptions',
        loadComponent: () =>
          import('../shared/subscriptions/subscriptions.component').then(
            (m) => m.SubscriptionsComponent
          ),
        data: {
          title: 'Subscriptions',
        },
      },
      {
        path: 'customer',
        loadComponent: () =>
          import('../shared/customer/customer.component').then(
            (m) => m.CustomerComponent
          ),
        data: {
          title: 'Customer',
        },
      },
    ],
  },
];
