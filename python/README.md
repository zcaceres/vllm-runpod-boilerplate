# vllm-runpod-boilerplate

Boilerplate for querying a [vLLM](https://github.com/vllm-project/vllm) model hosted on [RunPod](https://www.runpod.io/) via the OpenAI-compatible API.

## Setup

```bash
pip install -r requirements.txt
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
python run.py "What is the capital of France?"
```

### With a system prompt

```bash
python run.py "Explain quicksort" --system "You are a computer science tutor."
```

### Text completion mode

```bash
python run.py "Once upon a time" --mode complete
```

### List available models

```bash
python run.py --list-models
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

## Using as a library

```python
from vllm_client import VLLMClient

client = VLLMClient(
    api_key="your_key",
    endpoint_id="your_endpoint",
    model_name="gpt-oss",
)

# Chat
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
