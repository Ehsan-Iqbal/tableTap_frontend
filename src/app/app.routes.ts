import type { Routes } from '@angular/router';
import { SiteLayoutComponent } from './layouts/site-layout/site-layout.component';
import { LoginComponent } from './pages/login/login.component';
import { RegisterComponent } from './pages/register/register.component';
import { ForgotPasswordComponent } from './pages/forgot-password/forgot-password.component';
import { AdminLayoutComponent } from './layouts/admin-layout/admin-layout.component';
import { OTPVerificationComponent } from './pages/otp-verification/otp-verification.component';
import { ResetPasswordComponent } from './pages/reset-password/reset-password.component';
import { authGuard } from './auth/auth.guard';
import { ServiceCallComponent } from './pages/service-call/service-call.component';
import { StripePaymentComponent } from './pages/stripe-payment/stripe-payment.component';
import { DeclinePaymentComponent } from './pages/decline-payment/decline-payment.component';


export const routes: Routes = [
  {
    path: '',
    component: SiteLayoutComponent,
    children: [
      {
        path: '',
        component: LoginComponent,
        title: 'Login to your account',
        data: { title: 'Login' },
      },
      { path: 'login', 
        component: LoginComponent, 
        data: { title: 'Login' } },
      {
        path: 'register',
        component: RegisterComponent,
        data: { title: 'Register' },
      },
      {
        path: 'forget',
        component: ForgotPasswordComponent,
        data: { title: 'forget' },
      },
      {
        path: 'otp',
        component: OTPVerificationComponent,
        data: { title: 'otp' },
      },
      {
        path: 'reset',
        component: ResetPasswordComponent,
        data: { title: 'reset' },
      },
      {
        path: 'service',
        component: ServiceCallComponent,
        data: { title: 'service' },
      },
      {
        path: 'stripe',
        component: StripePaymentComponent,
        data: { title: 'stripe' },
      },
      {
        path: 'Decline',
        component: DeclinePaymentComponent,
        data: { title: 'Decline' },
      },
    ],
  },
  {
    path: 'admin',
    component: AdminLayoutComponent,
    canActivate: [authGuard],
    data: { role: 'admin' },
    loadChildren: () =>
      import('./admin/admin.routing').then((a) => a.adminRoute),
  },
  {
    path: 'superadmin',
    component: AdminLayoutComponent,
    canActivate: [authGuard],
    data: { role: 'superadmin' },
    loadChildren: () =>
      import('./super-admin/superadmin.routing').then(
        (m) => m.superAdminRoute
      ),
  },

  {
    path: '**',
    redirectTo: 'login',
  },
];
