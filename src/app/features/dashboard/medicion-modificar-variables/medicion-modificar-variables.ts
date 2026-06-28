import { Component, computed, effect, inject, input, OnInit, output } from '@angular/core';
import { Variable } from '../../../models/medicion.model';
import { FormArray, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatTooltipModule } from '@angular/material/tooltip';
import { UserRoles } from '../../../models/user-roles.model';
import { AppStore } from '../../../app.store';

@Component({
  selector: 'app-medicion-modificar-variables',
  imports: [
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule
  ],
  templateUrl: './medicion-modificar-variables.html',
  styleUrl: './medicion-modificar-variables.scss',
})
export class MedicionModificarVariables implements OnInit {
  private readonly appStore = inject(AppStore);
  esInvitado = computed(() => this.appStore.user()?.role === UserRoles.INVITADO);
  // Recibimos un booleano que nos dice si la cabecera ya fue validada o aprobada
  medicionCerrada = input<boolean>(false);

  variablesIniciales = input<Variable[]>();

  guardar = output<Variable[]>();
  cancelar = output<void>();

  formulario = new FormGroup({
    variables: new FormArray<FormGroup>([])
  });

  
  ngOnInit(): void {
    // En ngOnInit, Angular garantiza al 100% que los inputs ya tienen su valor
    const datos = this.variablesIniciales();
    
    this.variablesArray.clear();
    
    if (datos && datos.length > 0) {
      datos.forEach(variable => {
        this.variablesArray.push(this.crearFilaVariable(variable));
      });
    } else {
      this.agregarFila(); // Fila vacía si viene sin datos
    }

    if (this.medicionCerrada() || this.esInvitado()) {
      this.formulario.disable();
    }
  }
  agregarFila(): void {
    this.variablesArray.push(this.crearFilaVariable());
  }

  eliminarFila(index:number): void {
    this.variablesArray.removeAt(index);
  }
  
  guardarCambios():void {
    if (this.formulario.valid){
      const payload: Variable[] = this.formulario.getRawValue().variables as Variable[];
      this.guardar.emit(payload);
    } else {
      this.formulario.markAllAsTouched();
    }
  }
  
  get variablesArray(): FormArray {
      return this.formulario.controls.variables as FormArray;
  }

  private crearFilaVariable(v?: Partial<Variable>):FormGroup {
    return new FormGroup({
      id: new FormControl<number | null>(v?.id ?? null),
      medicion_id: new FormControl<number | null>(v?.medicion_id ?? null),
      nuclideName: new FormControl<string>(v?.nuclideName ?? '', {nonNullable: true, validators: [Validators.required]}),
      IdConfidence: new FormControl<number>(v?.IdConfidence ?? 0, {nonNullable: true, validators: [Validators.required, Validators.min(0), Validators.max(1)]}),
      Activity: new FormControl<string>(v?.Activity ?? '', {nonNullable: true, validators: [Validators.required]}),
      ActivityUncertainty: new FormControl<string>(v?.ActivityUncertainty ?? '', {nonNullable: true, validators: [Validators.required]}),
    });
  }

  
}
