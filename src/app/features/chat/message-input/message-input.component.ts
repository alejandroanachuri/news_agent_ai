import { Component, Output, EventEmitter, Input, signal, ViewChild, ElementRef, effect } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-message-input',
  imports: [CommonModule],
  template: `
    <footer class="fixed bottom-0 left-0 w-full z-50
                   bg-[#12121d]/90 backdrop-blur-xl
                   px-4 pb-6 pt-3">
      <div class="max-w-2xl mx-auto flex items-end gap-3">
        <div class="flex-1 relative">
          <textarea
            #inputEl
            [value]="inputText()"
            (input)="onInput($event)"
            (keydown.enter)="onEnter($event)"
            [placeholder]="placeholder"
            [disabled]="disabled"
            rows="1"
            class="w-full bg-surface-container-lowest
                   ring-1 ring-outline-variant/20
                   focus:ring-primary-container/50
                   rounded-2xl px-4 py-3 pr-10
                   text-sm text-on-surface
                   placeholder:text-outline/50
                   resize-none transition-all
                   max-h-24 overflow-y-auto
                   border-none outline-none
                   disabled:opacity-50 disabled:cursor-not-allowed">
          </textarea>
          @if (inputText()) {
            <button (click)="clearInput()"
                    class="absolute right-3 top-3 text-outline hover:text-on-surface transition-colors">
              <span class="material-symbols-outlined text-lg">close</span>
            </button>
          }
        </div>
        <button
          (click)="onSend()"
          [disabled]="disabled || !inputText().trim()"
          class="flex-shrink-0 w-11 h-11 rounded-full
                 bg-gradient-to-r from-primary to-primary-container
                 text-on-primary
                 flex items-center justify-center
                 shadow-lg shadow-primary/20
                 hover:opacity-90 transition-all active:scale-95
                 disabled:opacity-40 disabled:cursor-not-allowed">
          <span class="material-symbols-outlined text-xl">arrow_upward</span>
        </button>
      </div>
    </footer>
  `
})
export class MessageInputComponent {
  @Input() disabled: boolean = false;
  @Input() placeholder: string = 'Preguntá sobre cualquier diario...';
  @Output() messageSent = new EventEmitter<string>();
  
  @ViewChild('inputEl') inputEl!: ElementRef<HTMLTextAreaElement>;
  
  inputText = signal('');

  constructor() {
    effect(() => {
      const el = this.inputEl?.nativeElement;
      if (el) {
        el.style.height = 'auto';
        el.style.height = Math.min(el.scrollHeight, 96) + 'px';
      }
    });
  }

  onInput(event: Event): void {
    const target = event.target as HTMLTextAreaElement;
    this.inputText.set(target.value);
  }

  onEnter(event: Event): void {
    event.preventDefault();
    this.onSend();
  }

  onSend(): void {
    const text = this.inputText().trim();
    if (text && !this.disabled) {
      this.messageSent.emit(text);
      this.inputText.set('');
      if (this.inputEl?.nativeElement) {
        this.inputEl.nativeElement.value = '';
      }
    }
  }

  clearInput(): void {
    this.inputText.set('');
    if (this.inputEl?.nativeElement) {
      this.inputEl.nativeElement.value = '';
      this.inputEl.nativeElement.focus();
    }
  }
}
