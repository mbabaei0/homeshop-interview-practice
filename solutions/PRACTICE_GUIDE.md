# How to practise with this repo

The real interview: **90 minutes**. A repo you've never seen is shared at the start. It's React + TypeScript on the front end and Node + TypeScript on the back end. You'll get Git, Node 22.13+ and npm, and your own editor. This practice repo also needs Docker, for the database.

| Time   | Phase                      | What they're looking for                                     |
| ------ | -------------------------- | ------------------------------------------------------------ |
| 20 min | Setup + walkthrough        | Can you get it running and find your way around new code?    |
| 55 min | Small feature + bug reports | How you investigate, make changes, and **verify** them       |
| 15 min | Discussion                 | Explaining your changes, trade-offs, what you'd do next      |

You don't have to finish everything. They want to see your process.

---

## Run a mock interview

1. Copy the repo somewhere fresh so you can repeat the exercise later:
   ```bash
   git init && git add -A && git commit -m "baseline"
   ```
   To start over later: `git stash -u` or `git reset --hard baseline-commit`.
2. Set a 90-minute timer, and ideally ask a friend to play the interviewer.
3. **First 20 min.** Follow the "Setup & walkthrough" checklist below. Don't open `TASKS.md` yet.
4. **Next 55 min.** Open [TASKS.md](../TASKS.md). Do one feature, then work through bugs.
5. **Last 15 min.** Explain your changes out loud, as if presenting them.
6. Afterwards, compare your work with [INTERVIEWER_NOTES.md](INTERVIEWER_NOTES.md).

---

## Phase 1: Setup & walkthrough (20 min)

Say what you're doing out loud. Interviewers like hearing *"I'm checking the README first…"*

- [ ] `node -v` (22.13 or later?) and `docker compose version`
- [ ] Start the infrastructure: `docker compose up -d`, then `docker compose ps` until it says healthy (SETUP-2)
- [ ] `cp server/.env.example server/.env`, `npm install`, `npm run dev`
- [ ] `curl localhost:3001/api/health` should report `"database":"up"`
- [ ] Read the README and `package.json` scripts first: they tell you how the project is meant to be used
- [ ] Open the app and click around: search, filter, paginate, add to cart
- [ ] If the app doesn't load data, that's expected: it's **SETUP-1** in [TASKS.md](../TASKS.md). Treat fixing it as part of setup
- [ ] Open DevTools → **Network** tab. Watch the requests the app makes
- [ ] Trace one request end to end:
      `Filters.tsx` → `App.tsx` state → `useProducts` → `api.ts` → `routes/products.ts` → `productService.ts`
- [ ] Run `npm test`. Know where the tests live and how to run a single one
- [ ] Ask questions: *"Is the data in memory?", "Is there one cart or one per user?", "Can I change the API shape?"*

**Good things to say:** "Before I change anything, I want to make sure I can run it and the tests pass, so I know the baseline."

---

## Phase 2: Debugging approach (use it for every bug)

1. **Reproduce** the bug in the UI exactly as reported. Say: "I can reproduce it."
2. **Find the layer.** Open the Network tab. Is the API response wrong (backend) or is the response right and the UI wrong (frontend)?
   - You can also hit the API directly: `curl "localhost:3001/api/products?search=SOLVIK"`
3. **Narrow it down.** Read the code on that path. Use `console.log` or a breakpoint, whichever is quicker.
4. **Write a failing test** if it's cheap (the existing tests are a template). This proves the bug and guards the fix.
5. **Fix** with the smallest sensible change.
6. **Verify.** Run the test, then re-check in the UI. Also check you haven't broken neighbouring behaviour.
7. **Mention** related issues you noticed but didn't fix ("this also swallows errors silently…").

Interviewers notice when people jump straight to editing code without reproducing the bug first, or say "fixed" without checking.

---

## Phase 3: Wrap-up (15 min)

Have answers ready for:
- *Walk me through your change.* Explain what, why, and how you verified it.
- *What would you do with more time?* More tests, error handling in the UI, shared types between client and server, input validation (e.g. zod), accessibility, a real database, per-user carts.
- *What did you find confusing?* Honest answers are fine. It shows you notice code quality.
- *How would you test this properly?* Unit tests (utils), API tests (supertest), component tests (Testing Library), plus maybe an E2E test (Playwright).

---

## Concepts worth refreshing for a junior full-stack role

**React + TS:** `useState`, `useEffect` (dependency arrays, cleanup functions, race conditions), custom hooks, lifting state up, controlled inputs, props typing, list `key`s, derived state vs stored state, debouncing.

**Node + TS:** Express routing, `req.params` vs `req.query` vs `req.body` (and that params and query values are **strings**), status codes (200/201/400/404/409/500), error-handling middleware, separating routes from services.

**General:** off-by-one errors, 0-based vs 1-based indexing, `Array.prototype.slice/filter/reduce/sort` (and that `sort` mutates!), case-insensitive comparison, async/await and error handling, reading a stack trace, Git basics (`status`, `diff`, `add -p`, `commit`).

**Testing:** Vitest `describe/it/expect`, supertest for HTTP, Testing Library queries (`getByRole`), `vi.fn()` mocks.
