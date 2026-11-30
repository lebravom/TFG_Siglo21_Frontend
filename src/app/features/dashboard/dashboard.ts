import { Component, inject, OnInit, signal } from '@angular/core';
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
import { obtenerNuclidesVariablesInvalidas } from './medicion-modificar-variables/medicion-modificar-variables';
import { ConfirmacionDialog } from './confirmacion-dialog';
import { UsuarioService } from '../../services/usuario.service';
import { Rol } from '../../models/roles.model';
import { isAdministratorRole } from '../../shared/guards/auth.guards';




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
export class MedicionesDashboard implements OnInit {
  
  private readonly medicionSvc = inject(MedicionService);
  private readonly usuarioSvc = inject(UsuarioService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
 
  columnasVisibles = ['id', 'sampleTitle','sampleType','sampleTakenOn','acciones'];
  mediciones = signal<Medicion[]>([]);
  verificandoRol = signal(true);
  puedeVerRegistros = signal(false);
  puedeModificarMediciones = signal(false);
  puedeModificarVariables = signal(false);
  puedeValidarMediciones = signal(false);
  puedeAprobarMediciones = signal(false);
  puedeEliminarMediciones = signal(false);
  esAnalista = signal(false);
  cargandoMediciones = signal(false);
  errorCarga = signal(false);

  ngOnInit(): void {
    this.usuarioSvc.obtenerUsuarioActual().subscribe({
      next: usuario => {
        this.verificandoRol.set(false);
        const rol = usuario.rol?.trim().toUpperCase();
        const rolInvitado = Rol.INVITADO.toUpperCase();
        const rolAdministrador = Rol.ADMINISTRADOR.toUpperCase();
        const rolAnalista = Rol.ANALISTA.toUpperCase();
        const rolSupervisor = Rol.SUPERVISOR.toUpperCase();
        const rolesConAcceso = [rolAdministrador, rolAnalista, rolSupervisor];

        this.esAnalista.set(rol === rolAnalista);
        this.puedeModificarMediciones.set(
          !!rol && rol !== rolInvitado && rol !== rolAdministrador
        );
        this.puedeModificarVariables.set(
          !!rol && rol !== rolInvitado && rol !== rolAdministrador
        );
        this.puedeValidarMediciones.set(
          !!rol && (rol === rolSupervisor || rol === rolAnalista)
        );
        this.puedeEliminarMediciones.set(isAdministratorRole(usuario.rol));
        this.puedeAprobarMediciones.set(rol === rolSupervisor);
        const puedeVerRegistros = !!rol && rolesConAcceso.includes(rol);
        this.puedeVerRegistros.set(puedeVerRegistros);
        if (!puedeVerRegistros) {
          return;
        }

        this.cargarMediciones();
      },
      error: error => {
        this.verificandoRol.set(false);
        console.error('No se pudo verificar el rol del usuario', error);
        this.snackBar.open('No se pudo verificar el acceso al dashboard.', 'Cerrar', {
          duration: 5000
        });
      }
    });
  }

  // poblar la tabla principal con las mediciones efectuadas
  cargarMediciones():void {
    this.cargandoMediciones.set(true);
    this.errorCarga.set(false);
    this.medicionSvc.listar().subscribe({
      next: datos => {
        this.mediciones.set(datos);
        this.cargandoMediciones.set(false);
      },
      error: error => {
        this.cargandoMediciones.set(false);
        this.errorCarga.set(true);
        console.error('Error al cargar mediciones:', error);
        this.snackBar.open('No se pudieron cargar las mediciones.', 'Cerrar', {
          duration: 5000
        });
      }
    });
  }
  
  // --- Lógica de Acciones ---

  puedeEditarMedicion(medicion: Medicion): boolean {
    return this.puedeModificarMediciones() &&
      !(this.esAnalista() && this.medicionEstaCerrada(medicion));
  }

  puedeEditarVariables(medicion: Medicion): boolean {
    return this.puedeModificarVariables() &&
      !(this.esAnalista() && this.medicionEstaCerrada(medicion));
  }

  private medicionEstaCerrada(medicion: Medicion): boolean {
    return !!medicion.fecha_validacion || !!medicion.fecha_aprobacion;
  }

  modificarMedicion(medicion_id: number): void {
    const medicion = this.mediciones().find(item => item.id === medicion_id);
    if (!medicion || !this.puedeEditarMedicion(medicion)) {
      return;
    }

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
    if (!medicionActual || !this.puedeEditarVariables(medicionActual)) {
      return;
    }
    const estaCerrada = this.medicionEstaCerrada(medicionActual);

    this.dialog.open(VariablesEditarDialog, {
      width: '100vw',
      height: '100vh',
      minWidth: '100vw',
      minHeight: '100vh',
      maxWidth: '100vw',
      maxHeight: '100vh',
      data: { 
      id: medicion_id,
      // Evaluamos el estado aquí y lo enviamos como un booleano
      estaCerrada: estaCerrada
    },
      disableClose: true
    });  
  }

  private confirmarAccion(titulo: string, mensaje: string, textoConfirmacion: string) {
    return this.dialog.open(ConfirmacionDialog, {
      width: '480px',
      maxWidth: '90vw',
      data: { titulo, mensaje, textoConfirmacion }
    });
  }

  validarMedicion(id: number): void {
    if (!this.puedeValidarMediciones()) {
      return;
    }

    this.medicionSvc.listarVariables(id).subscribe({
      next: variables => {
        const nuclidesInvalidos = obtenerNuclidesVariablesInvalidas(variables);
        if (nuclidesInvalidos.length > 0) {
          this.snackBar.open(
            `No se puede validar: hay formatos inválidos en las variables ${nuclidesInvalidos.join(', ')}. Corrígelos y vuelve a intentar.`,
            'Cerrar',
            { duration: 7000 }
          );
          return;
        }

        this.confirmarAccion(
          'Confirmar validación',
          '¿Está seguro de que desea validar esta medición?\n\nEsta acción no se puede deshacer e inhabilitará permanentemente todas las modificaciones sobre este registro.',
          'Validar'
        ).afterClosed().subscribe(confirmado => {
          if (confirmado !== true) {
            return;
          }

          this.medicionSvc.validarMedicion(id).subscribe({
            next: medicionValidada => {
              this.mediciones.update(estadoActual =>
                estadoActual.map(m => m.id === id ? { ...m, ...medicionValidada } : m)
              );
              this.snackBar.open('La medición se validó exitosamente.', 'Entendido', {
                duration: 4000,
                horizontalPosition: 'center',
                verticalPosition: 'bottom',
                panelClass: ['success-snackbar']
              });
            },
            error: err => {
              console.error('Error al intentar validar desde el backend:', err);
              this.snackBar.open('Hubo un error al procesar la validación en el servidor.', 'Cerrar', {
                duration: 5000
              });
            }
          });
        });
      },
      error: err => {
        console.error('Error al verificar las variables antes de validar:', err);
        this.snackBar.open('No se pudieron verificar las variables. La medición no fue validada.', 'Cerrar', {
          duration: 5000
        });
      }
    });
  }

 aprobarMedicion(id: number): void {
    if (!this.puedeAprobarMediciones()) {
      return;
    }

    this.confirmarAccion(
      'Confirmar aprobación',
      '¿Está seguro de que desea aprobar esta medición?\n\nEsta acción no se puede deshacer.',
      'Aprobar'
    ).afterClosed().subscribe(confirmado => {
      if (confirmado !== true) {
        return;
      }

      this.medicionSvc.aprobarMedicion(id).subscribe({
        next: medicionAprobada => {
          this.mediciones.update(estadoActual =>
            estadoActual.map(m => m.id === id ? { ...m, ...medicionAprobada } : m)
          );
          this.snackBar.open('La medición se aprobó exitosamente.', 'Entendido', {
            duration: 4000,
            horizontalPosition: 'center',
            verticalPosition: 'bottom',
            panelClass: ['success-snackbar']
          });
        },
        error: err => {
          console.error('Error al intentar aprobar la medición:', err);
          this.snackBar.open('Hubo un error al procesar la aprobación en el servidor.', 'Cerrar', {
            duration: 5000
          });
        }
      });
    });
  }


  eliminarMedicion(id: number): void {
    if (!this.puedeEliminarMediciones()) {
      return;
    }

    const mensajeAlerta = '¿Está seguro de que desea eliminar esta medición?\n\nEsta acción no se puede deshacer y también borrará todas las variables asociadas.';
    this.confirmarAccion(
      'Confirmar eliminación',
      mensajeAlerta,
      'Eliminar'
    ).afterClosed().subscribe(confirmado => {
      if (confirmado !== true) {
        return;
      }

      this.medicionSvc.eliminar(id).subscribe({
        next: () => {
          this.mediciones.update(estadoActual =>
            estadoActual.filter(medicion => medicion.id !== id)
          );
          this.snackBar.open('La medición se eliminó correctamente.', 'Entendido', {
            duration: 4000,
            horizontalPosition: 'center',
            verticalPosition: 'bottom',
            panelClass: ['success-snackbar']
          });
        },
        error: err => {
          console.error('Error al intentar eliminar la medición:', err);
          this.snackBar.open('Error al eliminar la medición. Inténtelo de nuevo.', 'Cerrar', {
            duration: 5000
          });
        }
      });
    });
  }
}