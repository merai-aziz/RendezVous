import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, Router } from '@angular/router';

@Injectable({
  providedIn: 'root',
})
export class RoleGuard implements CanActivate {
  constructor(private router: Router) {
    console.log('RoleGuard initialisé');
  }

  canActivate(route: ActivatedRouteSnapshot): boolean {
    console.log('RoleGuard activé pour la route:', route.routeConfig?.path);
    
    const token = localStorage.getItem('token');
    console.log('Token récupéré:', token ? 'présent' : 'absent');

    if (!token) {
      console.log('Pas de token, redirection vers login');
      this.router.navigate(['/login']);
      return false;
    }

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const role = payload.role.toLowerCase(); // Normalisation en minuscules
      
      console.log('Rôle normalisé extrait du token:', role);
      console.log('Rôles autorisés:', route.data['roles']);

      const allowedRoles = (route.data['roles'] as Array<string>).map(r => r.toLowerCase()); // Normalisation des rôles autorisés
      
      if (!allowedRoles || allowedRoles.length === 0) {
        console.error('Aucun rôle autorisé défini pour cette route');
        this.router.navigate(['/unauthorized']);
        return false;
      }

      const isAllowed = allowedRoles.includes(role);
      console.log('Accès autorisé:', isAllowed);

      if (isAllowed) {
        return true;
      } else {
        console.log('Rôle non autorisé, redirection vers unauthorized');
        this.router.navigate(['/unauthorized']);
        return false;
      }
    } catch (e) {
      console.error('Erreur dans RoleGuard:', e);
      this.router.navigate(['/login']);
      return false;
    }
  }
}