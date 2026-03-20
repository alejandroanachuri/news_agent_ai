import { Component, signal, effect, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ConfigService } from '../../core/services/config.service';
import { ConnectionStatusComponent } from './connection-status/connection-status.component';

@Component({
  selector: 'app-settings',
  imports: [CommonModule, ConnectionStatusComponent],
  template: `
    <header class="bg-surface flex justify-between items-center w-full px-6 py-4 fixed top-0 z-50">
      <div class="flex items-center gap-4">
        <button (click)="goBack()"
                class="text-outline hover:text-on-surface hover:bg-white/10 transition-colors p-2 rounded-full">
          <span class="material-symbols-outlined">arrow_back</span>
        </button>
        <h1 class="font-headline font-bold tracking-tight text-lg text-primary">
          Configuración
        </h1>
      </div>
      <button class="text-outline hover:text-on-surface hover:bg-white/10 transition-colors p-2 rounded-full">
        <span class="material-symbols-outlined">help</span>
      </button>
      <div class="bg-gradient-to-b from-surface-container-low to-transparent h-px w-full absolute bottom-0 left-0"></div>
    </header>

    <main class="pt-24 pb-36 px-6 max-w-2xl mx-auto w-full space-y-8">
      <!-- Proveedor de IA -->
      <section>
        <div class="flex items-center gap-2 px-2">
          <span class="material-symbols-outlined text-primary text-sm">memory</span>
          <h2 class="font-headline font-bold text-sm tracking-widest uppercase text-outline">
            Proveedor de IA
          </h2>
        </div>
        <div class="bg-surface-container-low rounded-xl p-6 space-y-6 mt-4">
          <!-- LLM Base URL -->
          <div>
            <label class="block font-label text-xs font-medium text-on-surface-variant ml-1">
              LLM Base URL
            </label>
            <div class="relative">
              <input type="text"
                     [value]="llmBaseUrl()"
                     (input)="llmBaseUrl.set($any($event.target).value)"
                     placeholder="https://openrouter.ai/api/v1"
                     class="w-full bg-surface-container-lowest border-none
                            ring-1 ring-outline-variant/20 focus:ring-primary-container/50
                            rounded-xl px-4 py-3 text-sm text-on-surface
                            placeholder:text-outline/50 transition-all" />
            </div>
          </div>

          <!-- API Key del modelo -->
          <div>
            <label class="block font-label text-xs font-medium text-on-surface-variant ml-1">
              API Key del modelo
            </label>
            <div class="relative">
              <input [type]="showLlmKey() ? 'text' : 'password'"
                     [value]="llmApiKey()"
                     (input)="llmApiKey.set($any($event.target).value)"
                     placeholder="sk-or-v1-..."
                     class="w-full bg-surface-container-lowest border-none
                            ring-1 ring-outline-variant/20 focus:ring-primary-container/50
                            rounded-xl px-4 py-3 pr-10 text-sm text-on-surface
                            placeholder:text-outline/50 transition-all" />
              <button (click)="showLlmKey.set(!showLlmKey())"
                      class="absolute right-3 top-1/2 -translate-y-1/2 text-outline hover:text-primary transition-colors">
                <span class="material-symbols-outlined text-xl">
                  {{ showLlmKey() ? 'visibility_off' : 'visibility' }}
                </span>
              </button>
            </div>
          </div>

          <!-- Nombre del modelo -->
          <div>
            <label class="block font-label text-xs font-medium text-on-surface-variant ml-1">
              Nombre del modelo
            </label>
            <input type="text"
                   [value]="modelName()"
                   (input)="modelName.set($any($event.target).value)"
                   placeholder="google/gemini-2.0-flash-thinking-exp"
                   class="w-full bg-surface-container-lowest border-none
                          ring-1 ring-outline-variant/20 focus:ring-primary-container/50
                          rounded-xl px-4 py-3 text-sm text-on-surface
                          placeholder:text-outline/50 transition-all" />
          </div>
        </div>
      </section>

      <!-- Búsqueda Web -->
      <section>
        <div class="flex items-center gap-2 px-2">
          <span class="material-symbols-outlined text-primary text-sm">public</span>
          <h2 class="font-headline font-bold text-sm tracking-widest uppercase text-outline">
            Búsqueda Web
          </h2>
        </div>
        <div class="bg-surface-container-low rounded-xl p-6 space-y-4 mt-4">
          <div>
            <div class="flex items-center justify-between">
              <label class="block font-label text-xs font-medium text-on-surface-variant ml-1">
                Tavily API Key
              </label>
              <a href="https://tavily.com" 
                 target="_blank" 
                 rel="noopener noreferrer"
                 class="text-[10px] text-primary hover:underline">
                Obtener Key
              </a>
            </div>
            <div class="relative">
              <input [type]="showTavilyKey() ? 'text' : 'password'"
                     [value]="tavilyApiKey()"
                     (input)="tavilyApiKey.set($any($event.target).value)"
                     placeholder="tvly-..."
                     class="w-full bg-surface-container-lowest border-none
                            ring-1 ring-outline-variant/20 focus:ring-primary-container/50
                            rounded-xl px-4 py-3 pr-10 text-sm text-on-surface
                            placeholder:text-outline/50 transition-all" />
              <button (click)="showTavilyKey.set(!showTavilyKey())"
                      class="absolute right-3 top-1/2 -translate-y-1/2 text-outline hover:text-primary transition-colors">
                <span class="material-symbols-outlined text-xl">
                  {{ showTavilyKey() ? 'visibility_off' : 'visibility' }}
                </span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- Acerca de -->
      <section>
        <div class="flex items-center gap-2 px-2">
          <span class="material-symbols-outlined text-primary text-sm">info</span>
          <h2 class="font-headline font-bold text-sm tracking-widest uppercase text-outline">
            Acerca de
          </h2>
        </div>
        <div class="bg-primary/5 rounded-xl p-5 flex gap-4 items-start mt-4">
          <div class="bg-primary/10 p-2 rounded-lg">
            <span class="material-symbols-outlined text-primary"
                  style="font-variation-settings: 'FILL' 1;">security</span>
          </div>
          <div class="space-y-1">
            <p class="text-sm font-medium text-primary-fixed-dim">Seguridad de datos</p>
            <p class="text-xs leading-relaxed text-secondary-fixed-dim/70">
              Las API keys se almacenan localmente en el almacenamiento seguro de tu dispositivo.
              News Agent AI no envía estas credenciales a servidores externos propios, solo a los
              proveedores configurados.
            </p>
          </div>
        </div>
        <p class="text-[10px] text-outline text-center mt-6">Versión 1.0.0 • Hecho con inteligencia</p>
      </section>
    </main>

    <!-- Footer de acciones -->
    <footer class="fixed bottom-0 left-0 w-full z-50
                   bg-surface-container-low/80 backdrop-blur-xl border-t border-white/5
                   px-6 pb-8 pt-4">
      <div class="max-w-2xl mx-auto space-y-4">
        <div class="flex gap-4">
          <button (click)="testConnection()"
                  [disabled]="connectionStatus() === 'loading'"
                  class="flex-1 py-3.5 px-6 rounded-full
                         border border-outline-variant/30
                         text-on-surface font-label font-semibold text-sm
                         hover:bg-white/5 transition-all active:scale-95
                         disabled:opacity-50 disabled:cursor-not-allowed">
            Test de conexión
          </button>
          <button (click)="save()"
                  [disabled]="!canSave()"
                  class="flex-1 py-3.5 px-6 rounded-full
                         bg-gradient-to-r from-primary to-primary-container
                         text-on-primary font-label font-bold text-sm
                         shadow-lg shadow-primary/20 hover:opacity-90 transition-all active:scale-95
                         disabled:opacity-40 disabled:cursor-not-allowed">
            Guardar
          </button>
        </div>
        <app-connection-status [status]="connectionStatus()"></app-connection-status>
      </div>
    </footer>
  `
})
export class SettingsComponent {
  private configService = inject(ConfigService);
  private router = inject(Router);

