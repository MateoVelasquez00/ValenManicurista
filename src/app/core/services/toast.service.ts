import { Injectable, signal } from '@angular/core';

export type ToastTipo = 'success' | 'error' | 'info';

export interface ToastMensaje {
  id: number;
  texto: string;
  tipo: ToastTipo;
}

/**
 * Servicio reactivo basado en Signals para gestionar notificaciones visuales (Toasts).
 */
@Injectable({
  providedIn: 'root'
})
export class ToastService {
  private contadorId = 0;
  readonly toasts = signal<ToastMensaje[]>([]);

  mostrar(texto: string, tipo: ToastTipo = 'info', duracionMs = 4500): void {
    const id = ++this.contadorId;
    this.toasts.update((actuales) => [...actuales, { id, texto, tipo }]);

    setTimeout(() => {
      this.cerrar(id);
    }, duracionMs);
  }

  exito(texto: string): void {
    this.mostrar(texto, 'success');
  }

  error(texto: string): void {
    this.mostrar(texto, 'error', 6000);
  }

  cerrar(id: number): void {
    this.toasts.update((actuales) => actuales.filter((t) => t.id !== id));
  }
}