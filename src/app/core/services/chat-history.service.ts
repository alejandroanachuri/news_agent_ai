import { Injectable } from '@angular/core';
import { openDB, IDBPDatabase } from 'idb';
import { ChatMessage } from '../models/message.model';

@Injectable({ providedIn: 'root' })
export class ChatHistoryService {
  private db: IDBPDatabase | null = null;
  private readonly DB_NAME = 'news-agent-db';
  private readonly STORE_NAME = 'messages';
  private readonly SESSION_KEY = 'current-session';

  async init(): Promise<void> {
    this.db = await openDB(this.DB_NAME, 1, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('messages')) {
          db.createObjectStore('messages', { keyPath: 'id', autoIncrement: true });
        }
      }
    });
  }

  async saveMessage(message: ChatMessage): Promise<void> {
    if (!this.db) await this.init();
    await this.db!.add(this.STORE_NAME, {
      ...message,
      timestamp: new Date(),
      sessionKey: this.SESSION_KEY
    });
  }

  async getMessages(): Promise<ChatMessage[]> {
    if (!this.db) await this.init();
    const all = await this.db!.getAll(this.STORE_NAME);
    return all
      .filter((m: any) => m.sessionKey === this.SESSION_KEY)
      .map((m: any) => ({
        role: m.role,
        content: m.content,
        timestamp: m.timestamp
      }));
  }

  async clearSession(): Promise<void> {
    if (!this.db) await this.init();
    const tx = this.db!.transaction(this.STORE_NAME, 'readwrite');
    const store = tx.objectStore('messages');
    const all = await store.getAll();
    for (const item of all) {
      if ((item as any).sessionKey === this.SESSION_KEY) {
        await store.delete((item as any).id);
      }
    }
    await tx.done;
  }
}
