import os
from openai import OpenAI


class VLLMClient:
    """Client for vLLM hosted on RunPod via the OpenAI-compatible API."""

    def __init__(self, api_key=None, endpoint_id=None, model_name=None):
        self.api_key = api_key or os.environ.get("RUNPOD_API_KEY")
        self.endpoint_id = endpoint_id or os.environ.get("RUNPOD_ENDPOINT_ID")
        self.model_name = model_name or os.environ.get("MODEL_NAME")

        missing = []
        if not self.api_key:
            missing.append("RUNPOD_API_KEY")
        if not self.endpoint_id:
            missing.append("RUNPOD_ENDPOINT_ID")
        if not self.model_name:
            missing.append("MODEL_NAME")
        if missing:
            raise ValueError(
                f"Missing required config: {', '.join(missing)}. "
                "Set them as environment variables or pass to constructor."
            )

        self.base_url = (
            f"https://api.runpod.ai/v2/{self.endpoint_id}/openai/v1"
        )
        self.client = OpenAI(api_key=self.api_key, base_url=self.base_url, timeout=120.0)

    def chat(self, messages, temperature=0.7, max_tokens=512, stream=True):
        """Send a chat completion request.

        Returns a generator of text chunks if stream=True (default),
        or a complete string if stream=False.
        """
        response = self.client.chat.completions.create(
            model=self.model_name,
            messages=messages,
            temperature=temperature,
            max_tokens=max_tokens,
            stream=stream,
        )
        if not stream:
            return response.choices[0].message.content

        def _stream():
            for chunk in response:
                if not chunk.choices:
                    continue
                delta = chunk.choices[0].delta
                if delta.content:
                    yield delta.content

        return _stream()

    def complete(self, prompt, temperature=0.7, max_tokens=512, stream=True):
        """Send a text completion request.

        Returns a generator of text chunks if stream=True (default),
        or a complete string if stream=False.
        """
        response = self.client.completions.create(
            model=self.model_name,
            prompt=prompt,
            temperature=temperature,
            max_tokens=max_tokens,
            stream=stream,
        )
        if not stream:
            return response.choices[0].text

        def _stream():
            for chunk in response:
                if not chunk.choices:
                    continue
                if chunk.choices[0].text:
                    yield chunk.choices[0].text

        return _stream()

    def list_models(self):
        """List available models on the endpoint."""
        response = self.client.models.list()
        return [model.id for model in response.data]