  // Use signals for reactive form fields
  llmBaseUrl = signal('');
  llmApiKey = signal('');
  modelName = signal('');
  tavilyApiKey = signal('');
  
  showLlmKey = signal(false);
  showTavilyKey = signal(false);
  connectionStatus = signal<'idle' | 'loading' | 'success' | 'error'>('idle');

  // Computed that properly tracks signal changes
  canSave = computed(() =>
    !!(this.llmBaseUrl().trim() && this.llmApiKey().trim() && 
      this.modelName().trim() && this.tavilyApiKey().trim())
  );

  constructor() {
    // Load initial values from config service
    effect(() => {
      const c = this.configService.config();
      this.llmBaseUrl.set(c.llmBaseUrl || '');
      this.llmApiKey.set(c.llmApiKey || '');
      this.modelName.set(c.modelName || '');
      this.tavilyApiKey.set(c.tavilyApiKey || '');
    });
  }

  goBack(): void {
    this.router.navigate(['/']);
  }

  async testConnection(): Promise<void> {
    this.connectionStatus.set('loading');
    
    try {
      const baseURL = this.llmBaseUrl().trim().endsWith('/') 
        ? this.llmBaseUrl().trim().slice(0, -1) 
        : this.llmBaseUrl().trim();
      
      const response = await fetch(`${baseURL}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.llmApiKey().trim()}`,
          'HTTP-Referer': 'http://localhost:4400',
          'X-Title': 'News Agent AI',
        },
        body: JSON.stringify({
          model: this.modelName().trim(),
          messages: [{ role: 'user', content: 'Hi' }],
          max_tokens: 10
        })
      });
      
      if (response.ok) {
        this.connectionStatus.set('success');
      } else {
        this.connectionStatus.set('error');
      }
    } catch (error) {
      console.error('Connection test error:', error);
      this.connectionStatus.set('error');
    }

    setTimeout(() => this.connectionStatus.set('idle'), 3000);
  }

  save(): void {
    this.configService.save({
      llmBaseUrl: this.llmBaseUrl().trim(),
      llmApiKey: this.llmApiKey().trim(),
      modelName: this.modelName().trim(),
      tavilyApiKey: this.tavilyApiKey().trim()
    });
    this.router.navigate(['/']);
  }
}
