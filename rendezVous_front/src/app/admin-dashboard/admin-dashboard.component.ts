import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { RendezVousService } from '../services/rendezvous.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UserService } from '../services/user.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [RouterModule,CommonModule,FormsModule],
  templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.css'
})
export class AdminDashboardComponent implements OnInit {
  adminName: string = '';
  etablissementName: string = '';
  stats: any = {
    pending: 0,
    confirmed: 0,
    rejected: 0,
    total: 0
  };
  todayStats: any = {
    pending: 0,
    confirmed: 0,
    rejected: 0
  };
  servicesStats: any[] = [];
  recentActivities: any[] = [];
  recentAppointments: any[] = [];
  monthGrowth: number = 0;
  maxServiceCount: number = 0;
  isLoading: boolean = true;
  errorMessage: string | null = null;

  constructor(
    private rdvService: RendezVousService,
    private userService: UserService,
    private router : Router
  ) {}

  ngOnInit(): void {
    this.loadAdminAndEstablishmentInfo();
  }

loadAdminAndEstablishmentInfo(): void {
  this.userService.getCurrentUser().subscribe({
    next: (user) => {
      this.adminName = `Dr. ${user.prenom} ${user.nom}`;
      
      // Correction pour récupérer le nom de l'établissement
      if (user.etablissement) {
        this.etablissementName = user.etablissement.nom;
      } else {
        // Si l'admin n'a pas d'établissement, on charge l'établissement séparément
        this.userService.getAdminEtablissement(user.id).subscribe({
          next: (etablissement) => {
            this.etablissementName = etablissement.nom;
          },
          error: () => {
            this.etablissementName = 'Hôpital Central'; // Valeur par défaut
          }
        });
      }
      
      this.loadDashboardData();
    },
    error: (err) => {
      console.error('Error loading admin info:', err);
      this.etablissementName = 'Hôpital Central'; // Valeur par défaut en cas d'erreur
      this.errorMessage = 'Erreur de chargement des informations admin';
      this.isLoading = false;
    }
  });
}
  loadDashboardData(): void {
    this.isLoading = true;
    this.errorMessage = null;

    this.rdvService.getDashboardData().subscribe({
      next: (data) => {
        if (!data) {
          this.errorMessage = 'Aucune donnée reçue';
          return;
        }

        this.stats = {
          pending: data.stats?.en_cours || 0,
          confirmed: data.stats?.accepte || 0,
          rejected: data.stats?.refuse || 0,
          total: data.stats?.total || 0
        };

        this.todayStats = {
          pending: data.todayStats?.en_cours || 0,
          confirmed: data.todayStats?.accepte || 0,
          rejected: data.todayStats?.refuse || 0
        };

        this.servicesStats = data.servicesStats || [];
        this.recentActivities = data.recentActivities || [];
        this.monthGrowth = data.monthGrowth || 0;
        this.maxServiceCount = data.maxServiceCount || 1;
        
        this.loadRecentAppointments();
      },
      error: (err) => {
        console.error('Error loading dashboard data:', err);
        this.errorMessage = 'Erreur de chargement des données';
        this.isLoading = false;
      }
    });
  }

  loadRecentAppointments(): void {
    this.rdvService.getRecentAppointments().subscribe({
      next: (appointments) => {
        this.recentAppointments = appointments?.slice(0, 2) || [];
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error loading recent appointments:', err);
        this.isLoading = false;
      }
    });
  }

  getWeeklyAverage(): number {
    return this.stats.confirmed > 0 ? Math.floor(this.stats.confirmed / 7) : 0;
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

   logout(): void {
    localStorage.removeItem('token');
    this.router.navigate(['/login']);
  }
}