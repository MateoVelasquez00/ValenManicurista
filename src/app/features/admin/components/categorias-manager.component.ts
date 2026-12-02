import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CategoriasService } from '../../../core/services/categorias.service';
import { ToastService } from '../../../core/services/toast.service';
import { Categoria } from '../../../core/models/categoria.model';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-categorias-manager',
  standalone: true,
  imports: [ReactiveFormsModule, ConfirmDialogComponent],
  template: `
    <div class="rounded-3xl bg-white p-6 shadow-xs border border-stone-200/80">
      <h2 class="text-lg font-bold text-stone-900">Gestión de Categorías</h2>
      <p class="mt-1 text-xs text-stone-500">
        Crea o edita las técnicas/categorías disponibles para clasificar tus diseños.
      </p>

      <!-- Formulario Crear / Editar -->
      <form [formGroup]="formCategoria" (ngSubmit)="guardarCategoria()" class="mt-4 flex gap-2">
        <input
          type="text"
          formControlName="nombre"
          placeholder="Ej. Acrílicas, Soft Gel..."
          class="flex-1 rounded-xl border border-stone-300 px-3.5 py-2 text-sm focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-200"
        />
        <button
          type="submit"
          [disabled]="guardando()"
          class="rounded-xl bg-stone-900 px-4 py-2 text-sm font-semibold text-white hover:bg-stone-800 disabled:opacity-50 transition shrink-0"
        >
          {{ categoriaEditando() ? 'Actualizar' : 'Agregar' }}
        </button>
        @if (categoriaEditando()) {
          <button
            type="button"
            (click)="cancelarEdicion()"
            class="rounded-xl border border-stone-300 px-3 py-2 text-sm text-stone-600 hover:bg-stone-50"
          >
            ✕
          </button>
        }
      </form>
      @if (formCategoria.controls.nombre.touched && formCategoria.controls.nombre.invalid) {
        <p class="mt-1 text-xs text-rose-600">El nombre debe tener al menos 2 caracteres.</p>
      }

      <!-- Lista de categorías -->
      <ul class="mt-5 divide-y divide-stone-100">
        @for (cat of categoriasService.categorias(); track cat.id) {
          <li class="flex items-center justify-between py-2.5 text-sm">
            <span class="font-medium text-stone-800">{{ cat.nombre }}</span>
            <div class="flex items-center gap-1.5">
              <button
                type="button"
                (click)="iniciarEdicion(cat)"
                class="rounded-lg px-2.5 py-1 text-xs font-medium text-stone-600 hover:bg-stone-100"
              >
                Editar
              </button>
              <button
                type="button"
                (click)="solicitarEliminacion(cat)"
                class="rounded-lg px-2.5 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50"
              >
                Eliminar
              </button>
            </div>
          </li>
        } @empty {
          <li class="py-6 text-center text-xs text-stone-400">
            No hay categorías registradas todavía.
          </li>
        }
      </ul>
    </div>

    <app-confirm-dialog
      [abierto]="categoriaAEliminar() !== null"
      titulo="Eliminar categoría"
      [mensaje]="'¿Deseas eliminar la categoría «' + (categoriaAEliminar()?.nombre ?? '') + '»? Si tiene diseños asociados no se permitirá.'"
      [procesando]="eliminando()"
      (confirmar)="confirmarEliminacion()"
      (cancelar)="categoriaAEliminar.set(null)"
    />
  `
})
export class CategoriasManagerComponent {
  readonly categoriasService = inject(CategoriasService);
  private readonly fb = inject(FormBuilder);
  private readonly toast = inject(ToastService);

  readonly guardando = signal<boolean>(false);
  readonly eliminando = signal<boolean>(false);
  readonly categoriaEditando = signal<Categoria | null>(null);
  readonly categoriaAEliminar = signal<Categoria | null>(null);

  readonly formCategoria = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, Validators.minLength(2)]]
  });

  iniciarEdicion(categoria: Categoria): void {
    this.categoriaEditando.set(categoria);
    this.formCategoria.patchValue({ nombre: categoria.nombre });
  }

  cancelarEdicion(): void {
    this.categoriaEditando.set(null);
    this.formCategoria.reset();
  }

  async guardarCategoria(): Promise<void> {
    if (this.formCategoria.invalid) {
      this.formCategoria.markAllAsTouched();
      return;
    }

    this.guardando.set(true);
    const { nombre } = this.formCategoria.getRawValue();
    const editando = this.categoriaEditando();

    try {
      if (editando) {
        await this.categoriasService.actualizarCategoria(editando.id, nombre);
        this.toast.exito('Categoría actualizada.');
        this.cancelarEdicion();
      } else {
        await this.categoriasService.crearCategoria({ nombre });
        this.toast.exito('Categoría creada correctamente.');
        this.formCategoria.reset();
      }
    } catch (error) {
      this.toast.error(error instanceof Error ? error.message : 'Error guardando categoría.');
    } finally {
      this.guardando.set(false);
    }
  }

  solicitarEliminacion(categoria: Categoria): void {
    this.categoriaAEliminar.set(categoria);
  }

  async confirmarEliminacion(): Promise<void> {
    const target = this.categoriaAEliminar();
    if (!target) return;

    this.eliminando.set(true);
    try {
      await this.categoriasService.eliminarCategoria(target.id);
      this.toast.exito(`Categoría "${target.nombre}" eliminada.`);
      this.categoriaAEliminar.set(null);
    } catch (error) {
      this.toast.error(error instanceof Error ? error.message : 'Error al eliminar.');
    } finally {
      this.eliminando.set(false);
    }
  }
}