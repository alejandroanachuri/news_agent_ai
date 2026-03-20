import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-connection-status',
  imports: [CommonModule],
  template: `
    @switch (status) {
      @case ('error') {
        <div class="flex items-center justify-center gap-2 text-error text-xs font-medium animate-pulse">
          <span class="material-symbols-outlined text-sm">error</span>
          <span>Error al conectar. Revisa la URL y la API Key.</span>
        </div>
      }
      @case ('success') {
        <div class="flex items-center justify-center gap-2 text-[#66bb6a] text-xs font-medium">
          <span class="material-symbols-outlined text-sm">check_circle</span>
          <span>Conexión exitosa.</span>
        </div>
      }
      @case ('loading') {
        <div class="flex items-center justify-center gap-2 text-on-surface-variant text-xs">
          <span class="material-symbols-outlined text-sm animate-spin">progress_activity</span>
          <span>Verificando conexión...</span>
        </div>
      }
    }
  `
})
export class ConnectionStatusComponent {
  @Input() status: 'idle' | 'loading' | 'success' | 'error' = 'idle';
}
