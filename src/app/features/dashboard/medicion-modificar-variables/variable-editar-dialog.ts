import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MedicionService } from '../../../services/medicion.service';
import { Variable } from '../../../models/medicion.model';
import { MedicionModificarVariables } from './medicion-modificar-variables';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AppStore } from '../../../app.store';


@Component({
  selector: 'app-variables-editar-dialog',
  imports: [
    MatDialogModule,
    MatProgressSpinnerModule,
    MedicionModificarVariables,
    ReactiveFormsModule,
    FormsModule
  ],
  template: `
    <h2 mat-dialog-title>Modificar Variables</h2>
    <mat-dialog-content>
      
      @if (variablesCargadas()) {
        <app-medicion-modificar-variables 
            [variablesIniciales]="variables()"
            [medicionCerrada]="data.estaCerrada" 
            (guardar)="onGuardar($event)"
            (cancelar)="onCancelar()" />
        } @else {
        <div class="loading-container" role="status">
            <mat-spinner diameter="40"></mat-spinner>
            <p>Obteniendo variables desde el servidor...</p>
        </div>
        }

    </mat-dialog-content>
  `,
  styles: [`
    :host { box-sizing: border-box; display: flex; flex-direction: column; width: 100%; height: 100%; min-height: 0; overflow: hidden; }
    h2 { flex: 0 0 auto; margin: 0; padding: 12px 20px; }
    mat-dialog-content { box-sizing: border-box; display: flex; flex: 1 1 auto; width: 100%; min-width: 0; min-height: 0; max-width: 100%; max-height: none; margin: 0; padding: 0 12px 12px !important; overflow: hidden !important; }
    app-medicion-modificar-variables { display: block; width: 100%; height: 100%; min-height: 0; }
    .loading-container { display: flex; flex: 1 1 auto; flex-direction: column; align-items: center; justify-content: center; gap: 16px; min-height: 0; }
    .loading-container p { color: #666; font-style: italic; margin: 0; }
  `]
})
export class VariablesEditarDialog implements OnInit {
  private readonly dialogRef = inject(MatDialogRef<VariablesEditarDialog>);
  private readonly medicionService = inject(MedicionService);
  private readonly snackBar = inject(MatSnackBar);


  // Recibimos solo el ID de la medición
  protected readonly data = inject<{ id: number, estaCerrada: boolean }>(MAT_DIALOG_DATA);

  // Signals para manejar el estado de los datos
  variables = signal<Variable[]>([]);
  variablesCargadas = signal<boolean>(false);

  ngOnInit(): void {
    console.log('-> DIÁLOGO: OnInit ejecutado. ID recibido:', this.data?.id);
    this.cargarVariables();
  }

  private cargarVariables(): void {
    if (!this.data || !this.data.id) {
        console.error('CRITICO: No se pudo abrir el dialogo por que "data" o "data.id" es undefined.');
      this.dialogRef.close();
      return;
    }

    // 1. Obtenemos las variables almacenadas
    this.medicionService.listarVariables(this.data.id).subscribe({
      next: (datos) => {
        console.log("Datos recibidos :", datos);
        this.variables.set(datos);
        this.variablesCargadas.set(true); // Desactiva el spinner y muestra el form
      },
      error: (err) => {
        console.error('Error al obtener variables:', err);
        this.snackBar.open('Error al cargar las variables.', 'Cerrar', { duration: 4000 });
        this.dialogRef.close();
      }
    });
  }

  onGuardar(payload: Variable[]): void {
    // Protección: Asegurarnos de que todas las variables (especialmente las nuevas)
    // tengan asignado el medicion_id correcto antes de enviarlas al backend.
    const variablesPreparadas = payload.map(v => ({
      ...v,
      medicion_id: this.data.id
    }));

    // 2. Enviamos el arreglo completo para que el backend lo actualice
    this.medicionService.actualizarVariables(this.data.id, variablesPreparadas).subscribe({
      next: (variablesActualizadas) => {
        this.snackBar.open('Variables guardadas exitosamente.', 'OK', { duration: 3000 });
        this.dialogRef.close(variablesActualizadas);
      },
      error: (err) => {
        console.error('Error al guardar variables:', err);
        this.snackBar.open('Error al guardar las variables en el servidor.', 'Cerrar', { duration: 5000 });
      }
    });
  }

  onCancelar(): void {
    this.dialogRef.close();
  }
}