import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  template: `
    @if (abierto()) {
      <div
        class="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/60 backdrop-blur-xs p-4"
        role="dialog"
        aria-modal="true"
      >
        <div class="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-stone-100">
          <h3 class="text-lg font-bold text-stone-900">{{ titulo() }}</h3>
          <p class="mt-2 text-sm text-stone-600 leading-relaxed">
            {{ mensaje() }}
          </p>

          <div class="mt-6 flex items-center justify-end gap-3">
            <button
              type="button"
              [disabled]="procesando()"
              (click)="cancelar.emit()"
              class="rounded-xl border border-stone-300 px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50 disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="button"
              [disabled]="procesando()"
              (click)="confirmar.emit()"
              class="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-50"
            >
              @if (procesando()) {
                <span class="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></span>
              }
              {{ textoConfirmar() }}
            </button>
          </div>
        </div>
      </div>
    }
  `
})
export class ConfirmDialogComponent {
  abierto = input.required<boolean>();
  titulo = input<string>('Confirmar eliminación');
  mensaje = input<string>('¿Estás segura de que deseas eliminar este elemento? Esta acción no se puede deshacer.');
  textoConfirmar = input<string>('Sí, eliminar');
  procesando = input<boolean>(false);

  confirmar = output<void>();
  cancelar = output<void>();
}