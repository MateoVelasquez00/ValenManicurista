import { Component, OnInit, inject, signal } from '@angular/core';
import { DisenosService } from '../../core/services/disenos.service';
import { CategoriasService } from '../../core/services/categorias.service';
import { ToastService } from '../../core/services/toast.service';
import { Diseno } from '../../core/models/diseno.model';
import { MonedaLocalPipe } from '../../shared/pipes/moneda-local.pipe';
import { CategoriasManagerComponent } from './components/categorias-manager.component';
import { DisenoFormModalComponent } from './components/diseno-form-modal.component';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [
    MonedaLocalPipe,
    CategoriasManagerComponent,
    DisenoFormModalComponent,
    ConfirmDialogComponent
  ],
  template: `
    <section class="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <!-- Encabezado -->
      <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 class="text-2xl sm:text-3xl font-extrabold text-stone-900">
            Panel de Administración
          </h1>
          <p class="mt-1 text-sm text-stone-500">
            Administra los diseños publicados en tu catálogo y organiza tus categorías.
          </p>
        </div>

        <button
          type="button"
          (click)="abrirModalCrear()"
          class="inline-flex items-center justify-center gap-2 rounded-2xl bg-rose-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-rose-700 transition"
        >
          <span class="text-base leading-none">+</span>
          Nuevo Diseño
        </button>
      </div>

      <!-- Layout 2 columnas: Tabla de Diseños (izquierda) + Categorías (derecha) -->
      <div class="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-3 items-start">
        <!-- Lista / Tabla de Diseños -->
        <div class="lg:col-span-2 rounded-3xl bg-white shadow-xs border border-stone-200/80 overflow-hidden">
          <div class="px-6 py-4 border-b border-stone-100 flex items-center justify-between">
            <h2 class="text-lg font-bold text-stone-900">
              Diseños Publicados ({{ disenosService.disenos().length }})
            </h2>
          </div>

          @if (disenosService.cargando()) {
            <div class="p-8 text-center text-sm text-stone-500 flex items-center justify-center gap-2">
              <span class="h-5 w-5 animate-spin rounded-full border-2 border-rose-600 border-t-transparent"></span>
              Cargando diseños...
            </div>
          } @else if (disenosService.disenos().length === 0) {
            <div class="p-12 text-center">
              <p class="text-3xl">✨</p>
              <h3 class="mt-2 text-base font-bold text-stone-900">Aún no has publicado diseños</h3>
              <p class="mt-1 text-sm text-stone-500">
                Haz clic en "Nuevo Diseño" para subir tu primer trabajo al catálogo.
              </p>
            </div>
          } @else {
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse">
                <thead>
                  <tr class="border-b border-stone-100 bg-stone-50/70 text-xs font-semibold uppercase tracking-wider text-stone-500">
                    <th class="px-5 py-3.5">Diseño</th>
                    <th class="px-5 py-3.5">Categoría</th>
                    <th class="px-5 py-3.5">Precio</th>
                    <th class="px-5 py-3.5 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-stone-100 text-sm">
                  @for (diseno of disenosService.disenos(); track diseno.id) {
                    <tr class="hover:bg-rose-50/30 transition">
                      <td class="px-5 py-3.5">
                        <div class="flex items-center gap-3.5">
                          <img
                            [src]="diseno.imagen_url"
                            [alt]="diseno.nombre"
                            class="h-14 w-14 rounded-xl object-cover bg-stone-100 shrink-0 border border-stone-200"
                          />
                          <div>
                            <p class="font-bold text-stone-900">{{ diseno.nombre }}</p>
                            <p class="text-xs text-stone-500 line-clamp-1 max-w-xs">
                              {{ diseno.descripcion }}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td class="px-5 py-3.5">
                        <span class="inline-block rounded-full bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700">
                          {{ diseno.categorias?.nombre ?? 'Sin categoría' }}
                        </span>
                      </td>
                      <td class="px-5 py-3.5 font-semibold text-stone-800 whitespace-nowrap">
                        {{ diseno.precio | monedaLocal }}
                      </td>
                      <td class="px-5 py-3.5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          (click)="abrirModalEditar(diseno)"
                          class="rounded-xl px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-100 transition"
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          (click)="solicitarEliminarDiseno(diseno)"
                          class="ml-1 rounded-xl px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition"
                        >
                          Eliminar
                        </button>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }
        </div>

        <!-- Gestor de Categorías -->
        <div class="lg:col-span-1">
          <app-categorias-manager />
        </div>
      </div>
    </section>

    <!-- Modal Crear / Editar Diseño -->
    <app-diseno-form-modal
      [abierto]="modalAbierto()"
      [disenoEditar]="disenoEnEdicion()"
      [categorias]="categoriasService.categorias()"
      (cerrar)="cerrarModal()"
    />

    <!-- Confirmación de Borrado -->
    <app-confirm-dialog
      [abierto]="disenoAEliminar() !== null"
      titulo="Eliminar diseño"
      [mensaje]="'¿Estás segura de eliminar el diseño «' + (disenoAEliminar()?.nombre ?? '') + '»? También se eliminará su fotografía del almacenamiento.'"
      [procesando]="eliminando()"
      (confirmar)="confirmarEliminarDiseno()"
      (cancelar)="disenoAEliminar.set(null)"
    />
  `
})
export class AdminDashboardComponent implements OnInit {
  readonly disenosService = inject(DisenosService);
  readonly categoriasService = inject(CategoriasService);
  private readonly toast = inject(ToastService);

  readonly modalAbierto = signal<boolean>(false);
  readonly disenoEnEdicion = signal<Diseno | null>(null);
  readonly disenoAEliminar = signal<Diseno | null>(null);
  readonly eliminando = signal<boolean>(false);

  async ngOnInit(): Promise<void> {
    try {
      await Promise.all([
        this.categoriasService.cargarCategorias(),
        this.disenosService.cargarDisenos()
      ]);
    } catch {
      this.toast.error('Error al cargar los datos administrativos.');
    }
  }

  abrirModalCrear(): void {
    if (this.categoriasService.categorias().length === 0) {
      this.toast.error('Primero debes crear al menos una categoría en el panel derecho.');
      return;
    }
    this.disenoEnEdicion.set(null);
    this.modalAbierto.set(true);
  }

  abrirModalEditar(diseno: Diseno): void {
    this.disenoEnEdicion.set(diseno);
    this.modalAbierto.set(true);
  }

  cerrarModal(): void {
    this.modalAbierto.set(false);
    this.disenoEnEdicion.set(null);
  }

  solicitarEliminarDiseno(diseno: Diseno): void {
    this.disenoAEliminar.set(diseno);
  }

  async confirmarEliminarDiseno(): Promise<void> {
    const target = this.disenoAEliminar();
    if (!target) return;

    this.eliminando.set(true);
    try {
      await this.disenosService.eliminarDiseno(target);
      this.toast.exito('Diseño eliminado correctamente.');
      this.disenoAEliminar.set(null);
    } catch (error) {
      this.toast.error(error instanceof Error ? error.message : 'Error al eliminar el diseño.');
    } finally {
      this.eliminando.set(false);
    }
  }
}