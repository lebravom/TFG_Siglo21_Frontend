import { inject } from "@angular/core";
import { Router } from "@angular/router";
import { patchState, signalStore, withMethods, withState } from "@ngrx/signals";
import { rxMethod } from "@ngrx/signals/rxjs-interop";
import { catchError, of, pipe, switchMap, tap, throwError } from "rxjs";
import { UsuarioService } from "./services/usuario.service";


export interface User {
    id?: number;
    email?: string;
    name?: string;
    username?: string;
    image?: string;
    role?: string;
    rol?: string;
}

type AppState = {user: User | undefined };

const initialState: AppState = { user: undefined };

export const AppStore = signalStore(
    {providedIn: 'root'},
    withState(initialState),
    withMethods((store, router = inject(Router), usuarioService = inject(UsuarioService)) => ({
        login: (credentials: { email: string; password: string }) => {
            return usuarioService.login({
                username: credentials.email,
                password: credentials.password
            }).pipe(
                switchMap((response) => {
                    usuarioService.guardarToken(response.access_token);
                    return usuarioService.obtenerUsuarioActual();
                }),
                tap((usuario) => {
                    patchState(store, {
                        user: {
                            id: usuario.id,
                            email: usuario.email,
                            username: usuario.username,
                            name: usuario.username,
                            image: usuario.image_file ?? undefined,
                            role: usuario.rol,
                            rol: usuario.rol
                        }
                    });
                    router.navigate(['/dashboard']);
                }),
                catchError((error) => {
                    usuarioService.eliminarToken();
                    patchState(store, { user: undefined });
                    return throwError(() => error);
                })
            );
        },
        loadUserFromToken: rxMethod<void>(
            pipe(
                switchMap(() => {
                    if (!usuarioService.obtenerToken()) return of(null);

                    return usuarioService.obtenerUsuarioActual().pipe(
                        tap((usuario) => {
                            patchState(store, {
                                user: {
                                    id: usuario.id,
                                    email: usuario.email,
                                    username: usuario.username,
                                    name: usuario.username,
                                    image: usuario.image_file ?? undefined,
                                    role: usuario.rol,
                                    rol: usuario.rol
                                }
                            });
                        }),
                        catchError((error) => {
                            console.error('Token inválido o expirado', error);
                            usuarioService.eliminarToken();
                            patchState(store, { user: undefined });
                            return of(null);
                        })
                    );
                })
            )
        ),
        logout: () => {
            usuarioService.eliminarToken();
            patchState(store, { user: undefined });
            router.navigate(['/login']);
        }
    }))
);
