import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class EtablissementService {
  private baseUrl = 'http://localhost:3000/etablissements';

  constructor(private http: HttpClient) {}

  getEtablissements(): Observable<any> {
    return this.http.get(this.baseUrl);
  }

  getServicesByEtablissement(etabId: number): Observable<any> {
    return this.http.get(`${this.baseUrl}/${etabId}/services`);
  }
}