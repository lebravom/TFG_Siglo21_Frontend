import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';

interface ConfirmacionDialogData {
  titulo: string;
  mensaje: string;
  textoConfirmacion: string;
}

@Component({
  selector: 'app-confirmacion-dialog',
  imports: [MatButtonModule, MatDialogModule],
  template: `
    <h2 mat-dialog-title>{{ data.titulo }}</h2>
    <mat-dialog-content>{{ data.mensaje }}</mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button type="button" (click)="dialogRef.close(false)">Cancelar</button>
      <button mat-flat-button color="warn" type="button" (click)="dialogRef.close(true)">
        {{ data.textoConfirmacion }}
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    mat-dialog-content {
      white-space: pre-line;
    }
  `]
})
export class ConfirmacionDialog {
  readonly data = inject<ConfirmacionDialogData>(MAT_DIALOG_DATA);
  readonly dialogRef = inject(MatDialogRef<ConfirmacionDialog, boolean>);
}
