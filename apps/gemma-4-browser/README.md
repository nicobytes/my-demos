# gemma-4-browser

Angular, Gemma 4 E2B y [LiteRT-LM](https://www.npmjs.com/package/@litert-lm/core) en el navegador. El modelo corre en WebGPU. No hay servidor y el código no trae ninguna clave.

## Qué hace

- Descarga `hf://litert-community/gemma-4-E2B-it-litert-lm` y lo guarda en la Cache API.
- La segunda vez lo lee de esa caché, así que puede responder con el Wi-Fi apagado.
- Escribe la respuesta token a token en un signal.
- Muestra tokens/s con `getBenchmarkInfo()` (`benchmarkEnabled: true`).
- Crea un solo `Engine` y llama `delete()` al salir de la página.

## Cómo correrlo

Hace falta un navegador con WebGPU, como Chrome o Edge actuales.

```bash
npx nx serve gemma-4-browser
```

El dev server escucha en el puerto 4320 y manda estas cabeceras:

- `Cross-Origin-Opener-Policy: same-origin`
- `Cross-Origin-Embedder-Policy: require-corp`

Gemma es un modelo con licencia. Acepta la licencia en Hugging Face y pega un token de lectura en la página. El token queda en `sessionStorage` de esa pestaña. No lo pongas en el repo.

La primera descarga pesa cerca de 2 GB. El runtime WASM se sirve desde este mismo origen, en `/litert-lm/`, copiado de `@litert-lm/core` al construir. Si publicas el build en otro host, ese host tiene que mandar las mismas dos cabeceras.
