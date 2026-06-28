import { Component, computed, effect, inject, input, output } from '@angular/core';
import { Medicion, MedicionUpdate } from '../../../models/medicion.model';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { AppStore } from '../../../app.store';
import { UserRoles } from '../../../models/user-roles.model';

@Component({
  selector: 'app-medicion-modificar-cabecera', 
  imports: [
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    FormsModule,
    ReactiveFormsModule
  ],
  templateUrl: './medicion-modificar-cabecera.html',
  styleUrl: './medicion-modificar-cabecera.scss',
})
export class MedicionModificarCabecera {
  // Inputs y Outputs
  medicion = input.required<Medicion>();
  guardar = output<MedicionUpdate>();
  cancelar = output<void>();

  // Evaluar si es invitado para anular la mufa.
  private readonly appStore = inject(AppStore);
  esInvitado = computed(() => this.appStore.user()?.role === UserRoles.INVITADO);

  // Definición con Typed Forms (Estricto y sin nulls)
  formulario = new FormGroup({
    sampleTitle: new FormControl<string>('', { nonNullable: true, validators: [Validators.required] }),
    sampleDescription: new FormControl<string>('', { nonNullable: true }),
    sampleSize: new FormControl<string>('', { nonNullable: true, validators: [Validators.required] }),
    sampleType: new FormControl<string>('', { nonNullable: true, validators: [Validators.required] }),
    sampleGeometry: new FormControl<string>('', { nonNullable: true }),
    sampleTakenOn: new FormControl<string>('', { nonNullable: true }),
    acquisitionStarted: new FormControl<string>('', { nonNullable: true })
  });

  constructor() {
    effect(() => {
    const datos = this.medicion();
    
    this.formulario.patchValue({
      sampleTitle: datos.sampleTitle,
      sampleDescription: datos.sampleDescription,
      sampleSize: datos.sampleSize,
      sampleType: datos.sampleType,
      sampleGeometry: datos.sampleGeometry,
      sampleTakenOn: datos.sampleTakenOn,
      acquisitionStarted: datos.acquisitionStarted
    });
  });
  }

  guardarCambios(): void {
    if (this.formulario.valid) {
      // getRawValue() retorna tipos estrictos gracias a nonNullable: true
      const formValue = this.formulario.getRawValue();
      
      const payload: MedicionUpdate = {
        sampleTitle: formValue.sampleTitle,
        sampleDescription: formValue.sampleDescription,
        sampleSize: formValue.sampleSize,
        sampleType: formValue.sampleType,
        sampleGeometry: formValue.sampleGeometry,
        sampleTakenOn: formValue.sampleTakenOn,
        acquisitionStarted: formValue.acquisitionStarted,
        // Use existing fecha_validacion if present, otherwise provide a Date
        fecha_validacion: this.medicion().fecha_validacion ?? new Date()
      };

      this.guardar.emit(payload);
      
    }
  }

  
}