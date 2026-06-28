import { inject } from "@angular/core";
import { Router } from "@angular/router";
import { patchState, signalStore, withMethods, withState } from "@ngrx/signals";
import { UserRoles } from "./models/user-roles.model";

export interface User {
    email: string;
    name?: string;
    role: UserRoles;
    password: string;
    image?: string;
}

type AppState = {user: User | undefined };

const initialState: AppState = { user: undefined };

export const AppStore = signalStore(
    {providedIn: 'root'},
    withState(initialState),
    withMethods((store, router = inject(Router)) => ({
       login: (credentials: { email: string; password: string;  role: UserRoles; }) => { 
        
        const mockUsers: User[] = [
        {email: "admin@example.com", password:"123456", name: "Administrador de usuarios", role: UserRoles.ADMIN,  image: "User-No-Background.png"},
        {email: "analista@example.com", password:"123456", name: "Analista Laboratorio", role: UserRoles.ANALISTA, image: "User-No-Background.png"},
        {email: "supervisor@example.com", password:"123456", name: "Supervisor Laboratorio", role: UserRoles.SUPERVISOR, image: "User-No-Background.png"},
        {email: "invitado@example.com", password:"123456", name: "Invitado", role: UserRoles.INVITADO, image: "User-No-Background.png"}
        ];
        
        const usuarioValido = mockUsers.find(u => 
            u.email === credentials.email &&
            u.password === credentials.password &&
            u.role === credentials.role
        );

        if (usuarioValido){
            // actrualizar el estado agregando el usuario.
            patchState(store, { user:usuarioValido});

                // llamar a la funcion navigate
            router.navigate(['dashboard']);
        } else {
           console.error('Error de autenticación: Verifique que el email, la contraseña y el rol seleccionado sean correctos.'); 
        }
        
    },
    
        logout: () => {
            patchState(store, {user: undefined});
            router.navigate(['/login']);
        }
    }))
);