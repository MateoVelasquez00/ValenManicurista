import { Component, computed, input } from '@angular/core';
import { Diseno } from '../../../core/models/diseno.model';
import { MonedaLocalPipe } from '../../../shared/pipes/moneda-local.pipe';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-diseno-card',
  standalone: true,
  imports: [MonedaLocalPipe],
  template: `
    <article
      class="group flex flex-col overflow-hidden rounded-3xl bg-white border border-rose-100/80 shadow-sm hover:shadow-xl hover:shadow-rose-100/50 transition-all duration-300"
    >
      <!-- Fotografía con badge de categoría -->
      <div class="relative aspect-[4/3] w-full overflow-hidden bg-rose-50">
        <img
          [src]="diseno().imagen_url"
          [alt]="diseno().nombre"
          loading="lazy"
          class="h-full w-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
        />
        @if (diseno().categorias?.nombre) {
          <span
            class="absolute top-3 left-3 rounded-full bg-white/90 backdrop-blur-xs px-3 py-1 text-xs font-semibold text-rose-700 shadow-xs"
          >
            {{ diseno().categorias?.nombre }}
          </span>
        }
      </div>

      <!-- Contenido -->
      <div class="flex flex-1 flex-col p-5">
        <div class="flex items-start justify-between gap-2">
          <h3 class="text-lg font-bold text-stone-900 leading-snug">
            {{ diseno().nombre }}
          </h3>
          <span class="shrink-0 rounded-xl bg-rose-50 px-2.5 py-1 text-sm font-extrabold text-rose-700">
            {{ diseno().precio | monedaLocal }}
          </span>
        </div>

        <p class="mt-2.5 text-sm text-stone-600 line-clamp-3 flex-1 leading-relaxed">
          {{ diseno().descripcion }}
        </p>

        <!-- Botón de WhatsApp -->
        <div class="mt-5 pt-4 border-t border-stone-100">
          <a
            [href]="whatsappUrl()"
            target="_blank"
            rel="noopener noreferrer"
            class="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-xs hover:bg-emerald-700 active:scale-[0.99] transition"
          >
            <svg class="h-5 w-5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.94-.708-1.793s.448-1.273.607-1.446c.159-.173.346-.217.462-.217l.332.006c.106.005.249-.04.39.298.144.347.491 1.2.534 1.287.043.087.072.188.014.304-.058.116-.087.188-.173.289l-.26.304c-.087.086-.177.18-.076.354.101.174.449.741.964 1.201.662.591 1.221.774 1.394.86s.274.072.376-.043c.101-.116.433-.506.549-.68.116-.173.231-.145.39-.087s1.011.477 1.184.564.289.13.332.202c.045.072.045.419-.1.824z"/>
            </svg>
            Agendar por WhatsApp
          </a>
        </div>
      </div>
    </article>
  `
})
export class DisenoCardComponent {
  diseno = input.required<Diseno>();

  private readonly formatter = new Intl.NumberFormat(environment.currencyLocale, {
    style: 'currency',
    currency: environment.currencyCode,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  });

  readonly whatsappUrl = computed(() => {
    const item = this.diseno();
    const precioFormateado = this.formatter.format(item.precio);
    const mensaje = `Hola, me interesa agendar el diseño "${item.nombre}" por valor de ${precioFormateado}.`;
    return `https://wa.me/${environment.whatsappNumber}?text=${encodeURIComponent(mensaje)}`;
  });
}