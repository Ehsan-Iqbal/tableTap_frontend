import { Routes } from '@angular/router';
import { DashboardComponent } from '../admin/dashboard/dashboard.component';

export const superAdminRoute: Routes = [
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
        path: 'profile',
        loadComponent: () =>
          import('../shared/profile/profile.component').then(
            (m) => m.ProfileComponent
          ),
        data: {
          title: 'Profile',
        },
      },
  
    ],
  },
];