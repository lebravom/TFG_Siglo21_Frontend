import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {
  LoginCredentials,
  LoginResponse,
  RegistroUsuario,
  Usuario,
  UsuarioUpdate
} from '../models/usuario.model';




@Injectable({ providedIn: 'root' })
export class UsuarioService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:8000/api/v1/usuarios';

  login(credentials: LoginCredentials): Observable<LoginResponse> {
    const body = new URLSearchParams({
      username: credentials.username,
      password: credentials.password
    }).toString();

    return this.http.post<LoginResponse>(`${this.apiUrl}/login`, body, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    });
  }

  registrar(usuario: RegistroUsuario): Observable<Usuario> {
    return this.http.post<Usuario>(this.apiUrl, usuario);
  }

  recuperarContrasena(email: string): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/recuperar-password`, { email });
  }

  obtenerUsuarioActual(): Observable<Usuario> {
    return this.http.get<Usuario>(`${this.apiUrl}/yo`);
  }

  guardarToken(token: string): void {
    localStorage.setItem('token', token);
  }

  obtenerToken(): string | null {
    return localStorage.getItem('token');
  }

  eliminarToken(): void {
    localStorage.removeItem('token');
  }

  listar(): Observable<Usuario[]> {
    return this.http.get<Usuario[]>(this.apiUrl);
  }

  actualizar(userId: number, usuario: UsuarioUpdate): Observable<Usuario> {
    console.log('[Payload JSON -> Backend]', JSON.stringify(usuario, null, 2));
    return this.http.put<Usuario>(`${this.apiUrl}/${userId}`, usuario);
  }

  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
