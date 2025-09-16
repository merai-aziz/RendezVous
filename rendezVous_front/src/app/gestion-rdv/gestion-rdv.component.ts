import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { RendezVousService } from '../services/rendezvous.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-gestion-rdv',
  standalone: true,
  imports: [RouterModule,CommonModule,FormsModule],
  templateUrl: './gestion-rdv.component.html',
  styleUrl: './gestion-rdv.component.css'
})
export class GestionRdvComponent implements OnInit {
  rdvs: any[] = [];
  filteredRdvs: any[] = [];
  selectedStatus: string = 'tous';
  searchTerm: string = '';
  selectedRdv: any = null;
  rejectionReason: string = '';
  proposedDate: string = '';
  proposedTime: string = '';

   @ViewChild('acceptModal') acceptModal!: ElementRef;
  @ViewChild('rejectModal') rejectModal!: ElementRef;
  @ViewChild('detailsModal') detailsModal!: ElementRef;

  constructor(private rdvService: RendezVousService,
    private router : Router
  ) {}

  ngOnInit(): void {
    this.loadRdvs();
  }

  loadRdvs(): void {
    this.rdvService.getAdminRdvs().subscribe({
      next: (data) => {
        this.rdvs = data;
        this.filterRdvs();
      },
      error: (err) => console.error('Erreur:', err)
    });
  }

  onStatusChange(status: string): void {
    this.selectedStatus = status;
    this.filterRdvs();
  }

  onSearchChange(term: string): void {
    this.searchTerm = term.toLowerCase();
    this.filterRdvs();
  }

  filterRdvs(): void {
    this.filteredRdvs = this.rdvs.filter(rdv => {
      const matchesStatus = this.selectedStatus === 'tous' || 
                          rdv.statut.toLowerCase() === this.selectedStatus.toLowerCase();
      
      const matchesSearch = this.searchTerm === '' ||
                          rdv.user.prenom.toLowerCase().includes(this.searchTerm) ||
                          rdv.user.nom.toLowerCase().includes(this.searchTerm) ||
                          rdv.service.nom.toLowerCase().includes(this.searchTerm);
      
      return matchesStatus && matchesSearch;
    });
  }



  openAcceptModal(rdv: any): void {
    this.selectedRdv = rdv;
    this.proposedDate = '';
    this.proposedTime = '';
    this.acceptModal.nativeElement.style.display = 'block';
  }

  confirmAccept(): void {
    if (!this.proposedDate || !this.proposedTime) {
      alert('Veuillez spécifier une date et une heure');
      return;
    }

    this.rdvService.adminUpdateRdv(this.selectedRdv.id, {
      statut: 'ACCEPTE',
      dateRdv: this.proposedDate,
      heureRdv: this.proposedTime
    }).subscribe({
      next: () => {
        this.loadRdvs(); // Recharge les données pour voir le changement
        this.closeAcceptModal();
        alert('Rendez-vous accepté avec succès');
      },
      error: (err) => {
        console.error('Erreur:', err);
        alert('Une erreur est survenue lors de l\'acceptation');
      }
    });
  }


 openRejectModal(rdv: any): void {
    this.selectedRdv = rdv;
    this.rejectionReason = '';
    this.rejectModal.nativeElement.style.display = 'block';
  }

  confirmReject(): void {
    if (!this.rejectionReason) {
      alert('Veuillez spécifier un motif de refus');
      return;
    }

    this.rdvService.adminUpdateRdv(this.selectedRdv.id, {
      statut: 'REFUSE',
      causeRefus: this.rejectionReason
    }).subscribe({
      next: () => {
        this.loadRdvs(); // Recharge les données pour voir le changement
        this.closeRejectModal();
        alert('Rendez-vous refusé avec succès');
      },
      error: (err) => {
        console.error('Erreur:', err);
        alert('Une erreur est survenue lors du refus');
      }
    });
  }




  closeAcceptModal(): void {
    this.acceptModal.nativeElement.style.display = 'none';
  }

  closeRejectModal(): void {
    this.rejectModal.nativeElement.style.display = 'none';
  }


  openDetailsModal(rdv: any): void {
    this.selectedRdv = rdv;
    this.detailsModal.nativeElement.style.display = 'block';
  }

  closeDetailsModal(): void {
    this.detailsModal.nativeElement.style.display = 'none';
  }

  acceptRdv(rdv: any): void {
    if (!this.proposedDate || !this.proposedTime) {
      alert('Veuillez spécifier une date et une heure');
      return;
    }

    this.rdvService.adminUpdateRdv(rdv.id, {
      statut: 'ACCEPTE',
      dateRdv: this.proposedDate,
      heureRdv: this.proposedTime
    }).subscribe({
      next: () => {
        this.loadRdvs();
        this.proposedDate = '';
        this.proposedTime = '';
      },
      error: (err) => console.error('Erreur:', err)
    });
  }

  rejectRdv(): void {
    if (!this.rejectionReason) {
      alert('Veuillez spécifier un motif de refus');
      return;
    }

    this.rdvService.adminUpdateRdv(this.selectedRdv.id, {
      statut: 'REFUSE',
      causeRefus: this.rejectionReason
    }).subscribe({
      next: () => {
        this.loadRdvs();
        this.closeRejectModal();
      },
      error: (err) => console.error('Erreur:', err)
    });
  }

  getStatusClass(status: string): string {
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

  canAcceptOrReject(rdv: any): boolean {
    return rdv.statut.toLowerCase() === 'en_cours' || 
           rdv.statut.toLowerCase() === 'en-cours';
  }
  logout(): void {
    localStorage.removeItem('token');
    this.router.navigate(['/login']);
  }

}
