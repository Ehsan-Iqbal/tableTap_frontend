import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Output, OnInit } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { SharedService } from '../../auth/shared.service';
import { AuthService } from '../../auth/auth.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss'],
})
export class SidebarComponent implements OnInit {
  username: string | null = null;
  profileImage: string | null = null;
  role = '';
  @Output() logout = new EventEmitter<void>();

  isOpen: boolean = false;
  isMobile: boolean = false;

  superAdminItems = [
    {
      icon: 'ri-dashboard-line',
      label: 'Dashboard',
      path: 'dashboard',
      active: true,
    },
    {
      icon: 'ri-map-pin-line',
      label: 'Location',
      path: 'location',
      active: false,
    },
    { icon: 'ri-group-line', 
      label: 'Staff', 
      path: 'staff', 
      active: false 
    },
    {
       icon: 'ri-user-line', 
       label: 'Profile', 
       path: 'profile', 
       active: false 
    },
  ];

  adminItems = [
    {
      icon: 'ri-dashboard-line',
      label: 'Dashboard',
      path: 'dashboard',
      active: true,
    },
    {
      icon: 'ri-map-pin-line',
      label: 'Location',
      path: 'location',
      active: false,
    },
    { icon: 'ri-file-list-3-line', label: 'Menu', path: 'menu', active: false },
    {
      icon: 'ri-bookmark-3-line',
      label: 'Reservations',
      path: 'reservations',
      active: false,
    },
    {
      icon: 'ri-time-line',
      label: 'Waitlist',
      path: 'waitlist',
      active: false,
    },
    { icon: 'ri-user-line', label: 'Profile', path: 'profile', active: false },
    {
      icon: 'ri-restaurant-line',
      label: 'Tables',
      path: 'tables',
      active: false,
    },
    { icon: 'ri-group-line', label: 'Staff', path: 'staff', active: false },
    {
      icon: 'ri-creative-commons-nc-line',
      label: 'Subscription',
      path: 'subscriptions',
      active: false,
    },
    {
      icon: 'ri-user-voice-line',
      label: 'Customer',
      path: 'customer',
      active: false,
    },
  ];

  constructor(
    private router: Router,
    private sharedService: SharedService,
    private authService: AuthService
  ) {
    let user = localStorage.getItem('userdata');
    this.role = user ? JSON.parse(user)?.role : '';
  }

  ngOnInit(): void {
    const userdata = JSON.parse(localStorage.getItem('userdata') || '{}');

    if (userdata?.user_img) {
      this.profileImage = this.authService.getapi() + userdata.user_img;
    }

    this.username = `${userdata?.first_name || ''} ${
      userdata?.last_name || ''
    }`.trim();

    this.detectMobile();

    this.updateActiveMenuItem(this.router.url);

    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe((event: NavigationEnd) => {
        this.updateActiveMenuItem(event.url);
      });

    this.sharedService.toggle$.subscribe((status: boolean) => {
      this.isOpen = status;
    });
  }

  private detectMobile(): void {
    this.isMobile = window.innerWidth < 992;
    window.addEventListener('resize', () => {
      this.isMobile = window.innerWidth < 992;
    });
  }

private updateActiveMenuItem(url: string): void {
  if (this.role === 'admin') {
    const currentPath = url.replace('/admin/', '');
    this.adminItems.forEach((item) => {
      item.active = item.path === currentPath;
    });
  } else if (this.role === 'superadmin') {
    const currentPath = url.replace('/superadmin/', '');
    this.superAdminItems.forEach((item) => {
      item.active = item.path === currentPath;
    });
  }
}

setActive(index: number): void {
  if (this.role === 'admin') {
    this.adminItems.forEach((item) => (item.active = false));
    this.adminItems[index].active = true;
    const path = this.adminItems[index].path;
    this.router.navigate([`/admin/${path}`]);
  } else if (this.role === 'superadmin') {
    this.superAdminItems.forEach((item) => (item.active = false));
    this.superAdminItems[index].active = true;
    const path = this.superAdminItems[index].path;
    this.router.navigate([`/superadmin/${path}`]);
  }

  if (this.isMobile) {
    this.closeSidebar();
  }
}

  onLogout(): void {
    this.logout.emit();
    localStorage.clear();
    this.router.navigate(['/login']);
  }

  closeSidebar(): void {
    if (this.isMobile) {
      this.isOpen = false;
    }
  }
}
