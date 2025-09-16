import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { UserService } from './user.service';

@Injectable({
  providedIn: 'root'
})
export class RendezVousService {
  private baseUrl = 'http://localhost:3000/rendezvous';
  private apiUrl = 'http://localhost:3000/api/rendezvous/admin'; 

  constructor(private http: HttpClient , private userService: UserService) {}


 private getHeaders() {
    return new HttpHeaders({
      'Authorization': `Bearer ${this.userService.getToken()}`
    });
  }


  createRendezVous(formData: FormData): Observable<any> {
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${localStorage.getItem('token')}`
    });
    
    return this.http.post(`${this.baseUrl}/create`, formData, { headers });
  }

  getEtablissements(): Observable<any[]> {
    return this.http.get<any[]>('http://localhost:3000/etablissement');
  }

getServicesByEtablissement(etablissementId: number): Observable<any[]> {
    return this.http.get<any[]>(`http://localhost:3000/etablissement/${etablissementId}/services`);
  }
  getGouvernorats(): Observable<any[]> {
    return this.http.get<any[]>('http://localhost:3000/gouvernorat');
  }

 getEtablissementsByGouvernorat(gouvernorat: string): Observable<any[]> {
  return this.http.get<any[]>(`http://localhost:3000/etablissement?gouvernorat=${encodeURIComponent(gouvernorat)}`);
}



  getPatientRdvs(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/me`, { headers: this.getHeaders() });
  }

  updateRdvStatus(rdvId: number, newStatus: string, dateRdv?: string, heureRdv?: string, causeRefus?: string): Observable<any> {
    const body = { 
      statut: newStatus,
      dateRdv,
      heureRdv,
      causeRefus 
    };
    return this.http.patch(`${this.baseUrl}/etat/${rdvId}`, body, { headers: this.getHeaders() });
  }

  modifyRdv(rdvId: number, modifications: any): Observable<any> {
    return this.http.patch(`${this.baseUrl}/modifier/${rdvId}`, modifications, { headers: this.getHeaders() });
  }

  patientCancelRdv(rdvId: number): Observable<any> {
    return this.http.patch(`${this.baseUrl}/patient-annuler/${rdvId}`, {}, { 
      headers: this.getHeaders() 
    });
  }

  patientModifyRdv(rdvId: number, modifications: any): Observable<any> {
    return this.http.patch(`${this.baseUrl}/patient-modifier/${rdvId}`, modifications, { 
      headers: this.getHeaders() 
    });
  }

 getAdminRdvs(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/admin/etablissement`, { 
      headers: this.getHeaders() 
    });
  }

  adminUpdateRdv(
    rdvId: number, 
    updateData: { 
      statut: string, 
      dateRdv?: string, 
      heureRdv?: string, 
      causeRefus?: string 
    }
  ): Observable<any> {
    return this.http.patch(
      `${this.baseUrl}/admin/update/${rdvId}`, 
      updateData, 
      { headers: this.getHeaders() }
    );
  }


getDashboardData(): Observable<any> {
  return this.http.get(`${this.baseUrl}/admin/dashboard`, { 
    headers: this.getHeaders() 
  });
}

getRecentAppointments(): Observable<any[]> {
  return this.http.get<any[]>(`${this.baseUrl}/admin/recent-appointments`, { 
    headers: this.getHeaders() 
  });
}}