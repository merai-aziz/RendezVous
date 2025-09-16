// src/app/pages/profile/profile.component.ts
import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { CommonModule, DatePipe } from '@angular/common';
import { ProfileService } from '../services/profile/profile.service';
import { BrowserModule } from '@angular/platform-browser';
import { HttpEventType } from '@angular/common/http';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [RouterModule,CommonModule,FormsModule,ReactiveFormsModule],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.css',
  providers: [DatePipe]
})
export class ProfileComponent implements OnInit {
 @ViewChild('fileInput') fileInput!: ElementRef;
  
  profileForm: FormGroup;
  isEditing = false;
  userData: any;
  profileData: any;
  stats: any;
  profileImage: string = '/images/default-profile.jpg';
  selectedFile: File | null = null;
  uploadProgress: number | null = null;
  isLoading: boolean = true;
  errorMessage: string = '';
  successMessage: string = '';
  originalFormData: any = {};

  constructor(
    private profileService: ProfileService,
    private fb: FormBuilder,
    private router: Router,
    private datePipe: DatePipe
  ) {
    // Initialisation du formulaire avec tous les champs désactivés
    this.profileForm = this.fb.group({
      dateNaissance: new FormControl({ value: '', disabled: true }),
      sexe: new FormControl({ value: '', disabled: true }),
      adresse: new FormControl({ value: '', disabled: true }),
      groupeSanguin: new FormControl({ value: '', disabled: true }),
      poids: new FormControl({ value: '', disabled: true }, Validators.min(0)),
      taille: new FormControl({ value: '', disabled: true }, Validators.min(0)),
      medecinTraitant: new FormControl({ value: '', disabled: true }),
      allergies: new FormControl({ value: '', disabled: true }),
      antecedents: new FormControl({ value: '', disabled: true })
    });
  }

  ngOnInit(): void {
    const token = localStorage.getItem('token');
    if (!token) {
      this.errorMessage = 'Vous devez être connecté pour accéder à votre profil';
      this.isLoading = false;
      setTimeout(() => {
        this.router.navigate(['/login']);
      }, 2000);
      return;
    }
    
    this.loadProfile();
  }

  loadProfile(): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';
    
    this.profileService.getProfile().subscribe({
      next: (data) => {
        this.userData = data.user;
        this.profileData = data.profile || {};
        this.stats = data.stats;
        
        if (this.profileData.photo) {
          this.profileImage = `http://localhost:3000${this.profileData.photo}`;
        } else {
          this.profileImage = '/images/default-profile.jpg';
        }
        
        const formData = {
          dateNaissance: this.profileData.dateNaissance 
            ? this.datePipe.transform(this.profileData.dateNaissance, 'yyyy-MM-dd') 
            : null,
          sexe: this.profileData.sexe || '',
          adresse: this.profileData.adresse || '',
          groupeSanguin: this.profileData.groupeSanguin || '',
          poids: this.profileData.poids || '',
          taille: this.profileData.taille || '',
          medecinTraitant: this.profileData.medecinTraitant || '',
          allergies: this.profileData.allergies || '',
          antecedents: this.profileData.antecedents || ''
        };
        
        this.originalFormData = { ...formData };
        this.profileForm.patchValue(formData);
        
        // S'assurer que le formulaire est désactivé après le chargement
        if (!this.isEditing) {
          this.profileForm.disable();
        }
        
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error loading profile', err);
        this.isLoading = false;
        
        if (err.message === 'No token available' || err.status === 401) {
          this.errorMessage = 'Session expirée. Veuillez vous reconnecter.';
          setTimeout(() => {
            this.router.navigate(['/login']);
          }, 2000);
        } else {
          this.errorMessage = 'Erreur lors du chargement du profil. Veuillez réessayer.';
        }
      }
    });
  }

  toggleEdit(): void {
    this.isEditing = !this.isEditing;
    if (this.isEditing) {
      this.profileForm.enable();
    } else {
      // Annuler les modifications
      this.profileForm.patchValue(this.originalFormData);
      this.profileForm.disable();
    }
  }

  saveProfile(): void {
    if (this.profileForm.valid) {
      this.isLoading = true;
      this.profileService.updateProfile(this.profileForm.value).subscribe({
        next: (response) => {
          this.isEditing = false;
          this.profileForm.disable();
          this.successMessage = 'Profil mis à jour avec succès!';
          this.originalFormData = { ...this.profileForm.value };
          this.loadProfile();
        },
        error: (err) => {
          console.error('Error updating profile', err);
          this.isLoading = false;
          
          if (err.message === 'No token available' || err.status === 401) {
            this.errorMessage = 'Session expirée. Veuillez vous reconnecter.';
            setTimeout(() => {
              this.router.navigate(['/login']);
            }, 2000);
          } else {
            this.errorMessage = 'Erreur lors de la mise à jour du profil. Veuillez réessayer.';
          }
        }
      });
    } else {
      this.errorMessage = 'Veuillez corriger les erreurs dans le formulaire avant de soumettre.';
    }
  }

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      if (!file.type.match('image.*')) {
        this.errorMessage = 'Veuillez sélectionner une image valide (JPG, PNG, GIF)';
        return;
      }
      
      if (file.size > 5 * 1024 * 1024) {
        this.errorMessage = 'L\'image ne doit pas dépasser 5MB';
        return;
      }
      
      this.selectedFile = file;
      this.errorMessage = '';
      
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.profileImage = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  }

  uploadPhoto(): void {
    if (!this.selectedFile) return;
    
    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';
    
    this.profileService.uploadProfilePhoto(this.selectedFile).subscribe({
      next: (event: any) => {
        if (event.type === HttpEventType.UploadProgress) {
          this.uploadProgress = Math.round(100 * event.loaded / event.total);
        } else if (event.type === HttpEventType.Response) {
          this.uploadProgress = null;
          this.selectedFile = null;
          this.isLoading = false;
          
          if (event.body && event.body.photoUrl) {
            this.profileImage = `http://localhost:3000${event.body.photoUrl}`;
            this.successMessage = 'Photo de profil mise à jour avec succès!';
          }
          
          this.loadProfile();
        }
      },
      error: (err) => {
        console.error('Error uploading photo', err);
        this.uploadProgress = null;
        this.isLoading = false;
        
        if (err.message === 'No token available' || err.status === 401) {
          this.errorMessage = 'Session expirée. Veuillez vous reconnecter.';
          setTimeout(() => {
            this.router.navigate(['/login']);
          }, 2000);
        } else {
          this.errorMessage = 'Erreur lors du téléchargement de la photo. Veuillez réessayer.';
        }
      }
    });
  }

  getPatientSince(): string {
    if (!this.userData?.createdAt) return 'quelque temps';
    
    const createdAt = new Date(this.userData.createdAt);
    return this.datePipe.transform(createdAt, 'longDate') || 'quelque temps';
  }

  logout(): void {
    localStorage.removeItem('token');
    this.router.navigate(['/login']);
  }
}