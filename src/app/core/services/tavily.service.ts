import { Injectable, inject } from '@angular/core';
import { ConfigService } from './config.service';

@Injectable({ providedIn: 'root' })
export class TavilyService {
  private configService = inject(ConfigService);

  async search(query: string, domains?: string[]): Promise<any> {
    const response = await fetch('https://api.tavily.com/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        api_key: this.configService.tavilyApiKey,
        query,
        search_depth: 'advanced',
        topic: 'news',
        max_results: 5,
        include_domains: domains ?? []
      })
    });
    const data = await response.json();
    return data.results;
  }

  async extract(url: string): Promise<any> {
    const response = await fetch('https://api.tavily.com/extract', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        api_key: this.configService.tavilyApiKey,
        urls: [url]
      })
    });
    const data = await response.json();
    return data.results?.[0] ?? { error: 'No se pudo extraer el contenido' };
  }
}
