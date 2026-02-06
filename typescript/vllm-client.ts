import OpenAI from "openai";

interface ChatOpts {
  temperature?: number;
  maxTokens?: number;
}

interface CompleteOpts {
  temperature?: number;
  maxTokens?: number;
}

export class VLLMClient {
  private apiKey: string;
  private endpointId: string;
  readonly modelName: string;
  private client: OpenAI;

  constructor(opts?: {
    apiKey?: string;
    endpointId?: string;
    modelName?: string;
  }) {
    this.apiKey = opts?.apiKey || process.env.RUNPOD_API_KEY || "";
    this.endpointId = opts?.endpointId || process.env.RUNPOD_ENDPOINT_ID || "";
    this.modelName = opts?.modelName || process.env.MODEL_NAME || "";

    const missing: string[] = [];
    if (!this.apiKey) missing.push("RUNPOD_API_KEY");
    if (!this.endpointId) missing.push("RUNPOD_ENDPOINT_ID");
    if (!this.modelName) missing.push("MODEL_NAME");
    if (missing.length) {
      throw new Error(
        `Missing required config: ${missing.join(", ")}. Set them as environment variables or pass to constructor.`
      );
    }

    const baseURL = `https://api.runpod.ai/v2/${this.endpointId}/openai/v1`;
    this.client = new OpenAI({
      apiKey: this.apiKey,
      baseURL,
      timeout: 120_000,
    });
  }

  async chat(
    messages: OpenAI.ChatCompletionMessageParam[],
    opts: ChatOpts & { stream: false }
  ): Promise<string>;
  async chat(
    messages: OpenAI.ChatCompletionMessageParam[],
    opts?: ChatOpts & { stream?: true }
  ): Promise<AsyncGenerator<string>>;
  async chat(
    messages: OpenAI.ChatCompletionMessageParam[],
    opts?: ChatOpts & { stream?: boolean }
  ): Promise<string | AsyncGenerator<string>> {
    const temperature = opts?.temperature ?? 0.7;
    const maxTokens = opts?.maxTokens ?? 512;
    const stream = opts?.stream ?? true;

    if (!stream) {
      const response = await this.client.chat.completions.create({
        model: this.modelName,
        messages,
        temperature,
        max_tokens: maxTokens,
        stream: false,
      });
      return response.choices[0]?.message.content ?? "";
    }

    const response = await this.client.chat.completions.create({
      model: this.modelName,
      messages,
      temperature,
      max_tokens: maxTokens,
      stream: true,
    });

    async function* streamChunks() {
      for await (const chunk of response) {
        if (!chunk.choices.length) continue;
        const delta = chunk.choices[0].delta;
        if (delta.content) yield delta.content;
      }
    }

    return streamChunks();
  }

  async complete(
    prompt: string,
    opts: CompleteOpts & { stream: false }
  ): Promise<string>;
  async complete(
    prompt: string,
    opts?: CompleteOpts & { stream?: true }
  ): Promise<AsyncGenerator<string>>;
  async complete(
    prompt: string,
    opts?: CompleteOpts & { stream?: boolean }
  ): Promise<string | AsyncGenerator<string>> {
    const temperature = opts?.temperature ?? 0.7;
    const maxTokens = opts?.maxTokens ?? 512;
    const stream = opts?.stream ?? true;

    if (!stream) {
      const response = await this.client.completions.create({
        model: this.modelName,
        prompt,
        temperature,
        max_tokens: maxTokens,
        stream: false,
      });
      return response.choices[0]?.text ?? "";
    }

    const response = await this.client.completions.create({
      model: this.modelName,
      prompt,
      temperature,
      max_tokens: maxTokens,
      stream: true,
    });

    async function* streamChunks() {
      for await (const chunk of response) {
        if (!chunk.choices.length) continue;
        if (chunk.choices[0].text) yield chunk.choices[0].text;
      }
    }

    return streamChunks();
  }

  async listModels(): Promise<string[]> {
    const response = await this.client.models.list();
    return response.data.map((model) => model.id);
  }
}
