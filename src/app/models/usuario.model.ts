import { Rol } from './roles.model';

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
}

export interface RegistroUsuario {
  username: string;
  email: string;
  password_hash: string;
  activo: boolean;
  rol: Rol;
}

export interface EditarUsuarioDialogData {
  usuario: Usuario;
}

export type UsuarioUpdate = Pick<Usuario, 'username' | 'email' | 'activo' | 'rol'>;


export interface Usuario {
  id: number;
  username: string;
  email: string;
  image_file?: string | null;
  activo: boolean;
  rol: string;
  ultimo_acceso?: string | null;
  creado_en?: string | null;
}