import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';

@Injectable({
  providedIn: 'root',
})
export class AuthGuard implements CanActivate {
  constructor(private router: Router) {
    console.log('AuthGuard initialisé');
  }

  canActivate(): boolean {
    console.log('AuthGuard vérification...');
    
    const token = localStorage.getItem('token');
    console.log('Token trouvé:', token ? 'oui' : 'non');

    if (!token) {
      console.log('Accès refusé - pas de token, redirection vers login');
      this.router.navigate(['/login']);
      return false;
    }

    console.log('Accès autorisé par AuthGuard');
    return true;
  }
}