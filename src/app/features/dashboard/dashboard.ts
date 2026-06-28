import { Component, computed, inject, OnInit, Signal, signal } from '@angular/core';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { Medicion, MedicionUpdate } from '../../models/medicion.model';
import { MedicionService } from '../../services/medicion.service';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MedicionEditarCabeceraDialog } from './medicion-modificar-cabecera/medicion-editar-dialog';
import { VariablesEditarDialog } from './medicion-modificar-variables/variable-editar-dialog';
import { AppStore } from '../../app.store';
import { UserRoles } from '../../models/user-roles.model';


@Component({
  selector: 'app-mediciones-dashboard',
  imports: [
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    MatDialogModule,
    MatSnackBarModule
  ],
  templateUrl: `./dashboard.html`,
  styleUrls: [`dashboard.scss`]
})
export class MedicionesDashboard implements OnInit{
  
  private readonly medicionSvc = inject(MedicionService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  private readonly appStore = inject(AppStore);


  esInvitado = computed(() => this.appStore.user()?.role === UserRoles.INVITADO);
  esSupervisor = computed(() => this.appStore.user()?.role === UserRoles.SUPERVISOR);
  esAnalista = computed(() => this.appStore.user()?.role === UserRoles.ANALISTA);
  esAdmin = computed(() => this.appStore.user()?.role === UserRoles.ADMIN);

  columnasVisibles = ['id', 'sampleTitle','sampleType','sampleTakenOn','acciones'];
  mediciones = signal<Medicion[]>([]);
  ngOnInit(): void {
    this.cargarMediciones();
  }


  cargarMediciones():void {
    this.medicionSvc.listar().subscribe({
      next: (datos) => this.mediciones.set(datos),
      error: (err) => console.error('Error al cargar mediciones: ', err)
    });
  }
  
  // --- Lógica de Acciones ---

  modificarMedicion(medicion_id: number): void {
    const dialogRef = this.dialog.open(MedicionEditarCabeceraDialog,{
      width:'900px',
      data: {
        id: medicion_id},
      ariaLabelledBy: 'dialog-editar-titulo',
      disableClose: true
    });  
  

  dialogRef.afterClosed().subscribe((resultado: MedicionUpdate | undefined) => {
    if (resultado){
      this.medicionSvc.actualizar(medicion_id, resultado).subscribe({
        next: (medicionActualizada) =>{
          this.mediciones.update(estadoActual => 
            estadoActual.map(m => m.id === medicion_id ? { ...m, ...medicionActualizada} : m)
          );
        },
        error: (error) => console.error('Error al actualizar la medición en el servidor:. ', error)
      })
    }
  });
  }


  modificarVariables(medicion_id: number): void {

    const medicionActual = this.mediciones().find(m => m.id === medicion_id);
    const estaCerrada = !!medicionActual?.fecha_validacion || !!medicionActual?.fecha_aprobacion;

    const dialogRef = this.dialog.open(VariablesEditarDialog, {
      minWidth: '900px',
      width: '1000px', // Un poco más ancho porque el grid de variables tiene 5 columnas
      minHeight:'700px',
      data: { 
      id: medicion_id,
      // Evaluamos el estado aquí y lo enviamos como un booleano
      estaCerrada: estaCerrada
    },
      disableClose: true
    });  
  

  dialogRef.afterClosed().subscribe((resultado: MedicionUpdate | undefined) => {
      if (resultado){
        this.medicionSvc.actualizar(medicion_id, resultado).subscribe({
          next: (medicionActualizada) =>{
            this.mediciones.update(estadoActual => 
              estadoActual.map(m => m.id === medicion_id ? { ...m, ...medicionActualizada} : m)
            );
            this.snackBar.open('Variables modificadas correctamente.', 'OK', { duration: 3000 });
          },
          error: (error) => console.error('Error al actualizar la medición en el servidor:. ', error)
        })
      }
    });
  }

  validarMedicion(id: number): void {
    const mensajeAlerta = '¿Está seguro de que desea validar esta medición?\n\nEsta acción NO se puede deshacer e inhabilitará permanentemente todas las modificaciones sobre este registro.';
    const confirmarAccion = confirm(mensajeAlerta);

    if (!confirmarAccion) {
      return;
    }




    this.medicionSvc.validarMedicion(id).subscribe({
      next: (medicionValidada) => {
        // si sale todo ok por parte de la API
        this.mediciones.update(estadoActual =>
          estadoActual.map(m => m.id === id ? { ...m, ...medicionValidada } : m)
        );
        this.snackBar.open('La medición se validó exitosamente.', 'Entendido', {
          duration: 4000,               // Duración en milisegundos (4 segundos)
          horizontalPosition: 'center',     // Esquina inferior o superior derecha
          verticalPosition: 'bottom',    // Posición abajo
          panelClass: ['success-snackbar'] // Clase CSS opcional por si deseas personalizar colores
        });
      },
      error: (err) => {
        console.error('Error al intentar validar desde el backend:', err);
        // Feedback en caso de error
        this.snackBar.open('Hubo un error al procesar la validación en el servidor.', 'Cerrar', {
          duration: 5000
        });
      }
    });

  }

 aprobarMedicion(id: number): void {
    const mensajeAlerta = '¿Está seguro de que desea aprobar esta medición?\n\nEsta acción NO se puede deshacer';
    const confirmarAccion = confirm(mensajeAlerta);

    if (!confirmarAccion) {
      return;
    }




    this.medicionSvc.aprobarMedicion(id).subscribe({
      next: (medicionAprobada) => {
        // si sale todo ok por parte de la API
        this.mediciones.update(estadoActual =>
          estadoActual.map(m => m.id === id ? { ...m, ...medicionAprobada } : m)
        );
        this.snackBar.open('La medición se aprobo exitosamente.', 'Entendido', {
          duration: 4000,               // Duración en milisegundos (4 segundos)
          horizontalPosition: 'center',     // Esquina inferior o superior derecha
          verticalPosition: 'bottom',    // Posición abajo
          panelClass: ['success-snackbar'] // Clase CSS opcional por si deseas personalizar colores
        });
      },
      error: (err) => {
        console.error('Error al intentar validar desde el backend:', err);
        // Feedback en caso de error
        this.snackBar.open('Hubo un error al procesar la validación en el servidor.', 'Cerrar', {
          duration: 5000
        });
      }
    });

  }


  eliminarMedicion(id: number): void {
    const mensajeAlerta = '¿Está seguro de que desea eliminar esta medición?\n\nEsta acción NO se puede deshacer borrará todas las variables asociadas a la misma.';
    const confirmarAccion = confirm(mensajeAlerta);

    if (!confirmarAccion) {
      return;
    }

    this.medicionSvc.eliminar(id).subscribe({
      next: () => {
        // si sale todo ok por parte de la API
        this.mediciones.update(estadoActual =>
          estadoActual.filter(medicion => medicion.id !== id)
        );

        this.snackBar.open('La medición se elimino correctamente.', 'Entendido', {
          duration: 4000,               // Duración en milisegundos (4 segundos)
          horizontalPosition: 'center',     // Esquina inferior o superior derecha
          verticalPosition: 'bottom',    // Posición abajo
          panelClass: ['success-snackbar'] // Clase CSS opcional por si deseas personalizar colores
        });
      },
      error: (err) => {
        console.error('Error al intentar eliminar la medición:', err);
        // Feedback en caso de error
        this.snackBar.open('Error al eliminar la medición. Inténtelo de nuevo.', 'Cerrar', {
          duration: 5000
        });
      }
    });
     
  }
}