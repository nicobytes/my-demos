# my-demos

Monorepo de demos. Antes se llamaba `ecommerce-full-stack`. La tienda sigue en el centro, y alrededor están los demos de Angular y Nest que antes vivían en repos sueltos.

Nx 23 arma el workspace. Angular 22, Tailwind 4 y un solo `package.json` en la raíz. Un solo `package-lock.json`.

```bash
npm install
```

## Apps

<table>
  <tr>
    <td width="340" valign="top">
      <img src="docs/thumbs/store-website.jpg" width="320" alt="About de NgStore, la tienda pública">
      <br>
      <strong>store-website</strong>
      <br>
      Tienda pública NgStore. SSR, zoneless, Tailwind y daisyUI.
      <br>
      <code>npx nx serve store-website</code>
    </td>
    <td width="340" valign="top">
      <img src="docs/thumbs/store-admin.jpg" width="320" alt="Login del panel de administración">
      <br>
      <strong>store-admin</strong>
      <br>
      Panel de la tienda. SPA con Angular Material.
      <br>
      <code>npx nx serve store-admin</code>
    </td>
  </tr>
  <tr>
    <td width="340" valign="top">
      <img src="docs/thumbs/parser-pdf-to-md.jpg" width="320" alt="Pantalla para soltar un PDF y comparar parsers">
      <br>
      <strong>parser-pdf-to-md</strong>
      <br>
      Suelta un PDF y compara dos parsers de Markdown, uno al lado del otro.
      <br>
      <code>npx nx serve parser-pdf-to-md</code>
    </td>
    <td width="340" valign="top">
      <img src="docs/thumbs/todo-app-ngrx.jpg" width="320" alt="Lista My Day con tres tareas">
      <br>
      <strong>todo-app-ngrx</strong>
      <br>
      Lista de tareas al estilo TodoMVC, con NgRx Signal Store.
      <br>
      <code>npx nx serve todo-app-ngrx</code>
    </td>
  </tr>
  <tr>
    <td width="340" valign="top">
      <img src="docs/thumbs/ag-ui-demo.jpg" width="320" alt="Chat de AgUiDemo abierto al lado del título">
      <br>
      <strong>ag-ui-demo</strong>
      <br>
      Chat con Hashbrown. El cajón de la derecha es la conversación.
      <br>
      <code>npx nx serve ag-ui-demo</code>
    </td>
    <td width="340" valign="top">
      <img src="docs/thumbs/ng-chrome-ai.jpg" width="320" alt="Artículo sobre Tarija renderizado en el demo de Chrome AI">
      <br>
      <strong>ng-chrome-ai</strong>
      <br>
      Artículo en Markdown y un chat que usa el modelo de Chrome (<code>window.ai</code>).
      <br>
      <code>npx nx serve ng-chrome-ai</code>
    </td>
  </tr>
  <tr>
    <td width="340" valign="top">
      <img src="docs/thumbs/gemma-4-browser.jpg" width="320" alt="Pantalla para cargar Gemma 4 E2B en el navegador">
      <br>
      <strong>gemma-4-browser</strong>
      <br>
      Gemma 4 E2B en el navegador, con Angular y LiteRT-LM. El modelo corre en WebGPU y la respuesta llega token a token.
      <br>
      <code>npx nx serve gemma-4-browser</code>
    </td>
  </tr>
</table>

## Sin pantalla

| Proyecto | Qué es | Cómo correrlo |
|----------|--------|----------------|
| `api` | API Express de la tienda y del chat. Escucha en el puerto 3333. | `npx nx serve api` |
| `nestjs-adk` | Agentes con Google ADK, cola BullMQ y un adaptador de WhatsApp. Hace falta Redis. | `npx nx serve nestjs-adk` |

`fastapi-adk` no está en este repo. Quedó en [google-adk-examples](https://github.com/nicobytes/google-adk-examples), en `agents/fastapi-adk`.

## Librerías de la tienda

`store-website` y `store-admin` comparten dos libs:

| Lib | Qué guarda |
|-----|------------|
| `data-access` | `ProductService` y `CategoryService` |
| `types` | `Product`, `Category`, `User` |

Los alias están en `tsconfig.base.json`: `@store/data-access`, `@store/types`, `@store/admin/*` (`apps/store-admin`), `@store/website/*` (`apps/store-website`).
