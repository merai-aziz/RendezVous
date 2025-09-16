// src/app/services/profile.service.ts
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class ProfileService {
  private apiUrl = `http://localhost:3000/profile`;

  constructor(private http: HttpClient, private router: Router) {}

  private getAuthHeaders(): HttpHeaders | null {
    const token = localStorage.getItem('token');
    if (!token) {
      console.warn('No access token found in localStorage');
      return null;
    }
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    });
  }

  private getAuthHeadersForFormData(): HttpHeaders | null {
    const token = localStorage.getItem('token');
    if (!token) {
      console.warn('No access token found in localStorage');
      return null;
    }
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
  }

  getProfile(): Observable<any> {
    const headers = this.getAuthHeaders();
    if (!headers) {
      return throwError(() => new Error('No token available'));
    }
    
    return this.http.get(this.apiUrl, { headers }).pipe(
      catchError(error => {
        console.error('Error getting profile', error);
        if (error.status === 401) {
          this.router.navigate(['/login']);
        }
        return throwError(error);
      })
    );
  }

  updateProfile(profileData: any): Observable<any> {
    const headers = this.getAuthHeaders();
    if (!headers) {
      return throwError(() => new Error('No token available'));
    }
    
    return this.http.post(this.apiUrl, profileData, { headers }).pipe(
      catchError(error => {
        console.error('Error updating profile', error);
        if (error.status === 401) {
          this.router.navigate(['/login']);
        }
        return throwError(error);
      })
    );
  }

  uploadProfilePhoto(file: File): Observable<any> {
    const headers = this.getAuthHeadersForFormData();
    if (!headers) {
      return throwError(() => new Error('No token available'));
    }
    
    const formData = new FormData();
    formData.append('photo', file);
    
    return this.http.post(`${this.apiUrl}/photo`, formData, { 
      headers,
      reportProgress: true,
      observe: 'events'
    }).pipe(
      catchError(error => {
        console.error('Error uploading profile photo', error);
        if (error.status === 401) {
          this.router.navigate(['/login']);
        }
        return throwError(error);
      })
    );
  }
}