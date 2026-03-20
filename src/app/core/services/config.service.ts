import { Injectable, signal, computed } from '@angular/core';
import { environment } from '../../../environments/environment';
import { AppConfig } from '../models/config.model';

@Injectable({ providedIn: 'root' })
export class ConfigService {
  private readonly _config = signal<AppConfig>(this.loadConfig());

  readonly config = this._config.asReadonly();

  readonly isConfigured = computed(() => {
    const c = this._config();
    return !!(c.llmBaseUrl && c.llmApiKey && c.modelName && c.tavilyApiKey);
  });

  private loadConfig(): AppConfig {
    if (!environment.production && environment.devConfig) {
      return environment.devConfig;
    }
    const stored = localStorage.getItem('app-config');
    return stored ? JSON.parse(stored) : {
      llmBaseUrl: '',
      llmApiKey: '',
      modelName: '',
      tavilyApiKey: ''
    };
  }

  save(config: AppConfig): void {
    if (environment.production) {
      localStorage.setItem('app-config', JSON.stringify(config));
    }
    this._config.set(config);
  }

  get tavilyApiKey(): string {
    return this._config().tavilyApiKey;
  }
}
