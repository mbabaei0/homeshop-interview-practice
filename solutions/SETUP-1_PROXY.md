# SETUP-1: Proxying front-end API calls to the back end

> Spoiler for [TASKS.md → SETUP-1](../TASKS.md). Try it first.

## The fix (3 lines)

`client/vite.config.ts`:

```ts
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": "http://localhost:3001",
    },
  },
  // ...
});
```

Restart `npm run dev` (Vite usually restarts on its own when the config changes) and reload the page.

---

## Why it was broken

In development there are **two separate servers**:

```
Browser ──► http://localhost:5173  Vite: serves React, JS, CSS, index.html
            http://localhost:3001  Express: serves JSON under /api/*
```

`client/src/api.ts` uses a **relative** URL:

```ts
fetch(`/api${path}`)   // e.g. "/api/products?page=1"
```

A relative URL resolves against the page's own origin. The page was loaded from `http://localhost:5173`, so the browser requests **`http://localhost:5173/api/products`**. That goes to Vite, not to Express.

Vite doesn't know any `/api` route. Like most single-page-app dev servers, it falls back to serving `index.html` for unknown paths, so client-side routing works on refresh. So the browser gets:

```
200 OK
Content-Type: text/html
<!doctype html> ...
```

Then `res.json()` tries to parse HTML as JSON, hits `<` as the first character, and throws:

```
SyntaxError: Unexpected token '<', "<!doctype "... is not valid JSON
```

> Whenever you see **"Unexpected token '<'"** from `res.json()`, the request reached a server that answered with HTML: the wrong server, a 404 page, or a login page. Check the request URL and response in the Network tab.

### How to diagnose it during the interview (say this out loud)

1. **Reproduce.** The page shows the error.
2. **Network tab.** Click the `products?page=1…` request. Note:
   - Request URL: `http://localhost:5173/api/products...` (port **5173**, the front end!)
   - Status `200`, but the response type is `text/html` and the preview is the app's HTML.
3. **Compare with the back end directly:** `curl http://localhost:3001/api/products` returns JSON. So the API works, and the request just isn't reaching it.
4. **Conclusion.** The front end is sending API calls to itself. Something has to route `/api/*` from 5173 to 3001. Look at `vite.config.ts`.

---

## How the proxy fixes it

With `server.proxy`, the Vite dev server forwards matching requests to another server and passes the response straight back:

```
Browser                 Vite dev server (5173)            Express (3001)
   │  GET /api/products        │                                │
   │ ────────────────────────► │  path starts with /api?        │
   │                           │  yes → GET /api/products       │
   │                           │ ─────────────────────────────► │
   │                           │ ◄───────────── 200 JSON ────── │
   │ ◄────── 200 JSON ──────── │                                │
```

The browser thinks it is only talking to `localhost:5173`. The forwarding happens **server to server** inside Node, where browser security rules don't apply.

Requests that don't start with `/api` (`/`, `/src/App.tsx`, …) are still served by Vite as normal.

### The longer form (same thing, more options)

```ts
proxy: {
  "/api": {
    target: "http://localhost:3001",
    changeOrigin: true,   // sets the Host header to the target. Needed for virtual-hosted
                          // or remote targets; harmless locally
    // rewrite: (path) => path.replace(/^\/api/, ""),
    //   ↑ only if the backend does NOT have /api in its routes.
    //     Ours does (app.use("/api/products", ...)), so no rewrite here.
  },
},
```

---

## Why a proxy and not just `fetch("http://localhost:3001/api/...")`?

This is the most likely follow-up question.

### 1. It doesn't work on its own: CORS

`http://localhost:5173` and `http://localhost:3001` are **different origins**, because the port is part of the origin. Browsers block JavaScript from reading cross-origin responses unless the server allows it with CORS headers (`Access-Control-Allow-Origin`). Our Express app sends none, so you'd get:

```
Access to fetch at 'http://localhost:3001/api/products' from origin
'http://localhost:5173' has been blocked by CORS policy ...
TypeError: Failed to fetch
```

Note: `curl` works because CORS is a **browser** rule. That's exactly why "it works in curl but not in the app" is a classic confusion.

### 2. You could add CORS to the server instead…

```ts
import cors from "cors";
app.use(cors({ origin: "http://localhost:5173" }));
```

…and set `fetch(import.meta.env.VITE_API_URL + path)`. That works, and it is the right approach when the front end and API really are deployed on different domains. But for local development the proxy is usually better:

| Proxy (dev)                                                    | Hard-coded URL + CORS                                        |
| -------------------------------------------------------------- | ------------------------------------------------------------ |
| Client code keeps relative `/api` URLs: same code in dev and prod | Needs an env var per environment, easy to ship `localhost` by accident |
| No backend change, no extra dependency                         | Backend must allow-list origins; mistakes (`origin: "*"`) are a security smell |
| Same-origin, so cookies/sessions just work                     | Cookies need `credentials: "include"`, `SameSite=None; Secure`, `Access-Control-Allow-Credentials` |
| No preflight `OPTIONS` requests                                | `POST` with JSON or `PATCH`/`DELETE` trigger preflights (an extra round-trip) |
| Mirrors production, where usually one domain serves both       | Dev setup differs from prod                                  |

### 3. What about production?

The Vite proxy **only exists while `vite` dev is running**. `vite build` outputs static files with no proxy. In production you get the same "one origin" setup another way, for example:

- a reverse proxy (nginx, a cloud load balancer or CDN) routes `/api/*` to the Node service and everything else to the static files, **or**
- Express itself serves the built client: `app.use(express.static("client/dist"))`, **or**
- the front end and API are on different domains, and then you **do** configure CORS on the API.

Mentioning this unprompted shows you understand that the proxy is a dev convenience, not part of the app.

---

## Checking the fix

- Reload http://localhost:5173: products, category counts and cart load.
- Network tab: request URL is still `localhost:5173/api/products…`, but the response is now `application/json`.
- Add to cart works (POST/PATCH go through the proxy too).
- `npm test` still passes. The tests don't use the network, so they were never affected. Worth saying: *"the tests didn't catch this because it's dev-server configuration, not app code."*

## Common wrong turns (and what to say about them)

| Attempt                                         | Result                                                           |
| ----------------------------------------------- | ---------------------------------------------------------------- |
| Change `api.ts` to `http://localhost:3001/api`  | CORS error. Even with CORS added, the URL is hard-coded for prod |
| Proxy key `"/api/"` vs `"/api"`                 | Both work here. `"/api"` also matches `/apiX`, which is fine for us |
| Add `rewrite` that strips `/api`                | 404 from Express, because our routes include `/api`              |
| Edit the proxy but not restart, then think it failed | Vite usually auto-restarts on config change; check the terminal |
| Run only `npm run dev -w client`                | Proxy error `ECONNREFUSED`: nothing is listening on 3001          |
