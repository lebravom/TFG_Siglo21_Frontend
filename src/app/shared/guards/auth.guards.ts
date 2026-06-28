import { CanActivateFn, Router } from "@angular/router";
import { AppStore } from "../../app.store";
import { inject } from "@angular/core";

export function redirigirLoginSiNoAutenticado(): CanActivateFn {
    return (route) => {
        const user = inject(AppStore).user();
        const router = inject(Router);
        if (!user) {
            return router.parseUrl('/login');
        }
        return true;
    }
}

export function redirigirDashboardSiAutenticado(): CanActivateFn {
    return (route) => {
        const user = inject(AppStore).user();
        const router = inject(Router);
        if (user) {
            return router.parseUrl('/dashboard');
        }
        return true;
    }
}