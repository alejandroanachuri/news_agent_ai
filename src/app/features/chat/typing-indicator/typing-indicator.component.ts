import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-typing-indicator',
  imports: [CommonModule],
  template: `
    <div class="flex items-start gap-3 mb-4">
      <div class="flex-shrink-0 bg-primary/10 p-1.5 rounded-full mt-1">
        <span class="material-symbols-outlined text-primary text-base"
              style="font-variation-settings: 'FILL' 1;">smart_toy</span>
      </div>
      <div class="px-4 py-4 rounded-xl rounded-tl-lg bg-surface-container-high">
        <div class="relative">
          <div class="absolute inset-0 bg-primary-fixed-dim/10 rounded-full blur-md animate-pulse"></div>
          <div class="flex gap-1.5 relative z-10">
            <div class="w-2 h-2 rounded-full bg-primary/60 animate-bounce" style="animation-delay: 0ms"></div>
            <div class="w-2 h-2 rounded-full bg-primary/60 animate-bounce" style="animation-delay: 150ms"></div>
            <div class="w-2 h-2 rounded-full bg-primary/60 animate-bounce" style="animation-delay: 300ms"></div>
          </div>
        </div>
        @if (label) {
          <p class="text-xs text-outline mt-2">{{ label }}</p>
        }
      </div>
    </div>
  `
})
export class TypingIndicatorComponent {
  @Input() label: string = 'Buscando noticias...';
}
