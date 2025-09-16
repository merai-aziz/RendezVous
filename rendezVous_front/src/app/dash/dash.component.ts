import { Component, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { RendezVousService } from '../services/rendezvous.service';
import { UserService } from '../services/user.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-dash',
  standalone: true,
  imports: [RouterModule,CommonModule,FormsModule],
  templateUrl: './dash.component.html',
  styleUrl: './dash.component.css'
})
export class DashComponent implements OnInit {
  userFullName: string = '';
  acceptedAppointments: number = 0;
  pendingAppointments: number = 0;
  rejectedAppointments: number = 0;
  establishmentsCount: number = 0;
  upcomingAppointments: any[] = [];
  unreadNotifications: number = 3;
  notifications: any[] = [];
  showNotificationsModal: boolean = false;
  modifyData: any = {};
  isLoading: boolean = true;
  errorMessage: string | null = null;

  constructor(
    private rdvService: RendezVousService,
    private userService: UserService,
    private router : Router
  ) {}

  ngOnInit(): void {
    this.loadUserProfile();
    this.loadDashboardData();
  }



  loadUserProfile(): void {
    // 1. Effacez le cache avant de charger
    localStorage.removeItem('user');
    
    // 2. Chargez depuis l'API seulement
    this.userService.getCurrentUser().subscribe({
      next: (user) => {
        this.userFullName = `${user.prenom} ${user.nom}`;
      },
      error: () => {
        this.userFullName = 'Utilisateur';
      }
    });
  }
   loadDashboardData(): void {
    this.isLoading = true;
    this.errorMessage = null;
    
    this.rdvService.getPatientRdvs().subscribe({
      next: (data) => {
        console.log('Rendez-vous reçus:', data);
        this.processAppointmentData(data);
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Erreur:', err);
        this.errorMessage = 'Impossible de charger les rendez-vous. Veuillez réessayer.';
        this.isLoading = false;
      }
    });
  }

  private processAppointmentData(data: any[]): void {
    if (!data || data.length === 0) {
      this.errorMessage = 'Aucun rendez-vous trouvé.';
      return;
    }

    this.acceptedAppointments = data.filter(rdv => 
      rdv.statut === 'ACCEPTE' || rdv.statut === 'accepte'
    ).length;

    this.pendingAppointments = data.filter(rdv => 
      rdv.statut === 'EN_COURS' || rdv.statut === 'en_cours'
    ).length;

    this.rejectedAppointments = data.filter(rdv => 
      rdv.statut === 'REFUSE' || rdv.statut === 'refuse'
    ).length;

    // Établissements uniques
    const establishments = new Set();
    data.forEach(rdv => {
      if (rdv.etablissement && rdv.etablissement.id) {
        establishments.add(rdv.etablissement.id);
      }
    });
    this.establishmentsCount = establishments.size;

    // Prochains RDV
    this.upcomingAppointments = data
      .filter(rdv => 
        (rdv.statut === 'ACCEPTE' || rdv.statut === 'accepte' || 
         rdv.statut === 'EN_COURS' || rdv.statut === 'en_cours') &&
        rdv.dateRdv
      )
      .sort((a, b) => {
        const dateA = a.dateRdv ? new Date(a.dateRdv).getTime() : 0;
        const dateB = b.dateRdv ? new Date(b.dateRdv).getTime() : 0;
        return dateA - dateB;
      })
      .slice(0, 3);
  }

  getStatusClass(status: string): string {
    if (!status) return '';
    return status.toLowerCase().replace('_', '-');
  }

  getStatusDisplay(status: string): string {
    const statusMap: {[key: string]: string} = {
      'en_cours': 'En cours',
      'accepte': 'Accepté',
      'refuse': 'Refusé',
      'annule': 'Annulé'
    };
    return statusMap[status.toLowerCase()] || status;
  }

  openModifyModal(rdv: any): void {
    this.modifyData = {
      id: rdv.id,
      motifConsultation: rdv.motifConsultation,
      niveauUrgence: rdv.niveauUrgence
    };
  }

  modifyRdv(): void {
    if (!this.modifyData.id) return;
    
    this.rdvService.patientModifyRdv(this.modifyData.id, {
      motifConsultation: this.modifyData.motifConsultation,
      niveauUrgence: this.modifyData.niveauUrgence
    }).subscribe({
      next: () => {
        this.loadDashboardData();
        this.closeModal();
      },
      error: (err) => console.error('Error modifying RDV:', err)
    });
  }

  cancelRdv(rdvId: number): void {
    if (confirm('Êtes-vous sûr de vouloir annuler ce rendez-vous ?')) {
      this.rdvService.patientCancelRdv(rdvId).subscribe({
        next: () => this.loadDashboardData(),
        error: (err) => console.error('Error canceling RDV:', err)
      });
    }
  }

  closeModal(): void {
    this.modifyData = {};
  }

  showNotifications(): void {
    this.showNotificationsModal = true;
    // Marquer les notifications comme lues
    this.unreadNotifications = 0;
  }

  closeNotifications(): void {
    this.showNotificationsModal = false;
  }

  contactSupport(): void {
    // Implémentez la logique pour contacter le support
    alert('Fonctionnalité de contact du support à implémenter');
  }

  logout(): void {
    localStorage.removeItem('token');
    this.router.navigate(['/login']);
  }

}
