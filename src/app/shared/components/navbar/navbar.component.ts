import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <header class="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-rose-100">
      <nav class="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <!-- Marca -->
        <a routerLink="/" class="flex items-center gap-2.5 group">
          <span class="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-500 text-white font-bold shadow-xs group-hover:bg-rose-600 transition">
            ✦
          </span>
          <div>
            <span class="block text-base font-bold tracking-tight text-stone-900">
              Atelier Nail Studio
            </span>
            <span class="block text-[11px] text-rose-500 font-medium -mt-1">
              Catálogo & Citas
            </span>
          </div>
        </a>

        <!-- Navegación y acciones -->
        <div class="flex items-center gap-2 sm:gap-4">
          <a
            routerLink="/"
            routerLinkActive="text-rose-600 bg-rose-50"
            [routerLinkActiveOptions]="{ exact: true }"
            class="rounded-xl px-3 py-2 text-sm font-medium text-stone-600 hover:text-rose-600 transition"
          >
            Catálogo
          </a>

          @if (authService.esAdmin()) {
            <a
              routerLink="/admin"
              routerLinkActive="text-rose-600 bg-rose-50"
              class="rounded-xl px-3 py-2 text-sm font-semibold text-stone-700 hover:text-rose-600 transition"
            >
              Panel Admin
            </a>
          }

          @if (!authService.cargandoInicial()) {
            @if (authService.estaAutenticado()) {
              <div class="flex items-center gap-2 pl-2 border-l border-stone-200">
                <span class="hidden md:inline text-xs text-stone-500 max-w-[160px] truncate">
                  {{ authService.usuario()?.email }}
                </span>
                <button
                  type="button"
                  (click)="authService.cerrarSesion()"
                  class="rounded-xl border border-stone-200 px-3 py-1.5 text-xs sm:text-sm font-medium text-stone-700 hover:bg-stone-100 transition"
                >
                  Salir
                </button>
              </div>
            } @else {
              <a
                routerLink="/auth"
                class="rounded-xl bg-stone-900 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-stone-800 transition"
              >
                Ingresar
              </a>
            }
          }
        </div>
      </nav>
    </header>
  `
})
export class NavbarComponent {
  readonly authService = inject(AuthService);
}