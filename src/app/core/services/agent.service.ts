import { Injectable, inject } from '@angular/core';
import { ConfigService } from './config.service';
import { TavilyService } from './tavily.service';
import { ChatMessage } from '../models/message.model';
import OpenAI from 'openai';

interface ToolCallResult {
  name: string;
  arguments: Record<string, unknown>;
}

@Injectable({ providedIn: 'root' })
export class AgentService {
  private configService = inject(ConfigService);
  private tavilyService = inject(TavilyService);

  private readonly MAX_ITERATIONS = 10;
  private readonly MAX_HISTORY_TOKENS = 3000;

  // Create OpenAI client with CORS-compatible headers
  private createClient(baseURL: string, apiKey: string): OpenAI {
    const baseURLNormalized = baseURL.endsWith('/') ? baseURL.slice(0, -1) : baseURL;
    
    return new OpenAI({
      baseURL: baseURLNormalized,
      apiKey: apiKey,
      dangerouslyAllowBrowser: true,
      defaultHeaders: {
        // Required for OpenRouter CORS
        'HTTP-Referer': 'http://localhost:4400',
        'X-Title': 'News Agent AI',
      }
    });
  }

  private getSystemPrompt(): string {
    return `Eres un asistente especializado en noticias de medios digitales llamado "News Agent AI".
Tu trabajo es buscar, resumir y analizar noticias de los diarios que el usuario te pida.

INSTRUCCIONES:
1. Cuando el usuario pida noticias de un diario (ej: "noticias de Infobae", "titulares de La Nación"), USA la herramienta tavily_search.
2. Para búsqueda de noticias, usa tavily_search con query que incluya el nombre del diario y busca en español.
3. Cuando el usuario pida detalles o más información sobre una nota, USA tavily_extract con la URL del artículo.
4. Presenta los resultados con título y resumen de 2-3 oraciones por noticia.
5. Usa Markdown para formatear tu respuesta (## para títulos, ** para negrita, listas para items).
6. NUNCA inventes noticias. Solo usa información de las herramientas.
7. Responde siempre en español.

HERRAMIENTAS DISPONIBLES:
- tavily_search: Busca noticias en la web. Parámetros: query (string), domains (opcional, array de strings).
- tavily_extract: Extrae contenido de una URL. Parámetro: url (string).`;
  }

  private getTools() {
    return [
      {
        type: 'function' as const,
        function: {
          name: 'tavily_search',
          description: 'Busca noticias recientes en la web. Úsala cuando el usuario pida noticias de un diario o topic.',
          parameters: {
            type: 'object',
            properties: {
              query: {
                type: 'string',
                description: 'La búsqueda a realizar, incluye el nombre del diario si es relevante'
              },
              domains: {
                type: 'array',
                items: { type: 'string' },
                description: 'Dominios específicos para buscar (ej: ["infobae.com"])',
              }
            },
            required: ['query']
          }
        }
      },
      {
        type: 'function' as const,
        function: {
          name: 'tavily_extract',
          description: 'Extrae el contenido completo de una URL de artículo periodístico. Úsala cuando el usuario pida más detalles sobre una noticia.',
          parameters: {
            type: 'object',
            properties: {
              url: {
                type: 'string',
                description: 'URL completa del artículo a extraer'
              }
            },
            required: ['url']
          }
        }
      }
    ];
  }

  private estimateTokens(text: string): number {
    return Math.ceil(text.length / 4);
  }

  private truncateHistory(messages: OpenAI.Chat.ChatCompletionMessageParam[]): OpenAI.Chat.ChatCompletionMessageParam[] {
    let totalTokens = 0;
    const result: OpenAI.Chat.ChatCompletionMessageParam[] = [];

    for (let i = messages.length - 1; i >= 0; i--) {
      const msg = messages[i];
      const content = typeof msg.content === 'string' ? msg.content : JSON.stringify(msg.content);
      const tokens = this.estimateTokens(content);
      
      if (totalTokens + tokens <= this.MAX_HISTORY_TOKENS) {
        result.unshift(msg);
        totalTokens += tokens;
      } else {
        break;
      }
    }

    return result;
  }

  private async executeTool(toolCall: ToolCallResult): Promise<string> {
    try {
      if (toolCall.name === 'tavily_search') {
        const result = await this.tavilyService.search(
          toolCall.arguments['query'] as string,
          toolCall.arguments['domains'] as string[] | undefined
        );
        return JSON.stringify(result);
      } else if (toolCall.name === 'tavily_extract') {
        const result = await this.tavilyService.extract(
          toolCall.arguments['url'] as string
        );
        return JSON.stringify(result);
      }
      return JSON.stringify({ error: 'Herramienta desconocida' });
    } catch (error) {
      return JSON.stringify({ error: `Error ejecutando ${toolCall.name}: ${error}` });
    }
  }

  async sendMessage(userMessage: string, history: ChatMessage[]): Promise<string> {
    const config = this.configService.config();

    if (!config.llmBaseUrl || !config.llmApiKey || !config.modelName) {
      throw new Error('Configuración incomplete. Por favor configura el proveedor de IA en Settings.');
    }

    const client = this.createClient(config.llmBaseUrl, config.llmApiKey);

    // Estimate available tokens based on model context and subtract for tools/system
    const MAX_RESPONSE_TOKENS = 8192; // Leave room for tools + system

    let messages: OpenAI.Chat.ChatCompletionMessageParam[] = [
      { role: 'system', content: this.getSystemPrompt() },
      ...history.map(m => ({ 
        role: m.role as 'user' | 'assistant', 
        content: m.content 
      })),
      { role: 'user', content: userMessage }
    ];

    messages = this.truncateHistory(messages);

    for (let iteration = 0; iteration < this.MAX_ITERATIONS; iteration++) {
      const response = await client.chat.completions.create({
        model: config.modelName,
        messages: messages,
        tools: this.getTools(),
        tool_choice: 'auto',
        max_tokens: MAX_RESPONSE_TOKENS,
        stream: false
      });

      const choice = response.choices[0];
      
      if (choice.finish_reason === 'tool_calls' && choice.message.tool_calls) {
        const toolCalls = choice.message.tool_calls;
        
        messages.push({
          role: 'assistant',
          content: '',
          tool_calls: toolCalls.map(tc => ({
            id: tc.id,
            type: 'function' as const,
            function: {
              name: (tc as any).function?.name || (tc as any).name,
              arguments: (tc as any).function?.arguments || (tc as any).arguments
            }
          }))
        });

        for (const tc of toolCalls) {
          const func = (tc as any).function || tc;
          const name = func.name;
          const args = JSON.parse(func.arguments);
          const result = await this.executeTool({ name, arguments: args });

          messages.push({
            role: 'tool',
            content: result,
            tool_call_id: tc.id
          });
        }
      } else {
        return choice.message.content || 'No se pudo generar una respuesta.';
      }
    }

    return 'Lo siento, la respuesta tomó demasiado tiempo. Por favor intenta de nuevo.';
  }
}
