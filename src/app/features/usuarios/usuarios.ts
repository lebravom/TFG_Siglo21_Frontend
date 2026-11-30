import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { UsuarioService } from '../../services/usuario.service';
import { EditarUsuarioDialog } from './editar-usuario-dialog';
import { Usuario } from '../../models/usuario.model';


@Component({
  selector: 'app-usuarios',
  imports: [
    CommonModule,
    MatButtonModule,
    MatDialogModule,
    MatIconModule,
    MatSnackBarModule,
    MatTableModule
  ],
  templateUrl: './usuarios.html',
  styleUrl: './usuarios.scss'
})
export class Usuarios implements OnInit {
  private readonly usuarioService = inject(UsuarioService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  readonly usuarios = signal<Usuario[]>([]);
  readonly cargando = signal(false);
  readonly errorCarga = signal(false);
  readonly eliminandoId = signal<number | null>(null);
  readonly columnas = ['username', 'email', 'rol', 'activo', 'acciones'];

  

  ngOnInit(): void {
    this.cargarUsuarios();
  }

  cargarUsuarios(): void {
    this.cargando.set(true);
    this.errorCarga.set(false);

    this.usuarioService.listar().subscribe({
      next: usuarios => {
        this.usuarios.set(usuarios);
        this.cargando.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.cargando.set(false);
        this.errorCarga.set(true);
        this.notificar(err, 'No se pudo cargar el listado de usuarios');
      }
    });
  }

  editar(usuario: Usuario): void {
    const ref = this.dialog.open(EditarUsuarioDialog, {
      data: { usuario },
      width: '440px'
    });

    ref.afterClosed().subscribe((actualizado?: Usuario) => {
      if (!actualizado) return;

      this.usuarios.update(lista =>
        lista.map(item => (item.id === actualizado.id ? actualizado : item))
      );
      this.notificar('Usuario actualizado correctamente');
    });
  }

  eliminar(usuario: Usuario): void {
    if (this.eliminandoId() !== null || !window.confirm(`Confirmar eliminación de ${usuario.username}`)) {
      return;
    }

    this.eliminandoId.set(usuario.id);
    this.usuarioService.eliminar(usuario.id).subscribe({
      next: () => {
        this.usuarios.update(lista => lista.filter(item => item.id !== usuario.id));
        this.eliminandoId.set(null);
        this.notificar('Usuario eliminado correctamente');
      },
      error: (err: HttpErrorResponse) => {
        this.eliminandoId.set(null);
        this.notificar(err, 'No se pudo eliminar el usuario');
      }
    });
  }

  private notificar(mensajeOrError: string | HttpErrorResponse, fallback = ''): void {
    const detalle = mensajeOrError instanceof HttpErrorResponse
      ? mensajeOrError.error?.detail
      : mensajeOrError;

    const texto = typeof detalle === 'string' && detalle.trim() ? detalle : fallback;
    if (!texto) return;

    this.snackBar.open(texto, 'Cerrar', { duration: 4000 });
  }
}