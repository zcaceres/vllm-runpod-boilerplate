# vllm-runpod-boilerplate

Query [vLLM](https://github.com/vllm-project/vllm) models hosted on [RunPod](https://www.runpod.io/) via the OpenAI-compatible API. Available as both a CLI tool and an importable client library.

Implementations in **Python** and **TypeScript** (Bun) with identical interfaces.

## Prerequisites

- A RunPod account with a vLLM serverless endpoint deployed
- Your RunPod API key and endpoint ID
- **Python**: Python 3.8+
- **TypeScript**: [Bun](https://bun.sh/) v1.0+

## Quick start

### Python

```bash
cd python
pip install -r requirements.txt
cp .env.example .env   # then edit with your credentials
python run.py "What is the capital of France?"
```

### TypeScript

```bash
cd typescript
bun install
cp .env.example .env   # then edit with your credentials
bun run run.ts "What is the capital of France?"
```

## Configuration

Create a `.env` file in the language directory you're using (or export the variables in your shell):

```
RUNPOD_API_KEY=your_runpod_api_key_here
RUNPOD_ENDPOINT_ID=your_endpoint_id_here
MODEL_NAME=your_model_name_here
```

All three values can also be passed directly to the client constructor.

## CLI usage

Both CLIs share the same interface. Replace `python run.py` or `bun run run.ts` as needed.

```bash
# Chat (default mode, streaming)
python run.py "Explain quicksort"

# With a system prompt
python run.py "Explain quicksort" --system "You are a computer science tutor."

# Text completion mode
python run.py "Once upon a time" --mode complete

# Disable streaming (wait for full response)
python run.py "Hello" --no-stream

# Adjust generation parameters
python run.py "Write a poem" --temperature 0.9 --max-tokens 1024

# List available models on the endpoint
python run.py --list-models
```

### Options

| Flag | Short | Description | Default |
|------|-------|-------------|---------|
| `--system` | `-s` | System prompt (chat mode only) | None |
| `--mode` | `-m` | `chat` or `complete` | `chat` |
| `--temperature` | `-t` | Sampling temperature | `0.7` |
| `--max-tokens` | | Max tokens to generate | `512` |
| `--no-stream` | | Disable streaming output | Off |
| `--list-models` | | List models and exit | |

## Library usage

### Python

```python
from vllm_client import VLLMClient

client = VLLMClient(
    api_key="your_key",
    endpoint_id="your_endpoint",
    model_name="your_model",
)

# Chat (non-streaming)
response = client.chat(
    [{"role": "user", "content": "Hello!"}],
    stream=False,
)
print(response)

# Streaming chat
for chunk in client.chat([{"role": "user", "content": "Hello!"}]):
    print(chunk, end="", flush=True)

# Text completion
response = client.complete("Once upon a time", stream=False)
print(response)
```

### TypeScript

```typescript
import { VLLMClient } from "./vllm-client";

const client = new VLLMClient({
  apiKey: "your_key",
  endpointId: "your_endpoint",
  modelName: "your_model",
});

// Chat (non-streaming)
const response = await client.chat(
  [{ role: "user", content: "Hello!" }],
  { stream: false },
);
console.log(response);

// Streaming chat
const stream = await client.chat([{ role: "user", content: "Hello!" }]);
for await (const chunk of stream as AsyncGenerator<string>) {
  process.stdout.write(chunk);
}

// Text completion
const text = await client.complete("Once upon a time", { stream: false });
console.log(text);
```

## How it works

Both implementations wrap the [OpenAI SDK](https://github.com/openai/openai-python) (Python) / [openai-node](https://github.com/openai/openai-node) (TypeScript), pointing it at RunPod's OpenAI-compatible endpoint:

```
https://api.runpod.ai/v2/{endpoint_id}/openai/v1
```

This means any vLLM model deployed on RunPod can be queried using the familiar OpenAI chat/completion interface, with streaming support out of the box.

## Project structure

```
├── python/
│   ├── vllm_client.py    # Client library
│   ├── run.py             # CLI entry point
│   ├── requirements.txt
│   └── .env.example
├── typescript/
│   ├── vllm-client.ts     # Client library
│   ├── run.ts             # CLI entry point
│   ├── package.json
│   └── .env.example
└── README.md
```
