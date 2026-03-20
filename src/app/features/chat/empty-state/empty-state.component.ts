import { Component, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-empty-state',
  imports: [CommonModule],
  template: `
    <div class="flex flex-col items-center justify-center h-full gap-6 px-8 text-center">
      <div class="bg-primary/10 p-5 rounded-2xl">
        <span class="material-symbols-outlined text-primary text-5xl"
              style="font-variation-settings: 'FILL' 1;">newspaper</span>
      </div>
      <div class="space-y-2">
        <h2 class="font-headline font-bold text-xl text-on-surface">Tu agente de noticias</h2>
        <p class="text-sm text-on-surface-variant">
          Preguntame sobre cualquier diario. Por ejemplo:
        </p>
      </div>
      <div class="flex flex-col gap-2 w-full max-w-xs">
        <button (click)="onChipSelected('Noticias de Infobae hoy')"
                class="w-full text-left px-4 py-3 rounded-xl
                       border border-outline-variant/30
                       text-sm text-on-surface
                       hover:bg-white/5 transition-all active:scale-95">
          📰 Noticias de Infobae hoy
        </button>
        <button (click)="onChipSelected('Titulares de La Nación')"
                class="w-full text-left px-4 py-3 rounded-xl
                       border border-outline-variant/30
                       text-sm text-on-surface
                       hover:bg-white/5 transition-all active:scale-95">
          📺 Titulares de La Nación
        </button>
        <button (click)="onChipSelected('Novedades de Clarín')"
                class="w-full text-left px-4 py-3 rounded-xl
                       border border-outline-variant/30
                       text-sm text-on-surface
                       hover:bg-white/5 transition-all active:scale-95">
          🔍 Novedades de Clarín
        </button>
      </div>
    </div>
  `
})
export class EmptyStateComponent {
  @Output() chipSelected = new EventEmitter<string>();

  onChipSelected(text: string): void {
    this.chipSelected.emit(text);
  }
}
