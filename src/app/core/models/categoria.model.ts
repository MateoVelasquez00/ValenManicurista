export interface Categoria {
  id: string;
  nombre: string;
  created_at: string;
}

export interface CrearCategoriaDto {
  nombre: string;
}