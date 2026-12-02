import { Injectable, inject, signal } from '@angular/core';
import { SupabaseService } from './supabase.service';
import { Categoria, CrearCategoriaDto } from '../models/categoria.model';

/**
 * Servicio para administrar las categorías de diseños de uñas.
 */
@Injectable({
  providedIn: 'root'
})
export class CategoriasService {
  private readonly supabase = inject(SupabaseService).client;

  readonly categorias = signal<Categoria[]>([]);
  readonly cargando = signal<boolean>(false);

  async cargarCategorias(): Promise<void> {
    this.cargando.set(true);
    try {
      const { data, error } = await this.supabase
        .from('categorias')
        .select('*')
        .order('nombre', { ascending: true });

      if (error) throw error;
      this.categorias.set((data as Categoria[]) ?? []);
    } finally {
      this.cargando.set(false);
    }
  }

  async crearCategoria(dto: CrearCategoriaDto): Promise<Categoria> {
    const nombreLimpio = dto.nombre.trim();

    const { data, error } = await this.supabase
      .from('categorias')
      .insert({ nombre: nombreLimpio })
      .select()
      .single();

    if (error) {
      // Código PostgreSQL 23505 = unique_violation
      if (error.code === '23505') {
        throw new Error(`La categoría "${nombreLimpio}" ya existe.`);
      }
      throw new Error('No se pudo crear la categoría. Verifica tus permisos.');
    }

    const nueva = data as Categoria;
    this.categorias.update((lista) =>
      [...lista, nueva].sort((a, b) => a.nombre.localeCompare(b.nombre))
    );
    return nueva;
  }

  async actualizarCategoria(id: string, nombre: string): Promise<Categoria> {
    const nombreLimpio = nombre.trim();

    const { data, error } = await this.supabase
      .from('categorias')
      .update({ nombre: nombreLimpio })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      if (error.code === '23505') {
        throw new Error(`Ya existe otra categoría llamada "${nombreLimpio}".`);
      }
      throw new Error('No se pudo actualizar la categoría.');
    }

    const actualizada = data as Categoria;
    this.categorias.update((lista) =>
      lista
        .map((c) => (c.id === id ? actualizada : c))
        .sort((a, b) => a.nombre.localeCompare(b.nombre))
    );
    return actualizada;
  }

  async eliminarCategoria(id: string): Promise<void> {
    const { error } = await this.supabase
      .from('categorias')
      .delete()
      .eq('id', id);

    if (error) {
      // Código PostgreSQL 23503 = foreign_key_violation (ON DELETE RESTRICT)
      if (error.code === '23503') {
        throw new Error(
          'No se puede eliminar esta categoría porque tiene diseños asociados. Reasigna o elimina primero esos diseños.'
        );
      }
      throw new Error('Ocurrió un error al intentar eliminar la categoría.');
    }

    this.categorias.update((lista) => lista.filter((c) => c.id !== id));
  }
}