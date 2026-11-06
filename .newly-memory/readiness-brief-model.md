---
name: readiness-brief-model
description: Readiness brief uses NVIDIA API with meta/llama-3.2-90b-vision-instruct via NVIDIA_API_KEY secret
metadata:
  node_type: memory
  type: project
  originSessionId: 83c0d0d0-563b-4f09-aebe-f72582d0b1b0
  modified: 2026-11-06T21:11:27.029Z
---

The Priorities "Generate readiness brief" calls NVIDIA (integrate.api.nvidia.com, OpenAI-compatible) from the backend route POST /readiness-brief with model meta/llama-3.2-90b-vision-instruct, reading the api-service secret NVIDIA_API_KEY.

**Why:** The user chose this provider and model ("METALLAMA_32_90B_VISION_INSTRUCT") and specified the secret name and system prompt verbatim.
**How to apply:** Don't swap to Newly AI or another model; keep the system prompt as given. A secret named METALLAMA_32_90B_VISION_INSTRUCT also exists in dev; the code reads NVIDIA_API_KEY only.
