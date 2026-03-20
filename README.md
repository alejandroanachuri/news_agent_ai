# News Agent AI

PWA de chat con Agente de IA para buscar y resumir noticias de medios digitales usando Tavily API.

## Características

- 🤖 Agente de IA con tool-calling para búsqueda de noticias
- 🔍 Integración con Tavily API para búsqueda web
- 💬 Interfaz de chat conversacional con Markdown
- 🌙 Tema oscuro con diseño "High-End Editorial AI"
- 📱 PWA instalable en iOS y Android
- 💾 Historial de chat persistente con IndexedDB
- ⚡ Señales de Angular 20 para estado reactivo

## Requisitos Previos

- Node.js 18+ (recomendado Node.js 20 LTS)
- npm o yarn

## Configuración

### 1. Clonar el proyecto

```bash
git clone <repository-url>
cd news-agent-ai
npm install
```

### 2. Obtener API Keys

Necesitás crear cuentas en los siguientes servicios:

#### Tavily API (Búsqueda de noticias)
1. Visitá https://tavily.com
2. Registrate gratis
3. Copiá tu API key del dashboard
4. **Free tier**: 1,000 requests/mes

#### Proveedor de LLM

Tenés varias opciones:

**Opción A: Groq (Recomendado - Gratis y rápido)**
1. Visitá https://console.groq.com
2. Registrate gratis (no requiere tarjeta de crédito)
3. Creá una API key
4. **Free tier**: 14,400 requests/min, modelos: llama-3.3-70b-versatile, mixtral-8x7b-32768

**Opción B: OpenRouter**
1. Visitá https://openrouter.ai
2. Registrate y agregá créditos ($$)
3. Creá una API key
4. Modelos recomendados:
   - `meta-llama/llama-3.2-3b-instruct` (económico)
   - `mistralai/mistral-nemo` (buen balance)
   - `google/gemini-2.0-flash-thinking-exp` (requiere más créditos)

### 3. Configurar la aplicación

1. Iniciá el servidor de desarrollo:
   ```bash
   npm start
   ```

2. Abrí http://localhost:4200 en tu navegador

3. Ve a **Settings** (ícono de engranaje)

4. Completá los campos:

#### Para Groq:
```
LLM Base URL:    https://api.groq.com/openai/v1
API Key:         gsk_...
Modelo:          llama-3.3-70b-versatile
Tavily API Key:  tvly-...
```

#### Para OpenRouter:
```
LLM Base URL:    https://openrouter.ai/api/v1
API Key:         sk-or-v1-...
Modelo:          meta-llama/llama-3.2-3b-instruct
Tavily API Key:  tvly-...
```

5. Hacé clic en **"Test de conexión"** para verificar

6. Guardá la configuración

### 4. Empezar a usar

Volvé al chat y probá con preguntas como:
- "Noticias de Infobae hoy"
- "Titulares de La Nación"
- "Últimas noticias de Clarín"

## Desarrollo

### Servidor de desarrollo

```bash
npm start
```

La app estará disponible en http://localhost:4200

### Build de producción

```bash
npm run build
```

Los archivos compilados estarán en `dist/`

### Estructura del proyecto

```
src/
├── app/
│   ├── core/
│   │   ├── models/           # Interfaces y tipos
│   │   └── services/        # AgentService, ConfigService, etc.
│   ├── features/
│   │   ├── chat/            # Componentes del chat
│   │   └── settings/        # Pantalla de configuración
│   └── app.ts               # Componente raíz
├── environments/             # ⚠️ NO commitear
│   └── environment.ts       # Configuración local
└── styles.scss              # Tailwind + estilos globales
```

## Seguridad

- Las API keys se almacenan **únicamente** en localStorage del navegador
- La app **nunca** envía tus keys a servidores externos propios
- Los archivos de environment están ignorados por git

## Tech Stack

- **Framework**: Angular 21
- **Estado**: Signals
- **Estilos**: Tailwind CSS 3
- **AI**: OpenAI SDK (compatible con proveedores OpenAI-like)
- **Búsqueda**: Tavily API
- **Persistencia**: IndexedDB (idb)
- **Markdown**: ngx-markdown
- **PWA**: Angular Service Worker

## Licencia

MIT
