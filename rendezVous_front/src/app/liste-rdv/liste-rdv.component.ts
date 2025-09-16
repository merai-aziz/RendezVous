import { Component, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { RendezVousService } from '../services/rendezvous.service';
import { UserService } from '../services/user.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-liste-rdv',
  standalone: true,
  imports: [RouterModule, FormsModule, CommonModule],
  templateUrl: './liste-rdv.component.html',
  styleUrl: './liste-rdv.component.css'
})
export class ListeRdvComponent  implements OnInit {
  rdvs: any[] = [];
  filteredRdvs: any[] = [];
  selectedStatus: string = 'tous';
  searchTerm: string = '';
  selectedRdv: any = null;
  modifyData: any = {};
  selectedFile: any;
   isPatientCancelling: boolean = false;
  cancellationReason: string = '';


  constructor(
    private rdvService: RendezVousService,
    private userService: UserService,
    private router : Router
  ) {}

  ngOnInit(): void {
    this.loadRdvs();
  }

  loadRdvs(): void {
    this.rdvService.getPatientRdvs().subscribe({
      next: (data) => {
        // Par défaut, les nouveaux rendez-vous ont le statut "en_cours"
        this.rdvs = data.map(rdv => {
          if (!rdv.statut) {
            rdv.statut = 'en_cours';
          }
          return rdv;
        });
        this.filterRdvs();
        console.log('RDVs loaded:', data);
      },
      error: (err) => console.error('Error loading RDVs:', err)
    });
  }

  onStatusChange(status: string): void {
    this.selectedStatus = status;
    this.filterRdvs();
  }

  onSearchChange(term: string): void {
    this.searchTerm = term;
    this.filterRdvs();
  }

  filterRdvs(): void {
    this.filteredRdvs = this.rdvs.filter(rdv => {
      const matchesStatus = this.selectedStatus === 'tous' || 
                          rdv.statut.toLowerCase().replace('_', '-') === this.selectedStatus;
      const matchesSearch = this.searchTerm === '' ||
                          (rdv.service?.nom?.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
                          rdv.etablissement?.nom?.toLowerCase().includes(this.searchTerm.toLowerCase()));
      return matchesStatus && matchesSearch;
    });
  }

  openDetailsModal(rdv: any): void {
    this.selectedRdv = rdv;
    console.log('Selected RDV:', rdv);
  }

  openModifyModal(rdv: any): void {
    // Vérifier si le rendez-vous est accepté avant d'autoriser la modification
    if (rdv.statut.toLowerCase() === 'accepte' || rdv.statut.toLowerCase() === 'accepté') {
      this.modifyData = {
        id: rdv.id,
        motifConsultation: rdv.motifConsultation,
        niveauUrgence: rdv.niveauUrgence
      };
    }
  }

  modifyRdv(): void {
    if (!this.modifyData.id) return;
    
    this.rdvService.patientModifyRdv(this.modifyData.id, {
      motifConsultation: this.modifyData.motifConsultation,
      niveauUrgence: this.modifyData.niveauUrgence,
      // Le statut sera changé côté serveur
    }).subscribe({
      next: () => {
        this.loadRdvs();
        this.closeModal();
      },
      error: (err) => console.error('Error modifying RDV:', err)
    });
  }

  cancelRdv(rdvId: number): void {
    if (confirm('Êtes-vous sûr de vouloir annuler ce rendez-vous ?')) {
      this.rdvService.patientCancelRdv(rdvId).subscribe({
        next: () => this.loadRdvs(),
        error: (err) => console.error('Error canceling RDV:', err)
      });
    }
  }

  closeModal(): void {
    this.selectedRdv = null;
    this.modifyData = {};
  }

  getStatusClass(status: string): string {
    if (!status) return '';
    return status.toLowerCase().replace('_', '-');
  }

  getStatusDisplay(status: string): string {
    if (!status) return '';
    
    const statusMap: {[key: string]: string} = {
      'en_cours': 'En cours',
      'accepte': 'Accepté',
      'refuse': 'Refusé',
      'en-cours': 'En cours',
      'accepté': 'Accepté',
      'refusé': 'Refusé'
    };
    
    return statusMap[status.toLowerCase()] || status;
  }

  canModifyOrCancel(rdv: any): boolean {
    const status = rdv.statut.toLowerCase();
    return status === 'accepte' || status === 'accepté';
  }

  getModalTitle(): string {
    if (!this.selectedRdv) return '';
    return `Détails du rendez-vous - ${this.getStatusDisplay(this.selectedRdv.statut)}`;
  }

  onFileChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.selectedFile = input.files[0];
    }
  }


  
  logout(): void {
    localStorage.removeItem('token');
    this.router.navigate(['/login']);
  }


}

