import { Categoria } from './categoria.model';

export interface Diseno {
  id: string;
  nombre: string;
  descripcion: string;
  precio: number;
  imagen_url: string;
  categoria_id: string;
  created_at: string;
  categorias?: Pick<Categoria, 'id' | 'nombre'>; // Relación obtenida mediante join en Supabase
}

export interface GuardarDisenoDto {
  nombre: string;
  descripcion: string;
  precio: number;
  imagen_url: string;
  categoria_id: string;
}