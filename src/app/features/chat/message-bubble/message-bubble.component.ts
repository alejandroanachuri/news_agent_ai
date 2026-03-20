import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MarkdownModule } from 'ngx-markdown';
import { ChatMessage } from '../../../core/models/message.model';

@Component({
  selector: 'app-message-bubble',
  imports: [CommonModule, MarkdownModule],
  template: `
    @if (message.role === 'user') {
      <div class="flex justify-end mb-3">
        <div class="max-w-[75%] px-4 py-3 rounded-full rounded-br-lg
                    bg-gradient-to-r from-primary to-primary-container
                    text-on-primary text-sm leading-relaxed">
          {{ message.content }}
        </div>
      </div>
    } @else {
      <div class="flex items-start gap-3 mb-4">
        <div class="flex-shrink-0 bg-primary/10 p-1.5 rounded-full mt-1">
          <span class="material-symbols-outlined text-primary text-base"
                style="font-variation-settings: 'FILL' 1;">smart_toy</span>
        </div>
        <div class="max-w-[85%] px-4 py-3 rounded-xl rounded-tl-lg
                    bg-surface-container-high
                    text-on-surface text-sm leading-relaxed prose prose-invert max-w-none">
          <markdown [data]="message.content"></markdown>
        </div>
      </div>
    }
  `
})
export class MessageBubbleComponent {
  @Input({ required: true }) message!: ChatMessage;
}
