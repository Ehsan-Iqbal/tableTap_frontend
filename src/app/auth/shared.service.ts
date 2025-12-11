import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class SharedService {
  private toggleSubject = new BehaviorSubject<boolean>(false);
  toggle$: Observable<boolean> = this.toggleSubject.asObservable();

  changeStatus(status: boolean): void {
    this.toggleSubject.next(status);
  }

  private categoriesSubject = new BehaviorSubject<any[]>([]);
  categories$: Observable<any[]> = this.categoriesSubject.asObservable();

  setCategories(cats: any[]): void {
    this.categoriesSubject.next(cats);
  }

  getCategoriesSnapshot(): any[] {
    return this.categoriesSubject.getValue();
  }
  private userSubject = new BehaviorSubject<any>(null);
  user$ = this.userSubject.asObservable();

  setUser(user: any) {
    this.userSubject.next(user);
  }

  getUserSnapshot() {
    return this.userSubject.getValue();
  }

  private selectedRestaurantSubject = new BehaviorSubject<string | null>(null);
  selectedRestaurant$ = this.selectedRestaurantSubject.asObservable();
  setSelectedRestaurant(id: string) {
    this.selectedRestaurantSubject.next(id);
  }
}
