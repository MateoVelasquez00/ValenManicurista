import { Component, OnChanges, SimpleChanges, inject, input, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Diseno } from '../../../core/models/diseno.model';
import { Categoria } from '../../../core/models/categoria.model';
import { DisenosService } from '../../../core/services/disenos.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-diseno-form-modal',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    @if (abierto()) {
      <div
        class="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/60 backdrop-blur-xs p-4 overflow-y-auto"
        role="dialog"
        aria-modal="true"
      >
        <div class="w-full max-w-lg rounded-3xl bg-white p-6 sm:p-8 shadow-2xl border border-stone-100 my-8">
          <div class="flex items-center justify-between">
            <h3 class="text-xl font-bold text-stone-900">
              {{ disenoEditar() ? 'Editar diseño' : 'Publicar nuevo diseño' }}
            </h3>
            <button
              type="button"
              (click)="cerrarModal()"
              class="rounded-full p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700"
            >
              ✕
            </button>
          </div>

          <form [formGroup]="form" (ngSubmit)="guardar()" class="mt-5 space-y-4">
            <!-- Selección y Previsualización de Imagen -->
            <div>
              <label class="block text-sm font-medium text-stone-700">
                Fotografía del diseño {{ disenoEditar() ? '(opcional para reemplazar)' : '*' }}
              </label>

              <div class="mt-2 flex items-center gap-4">
                <div class="h-24 w-28 shrink-0 overflow-hidden rounded-2xl border border-stone-200 bg-rose-50 flex items-center justify-center">
                  @if (vistaPreviaUrl()) {
                    <img
                      [src]="vistaPreviaUrl()"
                      alt="Vista previa"
                      class="h-full w-full object-cover"
                    />
                  } @else {
                    <span class="text-xs text-stone-400 text-center px-2">Sin imagen</span>
                  }
                </div>

                <div class="flex-1">
                  <input
                    type="file"
                    accept="image/png, image/jpeg, image/webp, image/avif"
                    (change)="onArchivoSeleccionado($event)"
                    class="block w-full text-xs text-stone-600 file:mr-3 file:rounded-xl file:border-0 file:bg-rose-50 file:px-3.5 file:py-2 file:text-xs file:font-semibold file:text-rose-700 hover:file:bg-rose-100"
                  />
                  <p class="mt-1.5 text-[11px] text-stone-400">
                    JPG, PNG o WEBP. Tamaño máximo 5 MB.
                  </p>
                </div>
              </div>
              @if (errorImagen()) {
                <p class="mt-1 text-xs text-rose-600">{{ errorImagen() }}</p>
              }
            </div>

            <!-- Nombre -->
            <div>
              <label for="nombreDiseno" class="block text-sm font-medium text-stone-700">
                Nombre del diseño *
              </label>
              <input
                id="nombreDiseno"
                type="text"
                formControlName="nombre"
                placeholder="Ej. French Glazed Pearl"
                class="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-200"
              />
              @if (form.controls.nombre.touched && form.controls.nombre.invalid) {
                <p class="mt-1 text-xs text-rose-600">El nombre es obligatorio (mínimo 3 caracteres).</p>
              }
            </div>

            <!-- Categoría y Precio -->
            <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label for="categoriaDiseno" class="block text-sm font-medium text-stone-700">
                  Categoría *
                </label>
                <select
                  id="categoriaDiseno"
                  formControlName="categoria_id"
                  class="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-200"
                >
                  <option value="" disabled>Selecciona una...</option>
                  @for (cat of categorias(); track cat.id) {
                    <option [value]="cat.id">{{ cat.nombre }}</option>
                  }
                </select>
                @if (form.controls.categoria_id.touched && form.controls.categoria_id.invalid) {
                  <p class="mt-1 text-xs text-rose-600">Selecciona una categoría.</p>
                }
              </div>

              <div>
                <label for="precioDiseno" class="block text-sm font-medium text-stone-700">
                  Precio (COP) *
                </label>
                <input
                  id="precioDiseno"
                  type="number"
                  min="0"
                  step="1000"
                  formControlName="precio"
                  placeholder="45000"
                  class="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-200"
                />
                @if (form.controls.precio.touched && form.controls.precio.invalid) {
                  <p class="mt-1 text-xs text-rose-600">Ingresa un precio válido mayor o igual a 0.</p>
                }
              </div>
            </div>

            <!-- Descripción -->
            <div>
              <label for="descDiseno" class="block text-sm font-medium text-stone-700">
                Descripción *
              </label>
              <textarea
                id="descDiseno"
                rows="3"
                formControlName="descripcion"
                placeholder="Describe la técnica, acabado, largo sugerido o detalles incluidos..."
                class="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-200"
              ></textarea>
              @if (form.controls.descripcion.touched && form.controls.descripcion.invalid) {
                <p class="mt-1 text-xs text-rose-600">La descripción debe tener al menos 5 caracteres.</p>
              }
            </div>

            <!-- Acciones -->
            <div class="pt-3 flex items-center justify-end gap-3 border-t border-stone-100">
              <button
                type="button"
                [disabled]="guardando()"
                (click)="cerrarModal()"
                class="rounded-xl border border-stone-300 px-4 py-2.5 text-sm font-medium text-stone-700 hover:bg-stone-50 disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                type="submit"
                [disabled]="guardando()"
                class="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-50 transition"
              >
                @if (guardando()) {
                  <span class="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></span>
                }
                {{ disenoEditar() ? 'Guardar cambios' : 'Publicar diseño' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    }
  `
})
export class DisenoFormModalComponent implements OnChanges {
  private readonly fb = inject(FormBuilder);
  private readonly disenosService = inject(DisenosService);
  private readonly toast = inject(ToastService);

  abierto = input.required<boolean>();
  disenoEditar = input<Diseno | null>(null);
  categorias = input.required<Categoria[]>();

  cerrar = output<void>();

  readonly guardando = signal<boolean>(false);
  readonly archivoSeleccionado = signal<File | null>(null);
  readonly vistaPreviaUrl = signal<string | null>(null);
  readonly errorImagen = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, Validators.minLength(3)]],
    categoria_id: ['', [Validators.required]],
    precio: [0, [Validators.required, Validators.min(0)]],
    descripcion: ['', [Validators.required, Validators.minLength(5)]]
  });

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['abierto'] || changes['disenoEditar']) {
      const actual = this.disenoEditar();
      this.archivoSeleccionado.set(null);
      this.errorImagen.set(null);

      if (actual) {
        this.form.patchValue({
          nombre: actual.nombre,
          categoria_id: actual.categoria_id,
          precio: actual.precio,
          descripcion: actual.descripcion
        });
        this.vistaPreviaUrl.set(actual.imagen_url);
      } else {
        this.form.reset({ nombre: '', categoria_id: '', precio: 0, descripcion: '' });
        this.vistaPreviaUrl.set(null);
      }
    }
  }

  onArchivoSeleccionado(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    this.errorImagen.set(null);

    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      this.errorImagen.set('La imagen supera el límite permitido de 5 MB.');
      input.value = '';
      return;
    }

    this.archivoSeleccionado.set(file);

    const reader = new FileReader();
    reader.onload = () => {
      this.vistaPreviaUrl.set(reader.result as string);
    };
    reader.readAsDataURL(file);
  }

  cerrarModal(): void {
    if (!this.guardando()) {
      this.cerrar.emit();
    }
  }

  async guardar(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
    }

    const editando = this.disenoEditar();
    const archivo = this.archivoSeleccionado();

    if (!editando && !archivo) {
      this.errorImagen.set('Debes seleccionar una fotografía para el nuevo diseño.');
      return;
    }

    if (this.form.invalid) return;

    this.guardando.set(true);
    const datos = this.form.getRawValue();

    try {
      if (editando) {
        await this.disenosService.actualizarDiseno(editando, datos, archivo);
        this.toast.exito('Diseño actualizado correctamente.');
      } else if (archivo) {
        await this.disenosService.crearDiseno(datos, archivo);
        this.toast.exito('¡Diseño publicado en el catálogo!');
      }
      this.cerrar.emit();
    } catch (error) {
      this.toast.error(error instanceof Error ? error.message : 'Error al guardar el diseño.');
    } finally {
      this.guardando.set(false);
    }
  }
}