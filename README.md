# Interactive LLM Demos

An interactive, scripted Next.js visualization of autoregressive text generation.

## Run locally

```bash
npm install
npm run dev
```

No API keys or network services are required. The repeatable demo content lives in `lib/demo.mjs`.

Set `NEXT_PUBLIC_SITE_URL` to the production origin before deploying so canonical links, the sitemap, and social metadata use the public URL.

## Deploy to Cloudflare Workers

Set the Workers Builds deploy command to `npm run deploy`. The OpenNext adapter, Wrangler configuration, and Workers runtime settings are committed in this repository, so Cloudflare should not run the interactive migration command.

```bash
npm run preview
npm run deploy
```

## Demos

- `/demos` — complete catalog
- `/` — complete demo catalog
- `/token-loop` — token generation loop
- `/temperature` — sampling temperature
- `/embeddings` — semantic distance
- `/attention` — token attention map
- `/demos/tokenizer` — token IDs and bytes
- `/demos/sampling` — top-k and top-p filtering
- `/demos/kv-cache` — cached attention work
- `/demos/transformer` — transformer block operations
- `/demos/rag` — retrieval-augmented generation
- `/demos/moe` — mixture-of-experts routing
- `/demos/quantization` — model precision tradeoffs
- `/demos/fine-tuning` — training loss and behavior shift
