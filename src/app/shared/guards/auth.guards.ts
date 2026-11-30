import { inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { AppStore } from '../../app.store';

export function isAdministratorRole(role: string | undefined): boolean {
    const normalizedRole = role?.trim().toLowerCase();
    return normalizedRole === 'admin' || normalizedRole === 'administrador';
}

export function redirigirLoginSiNoAutenticado(): CanActivateFn {
    return (route, state) => {
        const appStore = inject(AppStore);
        const router = inject(Router);
        
        // Verificamos tanto el localStorage como el store global
        const token = localStorage.getItem('token');
        const user = appStore.user();

        // Si no hay token ni usuario, redirigimos al login
        if (!token && !user) {
            return router.parseUrl('/login');
        }
        return true;
    }
}

export function soloAdministrador(): CanActivateFn {
    return () => {
        const router = inject(Router);
        const http = inject(HttpClient);
        const token = localStorage.getItem('token');

        if (!token) {
            return router.parseUrl('/login');
        }

        return http.get<{ role?: string; rol?: string }>(
            'http://localhost:8000/api/v1/usuarios/yo',
            { headers: { Authorization: `Bearer ${token}` } }
        ).pipe(
            map(user => isAdministratorRole(user.rol ?? user.role)
                ? true
                : router.parseUrl('/dashboard')),
            catchError(error => {
                console.error('No se pudo verificar el rol del usuario', error);
                return of(router.parseUrl('/login'));
            })
        );
    };
}

export function redirigirDashboardSiAutenticado(): CanActivateFn {
    return (route, state) => {
        const appStore = inject(AppStore);
        const router = inject(Router);

        const token = localStorage.getItem('token');
        const user = appStore.user();

        if (token || user) {
            return router.parseUrl('/dashboard');
        }
        return true;
    }
}