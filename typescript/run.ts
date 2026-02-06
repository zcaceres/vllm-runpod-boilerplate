import { parseArgs } from "node:util";
import { VLLMClient } from "./vllm-client";

const USAGE = `Usage: bun run run.ts [options] <prompt>

Query a vLLM model hosted on RunPod.

Options:
  -s, --system <text>     System prompt for chat mode
  -m, --mode <mode>       "chat" (default) or "complete"
  -t, --temperature <n>   Sampling temperature (default: 0.7)
      --max-tokens <n>    Max tokens to generate (default: 512)
      --no-stream         Disable streaming output
      --list-models       List available models and exit
  -h, --help              Show this help message`;

const { values, positionals } = parseArgs({
  args: process.argv.slice(2),
  options: {
    system: { type: "string", short: "s" },
    mode: { type: "string", short: "m", default: "chat" },
    temperature: { type: "string", short: "t", default: "0.7" },
    "max-tokens": { type: "string", default: "512" },
    "no-stream": { type: "boolean", default: false },
    "list-models": { type: "boolean", default: false },
    help: { type: "boolean", short: "h", default: false },
  },
  allowPositionals: true,
});

if (values.help) {
  console.log(USAGE);
  process.exit(0);
}

if (values.mode !== "chat" && values.mode !== "complete") {
  console.error(`error: --mode must be "chat" or "complete", got "${values.mode}"`);
  process.exit(1);
}

const temperature = parseFloat(values.temperature!);
if (isNaN(temperature)) {
  console.error(`error: --temperature must be a number, got "${values.temperature}"`);
  process.exit(1);
}

const maxTokens = parseInt(values["max-tokens"]!, 10);
if (isNaN(maxTokens)) {
  console.error(`error: --max-tokens must be an integer, got "${values["max-tokens"]}"`);
  process.exit(1);
}

let client: VLLMClient;
try {
  client = new VLLMClient();
} catch (err) {
  console.error(`error: ${err instanceof Error ? err.message : err}`);
  process.exit(1);
}

if (values["list-models"]) {
  try {
    const models = await client.listModels();
    console.log("Available models:");
    for (const id of models) {
      console.log(`  - ${id}`);
    }
  } catch (err) {
    console.error(`error: failed to list models: ${err instanceof Error ? err.message : err}`);
    process.exit(1);
  }
  process.exit(0);
}

const prompt = positionals[0];
if (!prompt) {
  console.error("error: prompt is required (unless using --list-models)");
  console.error("Run with --help for usage information.");
  process.exit(1);
}

const stream = !values["no-stream"];

try {
  if (values.mode === "complete") {
    if (stream) {
      const response = await client.complete(prompt, { temperature, maxTokens });
      for await (const chunk of response) {
        process.stdout.write(chunk);
      }
      process.stdout.write("\n");
    } else {
      const response = await client.complete(prompt, { temperature, maxTokens, stream: false });
      console.log(response);
    }
  } else {
    const messages: { role: "system" | "user"; content: string }[] = [];
    if (values.system) {
      messages.push({ role: "system", content: values.system });
    }
    messages.push({ role: "user", content: prompt });

    if (stream) {
      const response = await client.chat(messages, { temperature, maxTokens });
      for await (const chunk of response) {
        process.stdout.write(chunk);
      }
      process.stdout.write("\n");
    } else {
      const response = await client.chat(messages, { temperature, maxTokens, stream: false });
      console.log(response);
    }
  }
} catch (err) {
  console.error(`error: ${err instanceof Error ? err.message : err}`);
  process.exit(1);
}
