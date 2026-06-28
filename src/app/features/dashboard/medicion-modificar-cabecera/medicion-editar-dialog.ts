import { Component, inject, OnInit, signal } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { Medicion, MedicionUpdate } from '../../../models/medicion.model';
import { MedicionModificarCabecera } from './medicion-modificar-cabecera';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MedicionService } from '../../../services/medicion.service';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-medicion-editar-dialog',
  imports: [
    MatDialogModule,
    MedicionModificarCabecera,
    MatProgressSpinnerModule
    
  ],
  template: `
    <h2 mat-dialog-title id="dialog-editar-titulo">Modificar Cabecera</h2>
    <mat-dialog-content>
      
      @if (medicion(); as datosMedicion) {
        <app-medicion-modificar-cabecera 
          [medicion]="datosMedicion"
          (guardar)="onGuardar($event)"
          (cancelar)="onCancelar()" />
      } @else {
        <div class="loading-container" role="status" aria-live="polite">
          <mat-spinner diameter="40"></mat-spinner>
          <p>Cargando datos actualizados de la medición...</p>
        </div>
      }

    </mat-dialog-content>
  `,
  styles: [`
    mat-dialog-content {
      padding-top: 8px !important;
      min-width: 500px;
    }
    .loading-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 16px;
      padding: 32px 0;
    }
    .loading-container p {
      color: #666;
      font-style: italic;
      margin: 0;
    }
  `]
})
export class MedicionEditarCabeceraDialog implements OnInit {
  private readonly snackBar = inject(MatSnackBar);
  ngOnInit(): void {
    this.cargarMedicionDeServicio();
  }
  
  // Inyección de la referencia del modal y los datos de entrada
  private readonly dialogRef = inject(MatDialogRef<MedicionEditarCabeceraDialog>);
  private readonly medicionSvc = inject(MedicionService);
  protected readonly data = inject<{ id: number }>(MAT_DIALOG_DATA);

  medicion = signal<Medicion | null>(null);

  onGuardar(payload: MedicionUpdate): void {
    // Cerramos devolviendo el payload modificado al componente padre (Dashboard)
    this.dialogRef.close(payload);
    this.snackBar.open('Medicion modificada exitosamente.', 'OK', { duration: 3000 });
  }

  onCancelar(): void {
    // Cerramos sin enviar datos
    this.dialogRef.close();
  }

  private cargarMedicionDeServicio(): void {
    if (!this.data || !this.data.id) {
      console.error('CRÍTICO: No se pudo abrir el diálogo porque "data" o "data.id" es undefined.');
      this.dialogRef.close(); // Cierra el modal automáticamente para no congelar la UI
      return;
    }

    this.medicionSvc.obtenerMedicionPorId(this.data.id).subscribe({
      next: (datosFrescos) => {
        // Alimentamos el Signal con la respuesta del backend
        this.medicion.set(datosFrescos);
      },
      error: (err) => {
        console.error('Error al obtener la medición por ID:', err);
        
        // Podrías cerrar el diálogo o mostrar un mensaje de error aquí si la API falla
        this.dialogRef.close();
      }
    });
  }
}