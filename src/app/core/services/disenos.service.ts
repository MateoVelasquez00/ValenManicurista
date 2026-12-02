import { Injectable, inject, signal } from '@angular/core';
import { SupabaseService } from './supabase.service';
import { Diseno, GuardarDisenoDto } from '../models/diseno.model';
import { environment } from '../../../environments/environment';

/**
 * Servicio CRUD para los diseños de manicure y gestión de archivos en Supabase Storage.
 */
@Injectable({
  providedIn: 'root'
})
export class DisenosService {
  private readonly supabase = inject(SupabaseService).client;
  private readonly bucket = environment.storageBucket;

  readonly disenos = signal<Diseno[]>([]);
  readonly cargando = signal<boolean>(false);

  async cargarDisenos(): Promise<void> {
    this.cargando.set(true);
    try {
      const { data, error } = await this.supabase
        .from('disenos')
        .select(`
          *,
          categorias (
            id,
            nombre
          )
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      this.disenos.set((data as Diseno[]) ?? []);
    } finally {
      this.cargando.set(false);
    }
  }

  /**
   * Sube una imagen al bucket público y retorna su URL pública.
   */
  async subirImagen(archivo: File): Promise<string> {
    const extension = archivo.name.split('.').pop()?.toLowerCase() || 'jpg';
    const nombreUnico = `${Date.now()}-${crypto.randomUUID()}.${extension}`;

    const { error: uploadError } = await this.supabase.storage
      .from(this.bucket)
      .upload(nombreUnico, archivo, {
        cacheControl: '3600',
        upsert: false
      });

    if (uploadError) {
      throw new Error(`Error al subir la imagen: ${uploadError.message}`);
    }

    const { data } = this.supabase.storage
      .from(this.bucket)
      .getPublicUrl(nombreUnico);

    return data.publicUrl;
  }

  /**
   * Extrae el path relativo dentro del bucket a partir de su URL pública y lo elimina.
   */
  async eliminarImagenPorUrl(imagenUrl: string): Promise<void> {
    try {
      const marcador = `/object/public/${this.bucket}/`;
      const indice = imagenUrl.indexOf(marcador);
      if (indice === -1) return;

      const rutaArchivo = decodeURIComponent(
        imagenUrl.substring(indice + marcador.length)
      );

      const { error } = await this.supabase.storage
        .from(this.bucket)
        .remove([rutaArchivo]);

      if (error) {
        console.warn('No se pudo eliminar la imagen anterior del bucket:', error.message);
      }
    } catch (e) {
      console.warn('Error procesando la URL de imagen para borrado:', e);
    }
  }

  async crearDiseno(
    datos: Omit<GuardarDisenoDto, 'imagen_url'>,
    archivoImagen: File
  ): Promise<Diseno> {
    const imagenUrl = await this.subirImagen(archivoImagen);

    const { data, error } = await this.supabase
      .from('disenos')
      .insert({
        ...datos,
        imagen_url: imagenUrl
      })
      .select(`
        *,
        categorias (
          id,
          nombre
        )
      `)
      .single();

    if (error) {
      // Revertir subida de imagen si falla la inserción en BD
      await this.eliminarImagenPorUrl(imagenUrl);
      throw new Error('No se pudo guardar el diseño en la base de datos.');
    }

    const nuevoDiseno = data as Diseno;
    this.disenos.update((lista) => [nuevoDiseno, ...lista]);
    return nuevoDiseno;
  }

  async actualizarDiseno(
    disenoActual: Diseno,
    datos: Omit<GuardarDisenoDto, 'imagen_url'>,
    nuevoArchivoImagen?: File | null
  ): Promise<Diseno> {
    let imagenUrlFinal = disenoActual.imagen_url;
    let imagenAnteriorParaBorrar: string | null = null;

    if (nuevoArchivoImagen) {
      imagenUrlFinal = await this.subirImagen(nuevoArchivoImagen);
      imagenAnteriorParaBorrar = disenoActual.imagen_url;
    }

    const { data, error } = await this.supabase
      .from('disenos')
      .update({
        ...datos,
        imagen_url: imagenUrlFinal
      })
      .eq('id', disenoActual.id)
      .select(`
        *,
        categorias (
          id,
          nombre
        )
      `)
      .single();

    if (error) {
      if (nuevoArchivoImagen) {
        await this.eliminarImagenPorUrl(imagenUrlFinal);
      }
      throw new Error('No se pudo actualizar el diseño.');
    }

    // Si se reemplazó la imagen y la BD actualizó bien, limpiamos el archivo antiguo
    if (imagenAnteriorParaBorrar) {
      await this.eliminarImagenPorUrl(imagenAnteriorParaBorrar);
    }

    const actualizado = data as Diseno;
    this.disenos.update((lista) =>
      lista.map((d) => (d.id === disenoActual.id ? actualizado : d))
    );
    return actualizado;
  }

  async eliminarDiseno(diseno: Diseno): Promise<void> {
    const { error } = await this.supabase
      .from('disenos')
      .delete()
      .eq('id', diseno.id);

    if (error) {
      throw new Error('No se pudo eliminar el diseño.');
    }

    await this.eliminarImagenPorUrl(diseno.imagen_url);
    this.disenos.update((lista) => lista.filter((d) => d.id !== diseno.id));
  }
}