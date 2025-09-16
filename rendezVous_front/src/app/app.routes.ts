import { Routes } from '@angular/router';
import { AdminDashboardComponent } from './admin-dashboard/admin-dashboard.component';
import { LandingComponent } from './landing/landing.component';
import { LoginComponent } from './login/login.component';
import { RegisterComponent } from './register/register.component';
import { DashComponent } from './dash/dash.component';
import { NewComponent } from './new/new.component';
import { ProfileComponent } from './profile/profile.component';
import { ListeRdvComponent } from './liste-rdv/liste-rdv.component';
import { GestionRdvComponent } from './gestion-rdv/gestion-rdv.component';
import { PatientComponent } from './patient/patient.component';
import { RoleGuard } from './guards/role.guard';
import { AuthGuard } from './guards/auth.guard';
import { UnauthorizedComponent } from './unauthorized/unauthorized.component';

export const routes: Routes = [
  { path: '', redirectTo: '/landing', pathMatch: 'full' },
  { path: 'landing', component: LandingComponent },


  { path: 'register', component: RegisterComponent },
  { path: 'login', component: LoginComponent },
  { path: 'unauthorized', component: UnauthorizedComponent },





{
    path: 'admin',
    component: AdminDashboardComponent,
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: ['admin'] }
  },


  {
    path: 'ges',
    component: GestionRdvComponent,
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: ['admin'] }
  },


    {
    path: 'pat',
    component: PatientComponent,
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: ['admin'] }
  },


  {
    path: 'dash',
    component: DashComponent,
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: ['patient'] }
  },

   {
    path: 'new',
    component: NewComponent,
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: ['patient'] }
  },



     {
    path: 'prof',
    component: ProfileComponent,
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: ['patient'] }
  },



     {
    path: 'liste',
    component: ListeRdvComponent,
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: ['patient'] }
  },



  








];

