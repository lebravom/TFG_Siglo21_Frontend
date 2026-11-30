import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { UsuarioService } from '../../services/usuario.service';
import { EditarUsuarioDialogData } from '../../models/usuario.model';
import { Rol } from '../../models/roles.model';

@Component({
  selector: 'app-editar-usuario-dialog',
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatCheckboxModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatSnackBarModule
  ],
  template: `
    <h2 mat-dialog-title>Editar usuario: {{ data.usuario.username }}</h2>

    <form [formGroup]="formulario" (ngSubmit)="guardar()">
      <mat-dialog-content>
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Nombre de usuario</mat-label>
          <input matInput formControlName="username">
          @if (formulario.controls.username.hasError('required')) {
            <mat-error>El nombre de usuario es obligatorio.</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Correo electrónico</mat-label>
          <input matInput type="email" formControlName="email">
          @if (formulario.controls.email.hasError('required')) {
            <mat-error>El correo electrónico es obligatorio.</mat-error>
          } @else if (formulario.controls.email.hasError('email')) {
            <mat-error>Ingresa un correo válido.</mat-error>
          }
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Rol</mat-label>
          <mat-select formControlName="rol" [compareWith]="compararRoles">
            @for (rol of rolesDisponibles; track rol) {
              <mat-option [value]="rol">{{ rol }}</mat-option>
            }
          </mat-select>
          @if (formulario.controls.rol.hasError('required')) {
            <mat-error>El rol es obligatorio.</mat-error>
          }
        </mat-form-field>

        <mat-checkbox formControlName="activo">Usuario activo</mat-checkbox>
      </mat-dialog-content>

      <mat-dialog-actions align="end">
        <button mat-button type="button" (click)="dialogRef.close()" [disabled]="guardando()">
          Cancelar
        </button>
        <button mat-flat-button type="submit" [disabled]="guardando()">
          {{ guardando() ? 'Guardando...' : 'Guardar cambios' }}
        </button>
      </mat-dialog-actions>
    </form>
  `,
  styles: [`
    mat-dialog-content {
      display: flex;
      flex-direction: column;
      gap: 12px;
      min-width: 360px;
      padding-top: 8px;
    }
    .full-width {
      width: 100%;
    }
  `]
})
export class EditarUsuarioDialog {
  private readonly fb = inject(FormBuilder);
  private readonly usuarioService = inject(UsuarioService);
  private readonly snackBar = inject(MatSnackBar);
  readonly dialogRef = inject(MatDialogRef<EditarUsuarioDialog>);
  readonly data = inject<EditarUsuarioDialogData>(MAT_DIALOG_DATA);

  readonly rolesDisponibles: Rol[] = Object.values(Rol);
  readonly guardando = signal(false);

  private readonly rolInicial = this.normalizarRol(this.data.usuario.rol);

  readonly formulario = this.fb.nonNullable.group({
    username: [this.data.usuario.username, Validators.required],
    email: [this.data.usuario.email, [Validators.required, Validators.email]],
    rol: [this.rolInicial, Validators.required],
    activo: [this.data.usuario.activo]
  });

  readonly compararRoles = (a: string | null | undefined, b: string | null | undefined): boolean =>
    this.normalizarRol(a) === this.normalizarRol(b);

  private normalizarRol(rol: string | null | undefined): string {
    const normalizado = (rol ?? '').trim().toLowerCase();
    return this.rolesDisponibles.find(
      opcion => opcion.toLowerCase() === normalizado
    ) ?? (rol ?? '').trim();
  }

  guardar(): void {
    if (this.guardando()) return;

    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    this.guardando.set(true);
    this.usuarioService.actualizar(this.data.usuario.id, this.formulario.getRawValue()).subscribe({
      next: actualizado => {
        this.guardando.set(false);
        this.dialogRef.close(actualizado);
      },
      error: error => {
        this.guardando.set(false);
        console.error('No se pudo actualizar el usuario', error);
        this.snackBar.open('No se pudo actualizar el usuario. Revisa los datos e inténtalo nuevamente.', 'Cerrar', {
          duration: 5000
        });
      }
    });
  }
}