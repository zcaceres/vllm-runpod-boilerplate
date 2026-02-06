# CLAUDE.md

## Project

Python boilerplate for querying vLLM on RunPod via the OpenAI-compatible API.

## Runtime

- Python 3.10+.
- Uses `python-dotenv` to load `.env` files.
- Dependencies in `requirements.txt` — install with `pip install -r requirements.txt`.

## Style

- **Pragmatic functional programming.** Prefer pure functions, plain dicts, and generators over classes where practical. Classes are fine when they encapsulate a stateful resource (like an API client), but default to functions otherwise.
- Avoid mutation. Prefer tuple unpacking, comprehensions, and generator expressions over imperative loops when it reads clearly.
- No premature abstraction — inline is better than a one-use helper.

## Conventions

- Use type hints for function signatures.
- Use generators for streaming responses.
- Use `argparse` for CLI arg parsing.
- Keep dependencies minimal.

## File Deletion

- **Use `trash` instead of `rm -rf`** for deleting files and directories.

## Commands

```bash
pip install -r requirements.txt   # install deps
cp .env.example .env              # configure credentials
python run.py "prompt"            # run CLI
python run.py --list-models       # list available models
```
