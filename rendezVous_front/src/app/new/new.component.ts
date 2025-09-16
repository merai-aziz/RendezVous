import { Component, OnInit } from '@angular/core';
import { Router, RouterLinkWithHref, RouterModule } from '@angular/router';
import { RendezVousService } from '../services/rendezvous.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { UserService } from '../services/user.service';

@Component({
  selector: 'app-new',
  standalone: true,
  imports: [CommonModule, FormsModule,RouterModule],
  templateUrl: './new.component.html',
  styleUrls: ['./new.component.css']
})
export class NewComponent implements OnInit {
  currentStep = 1;
  totalSteps = 4;
  
  // Données du formulaire
  etablissementId: number = 0;
  serviceId: number = 0;
  gouvernorat: string = '';
  niveauUrgence: string = '';
  motifConsultation: string = '';
  pieceJointe: File | null = null;
  
  // Données pour l'affichage
  etablissements: any[] = [];
  services: any[] = [];
  gouvernorats: any[] = [];
  selectedEtablissement: any = null;
  selectedService: any = null;
  fileName: string = '';

  constructor(
    private rdvService: RendezVousService,
    private userService: UserService,
    private router: Router
  ) {}

   ngOnInit(): void {
    this.loadGouvernorats(); // Charger seulement les gouvernorats au début
  }

  // Nouvelle méthode pour charger les établissements par gouvernorat
  onGouvernoratSelected(): void {
    if (!this.gouvernorat) {
      this.etablissements = [];
      return;
    }
    
    this.rdvService.getEtablissementsByGouvernorat(this.gouvernorat).subscribe({
      next: (data) => {
        this.etablissements = data;
        this.etablissementId = 0; // Reset la sélection
        this.services = []; // Reset les services
        this.currentStep = 2; // Passer à l'étape suivante
        this.updateUI();
      },
      error: (err) => console.error('Erreur:', err)
    });
  }



  private loadEtablissements(): void {
    this.rdvService.getEtablissements().subscribe({
      next: (data) => {
        this.etablissements = data;
      },
      error: (err) => {
        console.error('Erreur lors du chargement des établissements', err);
      }
    });
  }

  private loadGouvernorats(): void {
    this.rdvService.getGouvernorats().subscribe({
      next: (data) => {
        this.gouvernorats = data;
      },
      error: (err) => {
        console.error('Erreur lors du chargement des gouvernorats', err);
      }
    });
  }

 onEtablissementSelected(etablissementId: number): void {
  if (!etablissementId) return;
  
  this.etablissementId = etablissementId;
  this.selectedEtablissement = this.etablissements.find(e => e.id === etablissementId) || null;
  this.services = []; // Reset services
  this.serviceId = 0; // Reset service selection
  
  this.rdvService.getServicesByEtablissement(etablissementId).subscribe({
    next: (data) => {
      this.services = data;
      this.currentStep = 3; // Passer directement à l'étape des services
      this.updateUI();
    },
    error: (err) => {
      console.error('Erreur lors du chargement des services', err);
      this.services = []; // Afficher une liste vide en cas d'erreur
    }
  });
}

  onServiceSelected(serviceId: number): void {
    if (!serviceId) return;
    
    this.serviceId = serviceId;
    this.selectedService = this.services.find(s => s.id === serviceId) || null;
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.pieceJointe = input.files[0];
      this.fileName = this.pieceJointe?.name || '';
    } else {
      this.pieceJointe = null;
      this.fileName = '';
    }
  }

  nextStep(): void {
    if (this.validateCurrentStep()) {
      this.currentStep++;
      this.updateUI();
    }
  }

  prevStep(): void {
    this.currentStep--;
    this.updateUI();
  }

  private updateUI(): void {
    const progressPercentage = ((this.currentStep - 1) / (this.totalSteps - 1)) * 100;
    document.documentElement.style.setProperty('--progress', `${progressPercentage}%`);
  }

  private validateCurrentStep(): boolean {
    switch (this.currentStep) {
      case 1:
        if (!this.gouvernorat) {
          alert('Veuillez sélectionner un gouvernorat');
          return false;
        }
        return true;
      case 2:
        if (!this.etablissementId) {
          alert('Veuillez sélectionner un établissement');
          return false;
        }
        return true;
      case 3:
        if (!this.serviceId) {
          alert('Veuillez sélectionner un service');
          return false;
        }
        return true;
      default:
        return true;
    }
  }

 submitForm(): void {
    if (!this.validateCurrentStep()) return;

    if (this.etablissementId <= 0 || this.serviceId <= 0 || !this.gouvernorat) {
      alert('Veuillez compléter tous les champs obligatoires');
      return;
    }

    try {
      const userId = this.userService.getCurrentUserId();

      const formData = new FormData();
      formData.append('etablissementId', this.etablissementId.toString());
      formData.append('serviceId', this.serviceId.toString());
      formData.append('gouvernorat', this.gouvernorat);
      
      if (this.niveauUrgence) formData.append('niveauUrgence', this.niveauUrgence);
      if (this.motifConsultation) formData.append('motifConsultation', this.motifConsultation);
      if (this.pieceJointe) formData.append('pieceJointe', this.pieceJointe);

      this.rdvService.createRendezVous(formData).subscribe({
        next: (response) => {
          alert('Rendez-vous créé avec succès');
          this.router.navigate(['/liste']);
        },
        error: (error) => {
          this.handleError(error);
        }
      });
    } catch (error) {
      this.handleError(error);
    }
  }

  private handleError(error: any): void {
    console.error('Error:', error);
    if (error.status === 401 || error.message?.includes('token')) {
      alert('Veuillez vous connecter pour prendre un rendez-vous');
      this.router.navigate(['/login']);
    } else {
      alert(`Erreur: ${error.message || 'Une erreur est survenue'}`);
    }
  }
    logout(): void {
    localStorage.removeItem('token');
    this.router.navigate(['/login']);
  }
}