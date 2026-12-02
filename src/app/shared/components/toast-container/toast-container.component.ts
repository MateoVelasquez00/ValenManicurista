import { Component, inject } from '@angular/core';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  template: `
    <div
      aria-live="polite"
      class="fixed bottom-4 right-4 z-50 flex flex-col gap-2.5 max-w-sm w-full px-4 sm:px-0 pointer-events-none"
    >
      @for (toast of toastService.toasts(); track toast.id) {
        <div
          class="pointer-events-auto flex items-start justify-between gap-3 rounded-xl px-4 py-3.5 shadow-lg border text-sm font-medium transition-all"
          [class.bg-emerald-50]="toast.tipo === 'success'"
          [class.border-emerald-200]="toast.tipo === 'success'"
          [class.text-emerald-900]="toast.tipo === 'success'"
          [class.bg-rose-50]="toast.tipo === 'error'"
          [class.border-rose-200]="toast.tipo === 'error'"
          [class.text-rose-900]="toast.tipo === 'error'"
          [class.bg-stone-800]="toast.tipo === 'info'"
          [class.border-stone-700]="toast.tipo === 'info'"
          [class.text-white]="toast.tipo === 'info'"
        >
          <span class="leading-snug">{{ toast.texto }}</span>
          <button
            type="button"
            (click)="toastService.cerrar(toast.id)"
            class="opacity-70 hover:opacity-100 text-xs font-bold shrink-0"
            aria-label="Cerrar notificación"
          >
            ✕
          </button>
        </div>
      }
    </div>
  `
})
export class ToastContainerComponent {
  readonly toastService = inject(ToastService);
}