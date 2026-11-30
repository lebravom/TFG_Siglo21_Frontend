import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar } from '@angular/material/snack-bar';
import { UsuarioService } from '../../services/usuario.service';
import { AppStore } from '../../app.store';
import { Rol } from '../../models/roles.model';

type AuthMode = 'login' | 'register' | 'forgot';

function passwordsMatchValidator(control: AbstractControl): ValidationErrors | null {
  const password = control.get('password')?.value;
  const repeatPassword = control.get('repeatPassword')?.value;
  return !repeatPassword || password === repeatPassword ? null : { passwordsMismatch: true };
}

@Component({
  selector: 'app-login',
  imports: [
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule
  ],
  templateUrl: './login.html',
  styleUrl: './login.scss'
})
export class Login {
  private readonly fb = inject(FormBuilder);
  private readonly snackBar = inject(MatSnackBar);
  private readonly usuarioService = inject(UsuarioService);
  private readonly appStore = inject(AppStore);

  readonly mode = signal<AuthMode>('login');
  readonly hidePassword = signal(true);
  readonly loading = signal(false);
  readonly headerTitle = computed(() => {
    switch (this.mode()) {
      case 'register':
        return 'Crear cuenta';
      case 'forgot':
        return 'Recuperar contraseña';
      default:
        return 'Bienvenido';
    }
  });
  readonly headerSubtitle = computed(() => {
    switch (this.mode()) {
      case 'register':
        return 'Completa tus datos para registrarte';
      case 'forgot':
        return 'Ingresa tu correo para restablecer el acceso';
      default:
        return 'Ingresa tus credenciales para continuar';
    }
  });

  readonly loginForm = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  readonly registrationForm = this.fb.nonNullable.group({
    username: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    repeatPassword: ['', Validators.required]
  }, { validators: passwordsMatchValidator });

  readonly forgotForm = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]]
  });

  setMode(nextMode: AuthMode): void {
    this.mode.set(nextMode);
  }

  togglePasswordVisibility(event: MouseEvent): void {
    event.preventDefault();
    this.hidePassword.update(v => !v);
  }

  onSubmit(): void {
    if (this.loginForm.invalid || this.loading()) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    const { email, password } = this.loginForm.getRawValue();

    this.appStore.login({ email, password }).subscribe({
      next: () => {
        this.loading.set(false);
        this.notify('Inicio de sesión exitoso');
      },
      error: (err: HttpErrorResponse) => {
        this.loading.set(false);
        this.notify(err, 'Credenciales inválidas o error en el servidor');
      }
    });
  }

  registrar(): void {
    if (this.registrationForm.invalid || this.loading()) {
      this.registrationForm.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    const { username, email, password } = this.registrationForm.getRawValue();

    this.usuarioService.registrar({
      username,
      email,
      password_hash: password,
      activo: true,
      rol: Rol.INVITADO
    }).subscribe({
      next: created => {
        this.loading.set(false);
        this.registrationForm.reset();
        this.loginForm.controls.email.setValue(email);
        this.setMode('login');

        const rol = created.rol?.trim().toLowerCase();
        if (rol === 'invitado') {
          this.notify('Registro exitoso. Ya puedes iniciar sesión.', '', 4000);
        } else {
          this.notify(`Usuario creado con rol "Invitado".`,'', 6000);
        }
      },
      error: (err: HttpErrorResponse) => {
        this.loading.set(false);
        this.notify(err, 'No se pudo completar el registro', 4000);
      }
    });
  }

  recuperarContrasena(): void {
    if (this.forgotForm.invalid || this.loading()) {
      this.forgotForm.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    const { email } = this.forgotForm.getRawValue();

    this.usuarioService.recuperarContrasena(email).subscribe({
      next: () => {
        this.loading.set(false);
        this.forgotForm.reset();
        this.setMode('login');
        this.notify('Si el correo existe, recibirás instrucciones para restablecer tu contraseña.', '', 4500);
      },
      error: (err: HttpErrorResponse) => {
        this.loading.set(false);
        this.notify(err, 'No se pudo procesar la solicitud de recuperación', 4000);
      }
    });
  }

  private notify(msgOrErr: string | HttpErrorResponse, fallback = '', duration = 3000): void {
    const detail = msgOrErr instanceof HttpErrorResponse ? msgOrErr.error?.detail : msgOrErr;
    const message = typeof detail === 'string' && detail.trim() ? detail : fallback;
    if (message) {
      this.snackBar.open(message, 'Cerrar', { duration });
    }
  }
}