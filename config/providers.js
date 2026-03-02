module.exports = {
  openai: {
    name: 'OpenAI',
    baseUrl: 'https://api.openai.com',
    defaultTimeout: 30000,
    headerAuth: 'Authorization',
    headerPrefix: 'Bearer ',
    models: ['gpt-4', 'gpt-3.5-turbo', 'text-embedding-ada-002'],
    endpoints: {
      chat: '/v1/chat/completions',
      completions: '/v1/completions',
      embeddings: '/v1/embeddings',
    },
  },
  anthropic: {
    name: 'Anthropic',
    baseUrl: 'https://api.anthropic.com',
    defaultTimeout: 60000,
    headerAuth: 'x-api-key',
    headerPrefix: '',
    models: ['claude-2', 'claude-instant-1'],
    endpoints: {
      messages: '/v1/messages',
      complete: '/v1/complete',
    },
  },
  cohere: {
    name: 'Cohere',
    baseUrl: 'https://api.cohere.ai',
    defaultTimeout: 30000,
    headerAuth: 'Authorization',
    headerPrefix: 'Bearer ',
    models: ['command', 'command-light'],
    endpoints: {
      generate: '/v1/generate',
      embed: '/v1/embed',
    },
  },
  custom: {
    name: 'Custom',
    baseUrl: process.env.CUSTOM_PROVIDER_URL || 'http://localhost:8080',
    defaultTimeout: 30000,
    headerAuth: 'Authorization',
    headerPrefix: 'Bearer ',
    models: [],
    endpoints: {},
  },
};
