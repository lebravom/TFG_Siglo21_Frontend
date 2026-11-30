import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Medicion, MedicionUpdate, Variable } from '../models/medicion.model';

 
@Injectable({ providedIn: 'root' })
export class  MedicionService {
  private readonly apiUrl = 'http://localhost:8000/api/v1/mediciones';
 
  constructor(private http: HttpClient) {}
 
  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Content-Type':'application/json',
      ...(token ? {Authorization: `Bearer ${token}`}:{})
    });
  }

  listar(): Observable<Medicion[]> {
    return this.http.get<Medicion[]>(this.apiUrl, {headers:this.getHeaders()});
  }

  obtenerMedicionPorId(id: number): Observable<Medicion> {
  return this.http.get<Medicion>(`${this.apiUrl}/${id}`, {headers:this.getHeaders()});
  }
 
  actualizar(id: number, datos: MedicionUpdate): Observable<Medicion> {
    return this.http.put<Medicion>(`${this.apiUrl}/${id}`, datos, {headers:this.getHeaders()});
  }
 
  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`, {headers:this.getHeaders()});
  }

  listarVariables(medicionId: number): Observable<Variable[]> {
    console.log('-> SERVICIO: Llamando a API con ID:', medicionId);
    return this.http.get<Variable[]>(`${this.apiUrl}/${medicionId}/variables`, {headers:this.getHeaders()});
  }

  actualizarVariables(medicionId: number, variables: Variable[]): Observable<Variable[]> {
    console.log('[Payload JSON -> Backend]', JSON.stringify(variables, null, 2));
    return this.http.put<Variable[]>(`${this.apiUrl}/${medicionId}/variables`, variables, {headers:this.getHeaders()});
  }

  validarMedicion(medicionId: number): Observable<Medicion>{
    return this.http.put<Medicion>(`${this.apiUrl}/${medicionId}/validar`, {headers:this.getHeaders()}, {});
  }

  aprobarMedicion(medicionId: number): Observable<Medicion>{
    return this.http.put<Medicion>(`${this.apiUrl}/${medicionId}/aprobar`, {headers:this.getHeaders()}, {});
  }
}