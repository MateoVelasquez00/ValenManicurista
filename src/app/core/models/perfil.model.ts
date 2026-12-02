export type RolUsuario = 'admin' | 'cliente';

export interface Perfil {
  id: string;
  email: string;
  rol: RolUsuario;
  created_at: string;
}