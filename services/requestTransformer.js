class RequestTransformer {
  constructor() {
    this.transformers = new Map();
  }

  register(provider, transformer) {
    this.transformers.set(provider, transformer);
  }

  transform(provider, request) {
    const transformer = this.transformers.get(provider);
    if (!transformer) return request;

    return {
      ...request,
      body: transformer.transformBody ? transformer.transformBody(request.body) : request.body,
      headers: transformer.transformHeaders ? transformer.transformHeaders(request.headers) : request.headers,
      path: transformer.transformPath ? transformer.transformPath(request.path) : request.path,
    };
  }

  addDefaultTransformers() {
    this.register('openai', {
      transformBody: (body) => {
        if (body && !body.model) body.model = 'gpt-3.5-turbo';
        return body;
      },
      transformHeaders: (headers) => ({ ...headers, 'Content-Type': 'application/json' }),
    });

    this.register('anthropic', {
      transformBody: (body) => {
        if (body && !body.max_tokens) body.max_tokens = 1024;
        return body;
      },
      transformHeaders: (headers) => ({
        ...headers,
        'Content-Type': 'application/json',
        'anthropic-version': '2023-06-01',
      }),
    });
  }
}

module.exports = RequestTransformer;
