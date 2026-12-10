# ai-edge-browser

Dos demos de chat en el navegador, en la misma app. El prompt no sale de la máquina. No hay servidor y el código no trae ninguna clave.

| Ruta | Modelo | Runtime |
|------|--------|---------|
| `/gemma` | Gemma 4 E2B | [LiteRT-LM](https://www.npmjs.com/package/@litert-lm/core) |
| `/phi` | Phi-4-mini | [Transformers.js](https://huggingface.co/docs/transformers.js) |

Las dos corren en WebGPU.

## Qué hace cada una

Gemma descarga `hf://litert-community/gemma-4-E2B-it-litert-lm` y lo guarda en la Cache API. Es un modelo con licencia: acepta la licencia en Hugging Face y pega un token de lectura en la página. El token queda en `sessionStorage` de esa pestaña.

Phi descarga `onnx-community/Phi-4-mini-instruct-ONNX-GQA` en `q4f16`. Pesa cerca de 2.9 GB, en dos shards. Phi-4-mini es MIT, así que esa página no pide token. Los pesos quedan en la caché del navegador.

La segunda visita lee la caché, así que puede responder con el Wi-Fi apagado.

## Cómo correrlo

Hace falta un navegador con WebGPU, como Chrome o Edge actuales.

```bash
pnpm nx serve ai-edge-browser
```

El dev server escucha en el puerto 4320 y manda estas cabeceras:

- `Cross-Origin-Opener-Policy: same-origin`
- `Cross-Origin-Embedder-Policy: require-corp`

El WASM de LiteRT se sirve en `/litert-lm/` y el de ONNX Runtime en `/ort/`. Si publicas el build en otro host, ese host tiene que mandar las mismas dos cabeceras.

La primera descarga de cada modelo pesa entre 2 y 2.9 GB. Guárdala en caché antes de una demo en vivo.
