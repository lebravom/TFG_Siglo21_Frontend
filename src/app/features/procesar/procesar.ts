import { afterNextRender, Component, inject, Injector } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { ProcesarExito } from './procesar-exito';
import { MatCard, MatCardActions, MatCardContent, MatCardHeader, MatCardSubtitle, MatCardTitle } from '@angular/material/card';

@Component({
  selector: 'app-procesar-medicion',
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatDialogModule,
    MatIconModule,
    MatCardActions,
    MatCardContent,
    MatCardSubtitle,
    MatCardTitle,
    MatCardHeader,
    MatCard
  ],
  templateUrl: './procesar.html',
  styleUrls: ['./procesar.scss']
})
export class Procesar {
  private readonly API_URL = 'http://localhost:8000/api/v1/procesar';
  private http = inject(HttpClient);
  private dialog = inject(MatDialog);
  private readonly injector = inject(Injector);

  selectedFile: File | null = null;
  uploading = false;
  errorMessage: string | null = null;
  successTriggered = false; // Evita múltiples diálogos

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.selectedFile = input.files[0];
      this.errorMessage = null;
      this.successTriggered = false;
    }
  }

  uploadFile(): void {
    if (!this.selectedFile || this.uploading) return;

    this.uploading = true;
    this.errorMessage = null;

    const formData = new FormData();
    formData.append('archivo', this.selectedFile, this.selectedFile.name);

    this.http.post<any>(this.API_URL, formData).subscribe({
      next: (response) => {
        // Respuesta exitosa del backend -> archivo procesado correctamente
        this.uploading = false;
        afterNextRender(() => this.mostrarDialogoExito(), {
          injector: this.injector
        });
      },
      error: (err) => {
        this.uploading = false;
        console.error('Error al procesar el archivo:', err);
        this.errorMessage = err?.error?.detail || 'Error al procesar el archivo.';
      }
    });
  }

  private mostrarDialogoExito(): void {
    if (this.successTriggered) return;
    this.successTriggered = true;

    this.dialog.open(ProcesarExito, {
      width: '400px',
      disableClose: true, // Obliga a usar el botón "Cerrar"
      data: {
        mensaje: 'El archivo se ha subido y procesado correctamente. Ya puede cerrar esta ventana.'
      }
    });
  }
}