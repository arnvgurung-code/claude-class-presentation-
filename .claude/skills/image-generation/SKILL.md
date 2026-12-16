---
name: image-generation
description: Plan and prompt text-to-image models (Imagen, Gemini Image, GPT Image, Flux, Stable Diffusion) for poster imagery, and combine the results with real typography. Use when a design needs photographic or painted imagery that cannot be drawn in code. Needs an image-model API key set up for the session.
---

# Image generation

## Requirements
- An image-model API and its key, for example Google Gemini or Imagen (generativelanguage.googleapis.com) or OpenAI Images (api.openai.com).
- In a cloud session, ask for the key through the secure credential form, never in chat.
- No key: draw the art in code (canvas or SVG), and say that is what you did.

## When to use it
- For photographic or painterly imagery, textures or props that code can't render convincingly.
- Never for text, logos, dates or brand marks: models misspell and distort them. Generate the image without text, then set the type in code on top.

## Prompt structure
Subject. Composition and camera (flat lay, top-down, 50 mm, centred). Lighting (soft window light from the left). Materials and texture. Palette (name the colours). Mood. Aspect ratio. Exclusions ("no text, no logos, no people").
- Ask for empty space where the type will go.
- Generate several variations and choose by composition and clarity, not by detail.

## Combining
- Grade the image to the brand palette, and keep its light direction consistent with any drawn elements.
- Record provenance in the file metadata (e.g. "AI-generated image, model X") and in the project notes.
- No real people's likenesses, no imitation of living artists, no other brands' marks.
