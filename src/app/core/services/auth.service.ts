import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { User } from '@supabase/supabase-js';
import { SupabaseService } from './supabase.service';
import { Perfil } from '../models/perfil.model';
import { ToastService } from './toast.service';

/**
 * Gestiona la sesión de Supabase Auth y la carga del perfil/rol desde la tabla 'perfiles'.
 */
@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly supabase = inject(SupabaseService).client;
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  // Estado reactivo mediante Signals
  readonly usuario = signal<User | null>(null);
  readonly perfil = signal<Perfil | null>(null);
  readonly cargandoInicial = signal<boolean>(true);

  // Señales derivadas
  readonly estaAutenticado = computed(() => this.usuario() !== null);
  readonly esAdmin = computed(() => this.perfil()?.rol === 'admin');

  private promesaInicializacion: Promise<void>;

  constructor() {
    this.promesaInicializacion = this.inicializarSesion();

    // Escuchar cambios en el estado de autenticación (login, logout, token refresh)
    this.supabase.auth.onAuthStateChange(async (_event, session) => {
      const user = session?.user ?? null;
      this.usuario.set(user);

      if (user) {
        await this.cargarPerfil(user.id);
      } else {
        this.perfil.set(null);
      }
    });
  }

  /**
   * Permite a los Guards esperar a que la sesión inicial termine de resolverse.
   */
  async esperarInicializacion(): Promise<void> {
    await this.promesaInicializacion;
  }

  private async inicializarSesion(): Promise<void> {
    try {
      const { data, error } = await this.supabase.auth.getSession();
      if (error) throw error;

      const user = data.session?.user ?? null;
      this.usuario.set(user);

      if (user) {
        await this.cargarPerfil(user.id);
      }
    } catch (error) {
      console.error('Error al inicializar la sesión:', error);
    } finally {
      this.cargandoInicial.set(false);
    }
  }

  private async cargarPerfil(userId: string): Promise<void> {
    const { data, error } = await this.supabase
      .from('perfiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (error) {
      console.error('Error cargando perfil de usuario:', error);
      this.perfil.set(null);
      return;
    }

    this.perfil.set(data as Perfil);
  }

  async iniciarSesion(email: string, password: string): Promise<void> {
    const { data, error } = await this.supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      throw new Error(this.traducirErrorAuth(error.message));
    }

    if (data.user) {
      this.usuario.set(data.user);
      await this.cargarPerfil(data.user.id);
    }
  }

  async registrarse(email: string, password: string): Promise<{ requiereConfirmacionEmail: boolean }> {
    const { data, error } = await this.supabase.auth.signUp({
      email,
      password
    });

    if (error) {
      throw new Error(this.traducirErrorAuth(error.message));
    }

    // Si Supabase tiene confirmación por correo activada, session vendrá null
    const requiereConfirmacionEmail = !data.session;
    if (data.user && data.session) {
      this.usuario.set(data.user);
      await this.cargarPerfil(data.user.id);
    }

    return { requiereConfirmacionEmail };
  }

  async cerrarSesion(): Promise<void> {
    const { error } = await this.supabase.auth.signOut();
    if (error) {
      this.toast.error('No se pudo cerrar la sesión correctamente.');
      return;
    }
    this.usuario.set(null);
    this.perfil.set(null);
    this.toast.exito('Sesión cerrada.');
    await this.router.navigate(['/']);
  }

  private traducirErrorAuth(mensaje: string): string {
    const msg = mensaje.toLowerCase();
    if (msg.includes('invalid login credentials')) {
      return 'Correo electrónico o contraseña incorrectos.';
    }
    if (msg.includes('user already registered')) {
      return 'Este correo electrónico ya está registrado.';
    }
    if (msg.includes('password should be at least')) {
      return 'La contraseña debe tener al menos 6 caracteres.';
    }
    if (msg.includes('email not confirmed')) {
      return 'Debes confirmar tu correo electrónico antes de iniciar sesión.';
    }
    return 'Ocurrió un error de autenticación. Intenta nuevamente.';
  }
}