import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-login-registro',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <div class="min-h-[calc(100vh-4.5rem)] flex items-center justify-center px-4 py-12">
      <div class="w-full max-w-md rounded-3xl bg-white p-8 shadow-xl shadow-rose-100/60 border border-rose-100">
        <div class="text-center">
          <span class="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-100 text-rose-600 text-xl font-bold">
            ✦
          </span>
          <h1 class="mt-4 text-2xl font-bold text-stone-900">
            {{ modoRegistro() ? 'Crear cuenta' : 'Bienvenida de nuevo' }}
          </h1>
          <p class="mt-1.5 text-sm text-stone-500">
            {{
              modoRegistro()
                ? 'Regístrate para guardar tu perfil de clienta.'
                : 'Inicia sesión para acceder a tu cuenta o administrar el estudio.'
            }}
          </p>
        </div>

        <form [formGroup]="formulario" (ngSubmit)="onSubmit()" class="mt-7 space-y-5">
          <div>
            <label for="email" class="block text-sm font-medium text-stone-700">
              Correo electrónico
            </label>
            <input
              id="email"
              type="email"
              formControlName="email"
              placeholder="ejemplo@correo.com"
              class="mt-1.5 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-200"
            />
            @if (formulario.controls.email.touched && formulario.controls.email.invalid) {
              <p class="mt-1 text-xs text-rose-600">Ingresa un correo electrónico válido.</p>
            }
          </div>

          <div>
            <label for="password" class="block text-sm font-medium text-stone-700">
              Contraseña
            </label>
            <input
              id="password"
              type="password"
              formControlName="password"
              placeholder="Mínimo 6 caracteres"
              class="mt-1.5 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-200"
            />
            @if (formulario.controls.password.touched && formulario.controls.password.invalid) {
              <p class="mt-1 text-xs text-rose-600">
                La contraseña es obligatoria y debe tener al menos 6 caracteres.
              </p>
            }
          </div>

          <button
            type="submit"
            [disabled]="enviando()"
            class="w-full flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-rose-700 disabled:opacity-60 transition"
          >
            @if (enviando()) {
              <span class="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></span>
            }
            {{ modoRegistro() ? 'Registrarme' : 'Iniciar sesión' }}
          </button>
        </form>

        <div class="mt-6 text-center text-sm text-stone-600">
          {{ modoRegistro() ? '¿Ya tienes una cuenta?' : '¿Aún no tienes cuenta?' }}
          <button
            type="button"
            (click)="alternarModo()"
            class="ml-1 font-semibold text-rose-600 hover:text-rose-700 underline underline-offset-2"
          >
            {{ modoRegistro() ? 'Inicia sesión' : 'Regístrate aquí' }}
          </button>
        </div>
      </div>
    </div>
  `
})
export class LoginRegistroComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  readonly modoRegistro = signal<boolean>(false);
  readonly enviando = signal<boolean>(false);

  readonly formulario = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  alternarModo(): void {
    this.modoRegistro.update((v) => !v);
    this.formulario.reset();
  }

  async onSubmit(): Promise<void> {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    this.enviando.set(true);
    const { email, password } = this.formulario.getRawValue();

    try {
      if (this.modoRegistro()) {
        const { requiereConfirmacionEmail } = await this.authService.registrarse(email, password);
        if (requiereConfirmacionEmail) {
          this.toast.exito('Registro exitoso. Revisa tu correo para confirmar tu cuenta.');
          this.modoRegistro.set(false);
        } else {
          this.toast.exito('¡Cuenta creada con éxito!');
          await this.router.navigate(['/']);
        }
      } else {
        await this.authService.iniciarSesion(email, password);
        this.toast.exito('¡Bienvenida!');
        const destino = this.authService.esAdmin() ? '/admin' : '/';
        await this.router.navigate([destino]);
      }
    } catch (error) {
      const mensaje = error instanceof Error ? error.message : 'Error inesperado.';
      this.toast.error(mensaje);
    } finally {
      this.enviando.set(false);
    }
  }
}