import { Component, OnInit, inject, input, output, viewChild } from '@angular/core';
import {
  AbstractControl,
  FormArray,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatTable, MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Variable } from '../../../models/medicion.model';

function maxDecimalPlacesValidator(maxDecimals: number) {
  return (control: AbstractControl): ValidationErrors | null => {
    const val = control.value;
    if (val === null || val === undefined || val === '') return null;
    const parts = String(val).split('.');
    if (parts.length === 2 && parts[1].length > maxDecimals) {
      return { maxDecimalPlaces: { requiredDecimals: maxDecimals, actualDecimals: parts[1].length } };
    }
    return null;
  };
}

function crearGrupoVariable(fb: FormBuilder, v?: Partial<Variable>): FormGroup {
  return fb.group({
    id: [v?.id ?? null],
    medicion_id: [v?.medicion_id ?? null],
    nuclideName: [
      v?.nuclideName ?? '',
      [Validators.required, Validators.pattern(/^[A-Za-z]{1,2}-[0-9]{1,3}$/)]
    ],
    IdConfidence: [
      v?.IdConfidence ?? null,
      [Validators.required, Validators.min(0), Validators.max(1), maxDecimalPlacesValidator(3)]
    ],
    Activity: [
      v?.Activity ?? '',
      [Validators.required, Validators.pattern(/^-?[0-9]+(\.[0-9]+)?[eE][+-]?[0-9]+$/)]
    ],
    ActivityUncertainty: [
      v?.ActivityUncertainty ?? '',
      [Validators.required, Validators.pattern(/^-?[0-9]+(\.[0-9]+)?[eE][+-]?[0-9]+$/)]
    ]
  });
}

export function obtenerNuclidesVariablesInvalidas(variables: Variable[]): string[] {
  const fb = new FormBuilder();
  return variables
    .filter(v => crearGrupoVariable(fb, v).invalid)
    .map(v => v.nuclideName?.trim() || '(sin nombre)');
}

@Component({
  selector: 'app-medicion-modificar-variables',
  imports: [
    ReactiveFormsModule,
    MatTableModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule
  ],
  templateUrl: './medicion-modificar-variables.html',
  styleUrl: './medicion-modificar-variables.scss'
})
export class MedicionModificarVariables implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly table = viewChild(MatTable);

  readonly variablesIniciales = input<Variable[]>([]);
  readonly medicionCerrada = input<boolean>(false);

  readonly guardar = output<Variable[]>();
  readonly cancelar = output<void>();

  readonly columnas = ['nuclideName', 'IdConfidence', 'Activity', 'ActivityUncertainty', 'acciones'];

  readonly formulario = this.fb.group({
    variables: this.fb.array<FormGroup>([])
  });

  get variablesArray(): FormArray<FormGroup> {
    return this.formulario.controls.variables;
  }

  ngOnInit(): void {
    this.cargarVariablesIniciales();
  }

  private cargarVariablesIniciales(): void {
    this.variablesArray.clear();
    const base: (Partial<Variable> | undefined)[] =
      this.variablesIniciales().length > 0 ? this.variablesIniciales() : [undefined];

    base.forEach(v => this.variablesArray.push(crearGrupoVariable(this.fb, v)));

    this.formulario.markAsPristine();
    this.formulario.markAllAsTouched();
    this.table()?.renderRows();
  }

  agregarFila(): void {
    this.variablesArray.push(crearGrupoVariable(this.fb));
    this.formulario.markAsDirty();
    this.table()?.renderRows();
  }

  eliminarFila(index: number): void {
    if (this.variablesArray.length <= 1) return;
    this.variablesArray.removeAt(index);
    this.formulario.markAsDirty();
    this.table()?.renderRows();
  }

  guardarCambios(): void {
    if (this.formulario.invalid || this.medicionCerrada()) {
      this.formulario.markAllAsTouched();
      return;
    }
    this.guardar.emit(this.variablesArray.getRawValue() as Variable[]);
  }
}