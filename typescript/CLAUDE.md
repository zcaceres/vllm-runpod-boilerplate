# CLAUDE.md

## Project

Dual-language boilerplate (Python + TypeScript) for querying vLLM on RunPod via the OpenAI-compatible API.

## Runtime

- **TypeScript runtime is Bun**, not Node. Use `bun run`, `bun install`, `bun build`, `bun test`.
- Bun natively loads `.env` files — no dotenv needed.
- Type-check with `bun build --target bun` (no separate tsc install).

## Style

- **Pragmatic functional programming.** Prefer pure functions, immutable data, and composition over classes where practical. Classes are fine when they encapsulate a stateful resource (like an API client), but default to functions and plain objects.
- Avoid mutation. Use `const`, spread/destructuring, and `map`/`filter`/`reduce` over imperative loops when it reads clearly.
- No premature abstraction — inline is better than a one-use helper.

## Conventions

- TypeScript: strict mode, ESNext target, bundler module resolution.
- Use `async`/`await` and async generators for streaming.
- Use `parseArgs` from `node:util` for CLI arg parsing (Bun supports it natively).
- Keep dependencies minimal. Don't add packages for things the runtime already provides.

## File Deletion

- **Use `trash` instead of `rm -rf`** for deleting files and directories. This sends items to the system trash instead of permanently deleting them, allowing recovery if needed.

## Commands

```bash
# TypeScript
cd typescript && bun install        # install deps
bun run run.ts "prompt"             # run CLI
bun build ./run.ts --target bun     # check compilation

# Python
cd python && pip install -r requirements.txt
python run.py "prompt"
```
