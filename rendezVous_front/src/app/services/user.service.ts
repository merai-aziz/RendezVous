import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, tap } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private baseUrl = 'http://localhost:3000/auth';
  private apiUrl = 'http://localhost:3000';


  constructor(private http: HttpClient) {}

  Register(user: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/register`, user);
  }

 login(credentials: { email: string; password: string }): Observable<any> {
    return this.http.post(`${this.baseUrl}/login`, credentials).pipe(
      tap((response: any) => {
        if (response?.access_token) {
          localStorage.setItem('token', response.access_token);
        }
      })
    );
  }

  getCurrentUserId(): number {
    const token = localStorage.getItem('token');
    if (!token) throw new Error('No token found');

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const userId = payload.userId || payload.sub;
      
      if (!userId) throw new Error('No user ID in token');
      return +userId;
    } catch (e) {
      throw new Error('Invalid token');
    }
  }

  isLoggedIn(): boolean {
    return !!localStorage.getItem('token');
  }


   logout(): void {
    localStorage.removeItem('token');
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

   getCurrentUser(): Observable<any> {
    return this.http.get(`${this.apiUrl}/users/me`, {
      headers: this.getHeaders()
    });
  }

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
  }

getAdminEtablissement(adminId: number): Observable<any> {
  return this.http.get(`${this.baseUrl}/admin/${adminId}/etablissement`, {
    headers: this.getHeaders()
  });
}
}
