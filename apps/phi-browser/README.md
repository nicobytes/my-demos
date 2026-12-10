# phi-browser

Angular, Phi-4-mini and [Transformers.js](https://huggingface.co/docs/transformers.js) in the browser. The model is the ONNX GQA build and it runs on WebGPU. There is no server and the page does not ask for a token. Phi-4-mini is MIT.

## What it does

- Downloads `onnx-community/Phi-4-mini-instruct-ONNX-GQA` at `q4f16` and keeps it in the browser cache.
- The weights are about 2.9 GB, split into two shards so each stays under the 2 GB ArrayBuffer limit.
- The second visit reads that cache, so it can answer with Wi-Fi off.
- Streams the reply into a signal. Tokens per second is the decoded token count divided by the generation time.
- Passes the chat as messages. Transformers.js applies the Phi template. The page does not build `<|user|>` strings.
- Creates one pipeline and calls `dispose()` when the page goes away.

## How to run it

You need a browser with WebGPU, such as current Edge or Chrome.

```bash
npx nx serve phi-browser
```

The dev server listens on port 4321 and sends these headers:

- `Cross-Origin-Opener-Policy: same-origin`
- `Cross-Origin-Embedder-Policy: require-corp`

ONNX Runtime's threaded WASM needs both. The WASM files are copied from `onnxruntime-web` to `/ort/` at build time. If you host the build somewhere else, that host has to send the same two headers.

The first download is about 2.9 GB. Cache it before a live demo.
