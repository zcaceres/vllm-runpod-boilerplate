# vllm-runpod-boilerplate

Boilerplate for querying a [vLLM](https://github.com/vllm-project/vllm) model hosted on [RunPod](https://www.runpod.io/) via the OpenAI-compatible API.

## Setup

```bash
bun install
cp .env.example .env
```

Edit `.env` with your RunPod credentials:

```
RUNPOD_API_KEY=your_runpod_api_key_here
RUNPOD_ENDPOINT_ID=your_endpoint_id_here
MODEL_NAME=gpt-oss
```

## Usage

### Chat (default)

```bash
bun run run.ts "What is the capital of France?"
```

### With a system prompt

```bash
bun run run.ts "Explain quicksort" --system "You are a computer science tutor."
```

### Text completion mode

```bash
bun run run.ts "Once upon a time" --mode complete
```

### List available models

```bash
bun run run.ts --list-models
```

### Options

| Flag | Short | Description | Default |
|------|-------|-------------|---------|
| `--system` | `-s` | System prompt for chat mode | None |
| `--mode` | `-m` | `chat` or `complete` | `chat` |
| `--temperature` | `-t` | Sampling temperature | `0.7` |
| `--max-tokens` | | Max tokens to generate | `512` |
| `--no-stream` | | Disable streaming output | Off |
| `--list-models` | | List models and exit | |
| `--help` | `-h` | Show help message | |

## Using as a library

```typescript
import { VLLMClient } from "./vllm-client";

const client = new VLLMClient({
  apiKey: "your_key",
  endpointId: "your_endpoint",
  modelName: "gpt-oss",
});

// Chat
const response = await client.chat(
  [{ role: "user", content: "Hello!" }],
  { stream: false },
);
console.log(response);

// Streaming chat (no cast needed — overloads infer the type)
const stream = await client.chat([{ role: "user", content: "Hello!" }]);
for await (const chunk of stream) {
  process.stdout.write(chunk);
}

// Text completion
const text = await client.complete("Once upon a time", { stream: false });
console.log(text);
```
