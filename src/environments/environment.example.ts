// Environment configuration template
// Copy this file to environment.ts and fill in your API keys

export const environment = {
  production: false,
  appVersion: '1.0.0',
  devConfig: {
    // Groq (Recommended - Free tier)
    llmBaseUrl: 'https://api.groq.com/openai/v1',
    llmApiKey: 'YOUR_GROQ_API_KEY',
    modelName: 'llama-3.3-70b-versatile',
    
    // Or OpenRouter:
    // llmBaseUrl: 'https://openrouter.ai/api/v1',
    // llmApiKey: 'YOUR_OPENROUTER_API_KEY',
    // modelName: 'meta-llama/llama-3.2-3b-instruct',
    
    // Tavily API (Required for web search)
    tavilyApiKey: 'YOUR_TAVILY_API_KEY'
  }
};
