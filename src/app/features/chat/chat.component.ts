import { Component, signal, computed, effect, inject, ViewChild, ElementRef, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AgentService } from '../../core/services/agent.service';
import { ConfigService } from '../../core/services/config.service';
import { ChatHistoryService } from '../../core/services/chat-history.service';
import { ChatMessage } from '../../core/models/message.model';
import { MessageBubbleComponent } from './message-bubble/message-bubble.component';
import { TypingIndicatorComponent } from './typing-indicator/typing-indicator.component';
import { EmptyStateComponent } from './empty-state/empty-state.component';
import { MessageInputComponent } from './message-input/message-input.component';

@Component({
  selector: 'app-chat',
  imports: [
    CommonModule, 
    RouterLink, 
    MessageBubbleComponent, 
    TypingIndicatorComponent, 
    EmptyStateComponent, 
    MessageInputComponent
  ],
  template: `
    <!-- Top App Bar -->
    <header class="bg-surface flex justify-between items-center w-full px-6 py-4 fixed top-0 z-50">
      <div class="flex items-center gap-3">
        <div class="bg-primary/10 p-2 rounded-xl">
          <span class="material-symbols-outlined text-primary"
                style="font-variation-settings: 'FILL' 1;">newspaper</span>
        </div>
        <h1 class="font-headline font-bold tracking-tight text-base text-on-surface">
          News Agent AI
        </h1>
      </div>
      <div class="flex items-center gap-1">
        <button (click)="newConversation()"
                class="text-outline hover:text-on-surface hover:bg-white/10 p-2 rounded-full transition-colors"
                title="Nueva conversación">
          <span class="material-symbols-outlined">add_comment</span>
        </button>
        <button [routerLink]="['/settings']"
                class="text-outline hover:text-on-surface hover:bg-white/10 p-2 rounded-full transition-colors"
                title="Configuración">
          <span class="material-symbols-outlined">settings</span>
        </button>
      </div>
      <div class="bg-gradient-to-b from-surface-container-low to-transparent h-px w-full absolute bottom-0 left-0"></div>
    </header>

    <!-- Messages Area -->
    <main class="flex-1 flex flex-col pt-20 pb-32 px-4 overflow-y-auto">
      <div class="max-w-2xl mx-auto w-full">
        @if (showEmptyState()) {
          <app-empty-state (chipSelected)="sendMessage($event)"></app-empty-state>
        } @else {
          @for (message of messages(); track $index) {
            <app-message-bubble [message]="message"></app-message-bubble>
          }
          @if (isThinking()) {
            <app-typing-indicator [label]="thinkingLabel()"></app-typing-indicator>
          }
        }
        <div #messagesEnd></div>
      </div>
    </main>

    <!-- Message Input -->
    <app-message-input 
      [disabled]="inputDisabled()"
      (messageSent)="sendMessage($event)">
    </app-message-input>
  `
})
export class ChatComponent implements AfterViewChecked {
  private agentService = inject(AgentService);
  private configService = inject(ConfigService);
  private chatHistoryService = inject(ChatHistoryService);
  private router = inject(Router);
  
  @ViewChild('messagesEnd') private messagesEnd!: ElementRef;

  messages = signal<ChatMessage[]>([]);
  isThinking = signal(false);
  thinkingLabel = signal('Buscando noticias...');
  inputText = signal('');

  readonly inputDisabled = computed(
    () => this.isThinking() || !this.configService.isConfigured()
  );

  readonly showEmptyState = computed(() => this.messages().length === 0);

  private shouldScrollToBottom = false;

  constructor() {
    effect(() => {
      const msgs = this.messages();
      if (msgs.length > 0) {
        this.shouldScrollToBottom = true;
      }
    });
  }

  ngAfterViewChecked(): void {
    if (this.shouldScrollToBottom) {
      this.scrollToBottom();
      this.shouldScrollToBottom = false;
    }
  }

  async sendMessage(text: string): Promise<void> {
    if (!text.trim() || this.inputDisabled()) return;

    this.messages.update(msgs => [...msgs, { role: 'user', content: text }]);
    this.inputText.set('');
    this.isThinking.set(true);
    this.shouldScrollToBottom = true;

    try {
      // Determine the thinking label based on the message
      if (text.toLowerCase().includes('noticia') || text.toLowerCase().includes('titular')) {
        this.thinkingLabel.set('Buscando noticias...');
      } else if (text.toLowerCase().includes('detalle') || text.toLowerCase().includes('más')) {
        this.thinkingLabel.set('Analizando artículo...');
      } else {
        this.thinkingLabel.set('Procesando...');
      }

      const response = await this.agentService.sendMessage(text, this.messages());
      
      this.messages.update(msgs => [...msgs, { role: 'assistant', content: response }]);
      
      // Save to history
      await this.chatHistoryService.saveMessage({ role: 'user', content: text });
      await this.chatHistoryService.saveMessage({ role: 'assistant', content: response });
    } catch (error) {
      console.error('Error sending message:', error);
      this.messages.update(msgs => [...msgs, { 
        role: 'assistant', 
        content: 'Lo siento, hubo un error al procesar tu mensaje. Por favor, intenta de nuevo.' 
      }]);
    } finally {
      this.isThinking.set(false);
      this.shouldScrollToBottom = true;
    }
  }

  async newConversation(): Promise<void> {
    await this.chatHistoryService.clearSession();
    this.messages.set([]);
  }

  private scrollToBottom(): void {
    try {
      this.messagesEnd?.nativeElement?.scrollIntoView({ behavior: 'smooth' });
    } catch {}
  }
}
