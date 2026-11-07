---
name: readiness-brief-model
description: Readiness brief uses NVIDIA API with mistralai/mistral-large-4-1t-a52b via NVIDIA_API_KEY secret
metadata:
  node_type: memory
  type: project
  originSessionId: 83c0d0d0-563b-4f09-aebe-f72582d0b1b0
  modified: 2026-11-07T00:30:55.007Z
---

The Priorities "Generate readiness brief" calls NVIDIA (integrate.api.nvidia.com, OpenAI-compatible) from the backend route POST /readiness-brief with model mistralai/mistral-large-4-1t-a52b, reasoning_effort 'low', max_tokens 4000, reading the api-service secret NVIDIA_API_KEY.

**Why:** The user first picked meta/llama-3.2-90b-vision-instruct, but NVIDIA didn't serve it (timeouts/524). On 2026-11-07 the user chose Mistral Large 4 instead. Many NVIDIA models are 410/404 on this key. Mistral reasons first, so a small max_tokens returns empty content; a brief takes ~85s. reasoning_effort 'none' is rejected (400), and chat_template_kwargs thinking:false is ignored.
**How to apply:** Don't swap the model or move to Newly AI without asking. Keep the system prompt verbatim. Never show reasoning_content to the user.
