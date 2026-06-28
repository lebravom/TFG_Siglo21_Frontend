import { Routes } from '@angular/router';
import { MedicionesDashboard } from './features/dashboard/dashboard';
import { Procesar } from './features/procesar/procesar';
import { Analytics } from './features/analytics/analytics';
import { redirigirDashboardSiAutenticado, redirigirLoginSiNoAutenticado } from './shared/guards/auth.guards';

export const routes: Routes = [
    {
        path: '',
        pathMatch: 'full',
        redirectTo: '/dashboard'
    },
    {
        path: 'login',
        loadComponent: () => import('./features/login/login').then(m => m.Login),
        canActivate: [redirigirDashboardSiAutenticado()]
    },
    {
        path: '',
        loadComponent: () => import('./shared/layout/layout').then(m => m.Layout),
        canActivate: [redirigirLoginSiNoAutenticado()],
        children: [
        {
            path: 'dashboard',
            component: MedicionesDashboard
        },
        {
            path: 'procesar-medicion',
            component: Procesar
        },
        {
            path: 'analytics',
            component: Analytics
        }]
    }
    
];
