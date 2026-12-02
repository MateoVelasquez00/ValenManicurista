import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DisenosService } from '../../core/services/disenos.service';
import { CategoriasService } from '../../core/services/categorias.service';
import { ToastService } from '../../core/services/toast.service';
import { DisenoCardComponent } from './components/diseno-card.component';

@Component({
  selector: 'app-catalogo',
  standalone: true,
  imports: [FormsModule, DisenoCardComponent],
  template: `
    <section class="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <!-- Encabezado visual -->
      <div class="rounded-3xl bg-gradient-to-r from-rose-100 via-pink-50 to-amber-50 p-6 sm:p-10 border border-rose-200/60">
        <span class="inline-block rounded-full bg-white px-3.5 py-1 text-xs font-semibold text-rose-600 shadow-2xs">
          Colección Exclusiva
        </span>
        <h1 class="mt-3 text-3xl sm:text-4xl font-extrabold tracking-tight text-stone-900">
          Encuentra tu próximo diseño de uñas
        </h1>
        <p class="mt-2 max-w-2xl text-sm sm:text-base text-stone-600">
          Explora nuestro catálogo actualizado. Filtra por técnica o estilo y agenda directamente por WhatsApp con un clic.
        </p>
      </div>

      <!-- Barra de búsqueda y filtro por categorías -->
      <div class="mt-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <!-- Chips de Categorías -->
        <div class="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0">
          <button
            type="button"
            (click)="categoriaSeleccionada.set('todas')"
            class="shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition"
            [class.bg-stone-900]="categoriaSeleccionada() === 'todas'"
            [class.text-white]="categoriaSeleccionada() === 'todas'"
            [class.bg-white]="categoriaSeleccionada() !== 'todas'"
            [class.text-stone-700]="categoriaSeleccionada() !== 'todas'"
            [class.border]="categoriaSeleccionada() !== 'todas'"
            [class.border-stone-200]="categoriaSeleccionada() !== 'todas'"
          >
            Todas ({{ disenosService.disenos().length }})
          </button>

          @for (cat of categoriasService.categorias(); track cat.id) {
            <button
              type="button"
              (click)="categoriaSeleccionada.set(cat.id)"
              class="shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition"
              [class.bg-rose-600]="categoriaSeleccionada() === cat.id"
              [class.text-white]="categoriaSeleccionada() === cat.id"
              [class.bg-white]="categoriaSeleccionada() !== cat.id"
              [class.text-stone-700]="categoriaSeleccionada() !== cat.id"
              [class.border]="categoriaSeleccionada() !== cat.id"
              [class.border-stone-200]="categoriaSeleccionada() !== cat.id"
            >
              {{ cat.nombre }}
            </button>
          }
        </div>

        <!-- Buscador por nombre -->
        <div class="relative w-full md:w-72">
          <input
            type="search"
            [ngModel]="terminoBusqueda()"
            (ngModelChange)="terminoBusqueda.set($event)"
            placeholder="Buscar diseño por nombre..."
            class="w-full rounded-2xl border border-stone-200 bg-white pl-10 pr-4 py-2.5 text-sm focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-200"
          />
          <span class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400">
            🔍
          </span>
        </div>
      </div>

      <!-- Estado de Carga (Skeletons) -->
      @if (disenosService.cargando()) {
        <div class="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          @for (item of [1, 2, 3, 4, 5, 6]; track item) {
            <div class="overflow-hidden rounded-3xl bg-white border border-stone-100 p-4 space-y-4 animate-pulse">
              <div class="aspect-[4/3] w-full rounded-2xl bg-stone-200"></div>
              <div class="h-5 w-2/3 rounded-lg bg-stone-200"></div>
              <div class="h-4 w-full rounded-lg bg-stone-100"></div>
              <div class="h-11 w-full rounded-2xl bg-stone-200"></div>
            </div>
          }
        </div>
      } @else if (disenosFiltrados().length === 0) {
        <!-- Estado Vacío -->
        <div class="mt-12 rounded-3xl border border-dashed border-rose-200 bg-white p-12 text-center">
          <p class="text-4xl">💅</p>
          <h3 class="mt-3 text-lg font-bold text-stone-900">
            No encontramos diseños con esos criterios
          </h3>
          <p class="mt-1 text-sm text-stone-500">
            Intenta limpiar el buscador o seleccionar otra categoría del catálogo.
          </p>
          @if (categoriaSeleccionada() !== 'todas' || terminoBusqueda().trim() !== '') {
            <button
              type="button"
              (click)="limpiarFiltros()"
              class="mt-5 rounded-xl bg-rose-100 px-4 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-200 transition"
            >
              Ver todos los diseños
            </button>
          }
        </div>
      } @else {
        <!-- Grilla de Diseños -->
        <div class="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          @for (diseno of disenosFiltrados(); track diseno.id) {
            <app-diseno-card [diseno]="diseno" />
          }
        </div>
      }
    </section>
  `
})
export class CatalogoComponent implements OnInit {
  readonly disenosService = inject(DisenosService);
  readonly categoriasService = inject(CategoriasService);
  private readonly toast = inject(ToastService);

  readonly categoriaSeleccionada = signal<string>('todas');
  readonly terminoBusqueda = signal<string>('');

  readonly disenosFiltrados = computed(() => {
    const lista = this.disenosService.disenos();
    const catId = this.categoriaSeleccionada();
    const busqueda = this.terminoBusqueda().trim().toLowerCase();

    return lista.filter((diseno) => {
      const coincideCategoria = catId === 'todas' || diseno.categoria_id === catId;
      const coincideNombre =
        busqueda === '' ||
        diseno.nombre.toLowerCase().includes(busqueda) ||
        diseno.descripcion.toLowerCase().includes(busqueda);

      return coincideCategoria && coincideNombre;
    });
  });

  async ngOnInit(): Promise<void> {
    try {
      await Promise.all([
        this.categoriasService.cargarCategorias(),
        this.disenosService.cargarDisenos()
      ]);
    } catch {
      this.toast.error('Error al cargar el catálogo. Por favor recarga la página.');
    }
  }

  limpiarFiltros(): void {
    this.categoriaSeleccionada.set('todas');
    this.terminoBusqueda.set('');
  }
}