import { Component } from '@angular/core';
import { FormGroup, FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { UserService } from '../services/user.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [RouterModule, ReactiveFormsModule, CommonModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {
  loginForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private userService: UserService,
    private router: Router
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required]
    });
  }

   onSubmit(): void {
    if (this.loginForm.invalid) {
      console.log('Formulaire invalide', this.loginForm.errors);
      return;
    }

    const formValue = this.loginForm.value;
    console.log('Tentative de connexion avec:', formValue);

    this.userService.login(formValue).subscribe({
      next: (res) => {
        console.log('Réponse du serveur:', res);
        
        if (!res.access_token) {
          console.error('Pas de token dans la réponse');
          throw new Error('No access token in response');
        }

        // Stockage du token et des infos utilisateur
        localStorage.setItem('token', res.access_token);
        const payload = this.parseJwt(res.access_token);
        
        // Stockage de l'ID utilisateur
        const userId = payload.userId || payload.sub;
        if (userId) {
          localStorage.setItem('userId', userId.toString());
        }

        // Gestion du rôle
        const role = payload.role?.toLowerCase(); // Conversion en minuscules
        if (role) {
          localStorage.setItem('role', role);
        }

        console.log('Infos utilisateur:', { userId, role });

        // Redirection en fonction du rôle
        if (role === 'patient') {
          this.router.navigate(['/dash']);
        } else if (role === 'admin') {
          this.router.navigate(['/admin']);
        } else {
          this.router.navigate(['/unauthorized']);
        }
      },
      error: (err) => {
        console.error('Erreur de connexion:', err);
        alert('Erreur de connexion : ' + (err.error?.message || 'Vérifiez votre email ou mot de passe.'));
      }
    });
  }

  private parseJwt(token: string): any {
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split('')
          .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );
      return JSON.parse(jsonPayload);
    } catch (e) {
      console.error('Erreur lors du parsing du JWT:', e);
      return {};
    }
  }
}