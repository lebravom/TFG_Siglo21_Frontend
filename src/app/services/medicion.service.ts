import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Medicion, MedicionUpdate, Variable } from '../models/medicion.model';

 
@Injectable({ providedIn: 'root' })
export class  MedicionService {
  private readonly apiUrl = 'http://localhost:8000/api/v1/mediciones';
 
  constructor(private http: HttpClient) {}
 
  listar(): Observable<Medicion[]> {
    return this.http.get<Medicion[]>(this.apiUrl);
  }

  obtenerMedicionPorId(id: number): Observable<Medicion> {
  return this.http.get<Medicion>(`${this.apiUrl}/${id}`);
  }
 
  actualizar(id: number, datos: MedicionUpdate): Observable<Medicion> {
    return this.http.put<Medicion>(`${this.apiUrl}/${id}`, datos);
  }
 
  eliminar(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  listarVariables(medicionId: number): Observable<Variable[]> {
    console.log('-> SERVICIO: Llamando a API con ID:', medicionId);
    return this.http.get<Variable[]>(`${this.apiUrl}/${medicionId}/variables`);
  }

  actualizarVariables(medicionId: number, variables: Variable[]): Observable<Variable[]> {
    return this.http.put<Variable[]>(`${this.apiUrl}/${medicionId}/variables`, variables);
  }

  validarMedicion(medicionId: number): Observable<Medicion>{
    return this.http.put<Medicion>(`${this.apiUrl}/${medicionId}/validar`, {});
  }

  aprobarMedicion(medicionId: number): Observable<Medicion>{
    return this.http.put<Medicion>(`${this.apiUrl}/${medicionId}/aprobar`, {});
  }
}