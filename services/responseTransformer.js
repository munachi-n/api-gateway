class ResponseTransformer {
  constructor() {
    this.transformers = new Map();
  }

  register(provider, transformer) {
    this.transformers.set(provider, transformer);
  }

  transform(provider, response) {
    const transformer = this.transformers.get(provider);
    if (!transformer) return this.wrapResponse(provider, response);
    return transformer(response);
  }

  wrapResponse(provider, response) {
    return {
      provider,
      status: response.status,
      data: response.data,
      usage: this.extractUsage(provider, response.data),
      duration: response.duration,
      cached: false,
    };
  }

  extractUsage(provider, data) {
    if (!data?.usage) return null;

    return {
      promptTokens: data.usage.prompt_tokens || data.usage.input_tokens || 0,
      completionTokens: data.usage.completion_tokens || data.usage.output_tokens || 0,
      totalTokens: data.usage.total_tokens || (
        (data.usage.prompt_tokens || data.usage.input_tokens || 0) +
        (data.usage.completion_tokens || data.usage.output_tokens || 0)
      ),
    };
  }

  addDefaultTransformers() {
    this.register('openai', (response) => ({
      provider: 'openai',
      status: response.status,
      model: response.data?.model,
      data: response.data,
      usage: this.extractUsage('openai', response.data),
      duration: response.duration,
      cached: false,
    }));

    this.register('anthropic', (response) => ({
      provider: 'anthropic',
      status: response.status,
      model: response.data?.model,
      data: response.data,
      usage: this.extractUsage('anthropic', response.data),
      duration: response.duration,
      cached: false,
    }));
  }
}

module.exports = ResponseTransformer;
