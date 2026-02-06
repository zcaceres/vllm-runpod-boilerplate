import argparse
import sys

from dotenv import load_dotenv

from vllm_client import VLLMClient


def main():
    parser = argparse.ArgumentParser(
        description="Query a vLLM model hosted on RunPod"
    )
    parser.add_argument("prompt", nargs="?", help="The prompt to send")
    parser.add_argument(
        "--system", "-s", default=None, help="System prompt for chat mode"
    )
    parser.add_argument(
        "--mode",
        "-m",
        choices=["chat", "complete"],
        default="chat",
        help="Generation mode (default: chat)",
    )
    parser.add_argument(
        "--temperature", "-t", type=float, default=0.7, help="Sampling temperature"
    )
    parser.add_argument(
        "--max-tokens", type=int, default=512, help="Maximum tokens to generate"
    )
    parser.add_argument(
        "--no-stream", action="store_true", help="Disable streaming output"
    )
    parser.add_argument(
        "--list-models", action="store_true", help="List available models and exit"
    )
    args = parser.parse_args()

    load_dotenv()
    client = VLLMClient()

    if args.list_models:
        models = client.list_models()
        print("Available models:")
        for model_id in models:
            print(f"  - {model_id}")
        return

    if not args.prompt:
        parser.error("prompt is required (unless using --list-models)")

    stream = not args.no_stream

    if args.mode == "complete":
        response = client.complete(
            args.prompt,
            temperature=args.temperature,
            max_tokens=args.max_tokens,
            stream=stream,
        )
    else:
        messages = []
        if args.system:
            messages.append({"role": "system", "content": args.system})
        messages.append({"role": "user", "content": args.prompt})
        response = client.chat(
            messages,
            temperature=args.temperature,
            max_tokens=args.max_tokens,
            stream=stream,
        )

    if stream:
        for chunk in response:
            print(chunk, end="", flush=True)
        print()
    else:
        print(response)


if __name__ == "__main__":
    main()
