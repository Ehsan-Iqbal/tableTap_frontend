import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedService } from '../../auth/shared.service';
import { AuthService } from '../../auth/auth.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss'],
})
export class HeaderComponent implements OnInit {
  @Input() user: any = null;
  @Output() toggleSidebarEvent = new EventEmitter<void>();

  updateState: boolean = false;
  cards: any[] = [];
  selectedRestaurantId: string | null = null;
  selectedRestaurantName: string = '';
  greetingMessage: string = '';

  constructor(
    private service: SharedService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.selectedRestaurantId = localStorage.getItem('selectedRestaurantId');

    if (this.selectedRestaurantId) {
      this.fetchRestaurants();
    }

    window.addEventListener('scroll', () => {
      const navbar = document.querySelector('.navbar');
      if (window.scrollY > 10) {
        navbar?.classList.add('scrolled');
      } else {
        navbar?.classList.remove('scrolled');
      }
    });

    const modalElement = document.getElementById('navbarModal');
    modalElement?.addEventListener('show.bs.modal', () => {
      this.fetchRestaurants();
    });

    this.setGreetingMessage();
    setInterval(() => this.setGreetingMessage(), 60 * 1000);
  }

  toggleSidebar(): void {
    this.updateState = !this.updateState;
    this.service.changeStatus(this.updateState);
    this.toggleSidebarEvent.emit();
  }

  fetchRestaurants(): void {
    const apiBase = this.authService.getapi();

    this.authService.get('restaurant/list').subscribe({
      next: (res: any) => {
        if (res.status === 200 && res.data?.restaurant_list?.length) {
          this.cards = res.data.restaurant_list.map((r: any) => ({
            id: r._id,
            name: r.title,
            address: r.address,
            location: r.city + (r.state ? ', ' + r.state : ''),
            phone: r.contact_info,
            image: r.restaurant_bcg_img
              ? `${apiBase}${r.restaurant_bcg_img}`
              : '',
            logo: r.restaurant_logo
              ? `${apiBase}${r.restaurant_logo}`
              : '',
          }));
          if (this.selectedRestaurantId) {
            const selected = this.cards.find(
              (c) => c.id === this.selectedRestaurantId
            );
            if (selected) {
              this.selectedRestaurantName = selected.name;
            }
          }
        }
      },
    });
  }

  selectRestaurant(card: any): void {
    this.selectedRestaurantId = card.id;
    this.selectedRestaurantName = card.name;
    localStorage.setItem('selectedRestaurantId', card.id);

    this.service.setSelectedRestaurant(card.id);

    this.authService.get(`category/list?restaurant_id=${card.id}`).subscribe({
      next: (res: any) => {
        if (res.status === 200 && res.data?.category_list?.length) {
          this.service.setCategories(res.data.category_list);
        }
      },
    });
    const modalEl = document.getElementById('navbarModal');
    if (modalEl) {
      const modalInstance = (window as any).bootstrap.Modal.getInstance(
        modalEl
      );
      modalInstance?.hide();
    }
  }

  private setGreetingMessage(): void {
    const hour = new Date().getHours();

    if (hour >= 5 && hour < 12) {
      this.greetingMessage = 'Good Morning';
    } else if (hour >= 12 && hour < 17) {
      this.greetingMessage = 'Good Afternoon';
    } else if (hour >= 17 && hour < 21) {
      this.greetingMessage = 'Good Evening';
    } else {
      this.greetingMessage = 'Good Night';
    }
  }
}
