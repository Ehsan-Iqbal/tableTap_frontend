import {
  APP_INITIALIZER,
  Component,
  inject,
  OnInit,
  provideZoneChangeDetection,
} from '@angular/core';
import { Title } from '@angular/platform-browser';
import {
  ActivatedRoute,
  NavigationEnd,
  provideRouter,
  Router,
  RouterModule,
} from '@angular/router';
import { filter, map, Subject, takeUntil } from 'rxjs';
import { AuthService } from './auth/auth.service';
import { initializeApp } from './app.config';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { authInterceptor } from './auth/auth.interceptor';
import { routes } from './app.routes';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent implements OnInit {
  private titleService = inject(Title);
  private destroy$ = new Subject<void>();

  constructor(
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private auth: AuthService
  ) {}

  async ngOnInit(): Promise<void> {
    this.setPageTitle();
  }

  private setPageTitle(): void {
    const defaultPageTitle = 'TableTap';
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        map(() => {
          let child = this.activatedRoute.firstChild;
          if (!child) {
            return (
              this.activatedRoute.snapshot.data['title'] || defaultPageTitle
            );
          }
          while (child.firstChild) {
            child = child.firstChild;
          }
          if (child.snapshot.data['title']) {
            return child.snapshot.data['title'] || defaultPageTitle;
          }
        })
      )
      .subscribe((title: string) => {
        this.titleService.setTitle(`${title} | TableTap`);
      });

    this.router.events.subscribe((value) => {
      if (value instanceof NavigationEnd) {
        if (this.auth.isLogin()) {
          this.auth.validateToken().then((value) => {
            if (!value) {
              this.router.navigate(['']);
            }
          });
        }
      }
    });
  }
}
