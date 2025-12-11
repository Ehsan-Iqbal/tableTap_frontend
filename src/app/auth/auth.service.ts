import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { BehaviorSubject, lastValueFrom, Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Router } from '@angular/router';

interface AuthResponse {
  status: any;
  data: any;
  message: any;
  token: any;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private API_URL = environment.apiUrl;
  role = '';
  loginStatus: boolean = false;

  constructor(private http: HttpClient, private router: Router) {}

  getapi() {
    return this.API_URL;
  }

  getToken(): string | null {
    return localStorage.getItem('authtoken');
  }

  private getAuthHeaders(): HttpHeaders {
    const token = this.getToken();
    let headers = new HttpHeaders();
    if (token) {
      headers = headers.set('Authorization', 'Bearer ' + token);
      headers = headers.set('ngrok-skip-browser-warning', '69420');
    }
    return headers;
  }

  post(ep: string, body: any): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.API_URL}${ep}`, body, {
      headers: this.getAuthHeaders(),
      responseType: 'json',
    });
  }

  get(path: string): Observable<AuthResponse> {
    return this.http.get<AuthResponse>(`${this.API_URL}${path}`, {
      headers: this.getAuthHeaders(),
      responseType: 'json',
    });
  }

  del(ep: string, body?: any): Observable<AuthResponse> {
    return this.http.request<AuthResponse>('DELETE', `${this.API_URL}${ep}`, {
      headers: this.getAuthHeaders(),
      body,
      responseType: 'json',
    });
  }

  patch(ep: string, body: any): Observable<AuthResponse> {
    return this.http.patch<AuthResponse>(`${this.API_URL}${ep}`, body, {
      headers: this.getAuthHeaders(),
      responseType: 'json',
    });
  }

  updateUser(formData: FormData) {
    return this.patch('/update', formData);
  }

  resendOtp(payload: { token: string }) {
    return this.post('/resend-otp', payload);
  }

  setRole(r: any) {
    this.role = r;
  }

  getRole() {
    if (!this.role) {
      this.role = localStorage.getItem('role') || '';
    }
    return this.role;
  }

  validateToken() {
    const validate = new Promise((resolve) => {
      if (this.getToken()) {
        var token = this.getToken();
        lastValueFrom(
          this.http.get(this.API_URL + 'validate', {
            headers: {
              Authorization: 'Bearer ' + token,
              'ngrok-skip-browser-warning': '69420',
            },
          })
        ).then(
          (res: any) => {
            if (res.status === 200) {
              if (res?.token == null) {
                this.setLoginStatus(false);
                localStorage.clear();
                resolve(false);
              }
              localStorage.setItem('auth_token', res.token);
              localStorage.setItem('userdata', JSON.stringify(res.data));
              this.setLoginStatus(true);
              var user = localStorage.getItem('userdata')
                ? localStorage.getItem('userdata')
                : '';
              var role = user ? JSON.parse(user).role : '';
              this.setRole(role);
            }
            resolve(true);
          },
          () => {
            this.setLoginStatus(false);
            localStorage.clear();
            this.router.navigate(['']);
            resolve(false);
          }
        );
      } else {
        if (this.isLogin() == true) {
          this.setLoginStatus(false);
          localStorage.clear();
        }
        resolve(false);
      }
    });
    return validate;
  }

  setLoginStatus(status: boolean) {
    this.loginStatus = status;
  }

  isLogin() {
    return this.loginStatus;
  }

  getWaiters(restaurantId: string) {
    return this.get(
      `table/waiter/list?restaurant_id=${restaurantId}&role_key=waiter`
    );
  }

  private totalReservationsSource = new BehaviorSubject<number>(0);
  totalReservations$ = this.totalReservationsSource.asObservable();

  setTotalReservations(count: number) {
    this.totalReservationsSource.next(count);
  }
  totalTables$ = new BehaviorSubject<number>(0);

  

  logout() {
    localStorage.removeItem('authtoken');
    localStorage.removeItem('role');
    this.role = '';
  }
}
