# Development instructions

- Preserve the original warm, humorous blackout RPG identity. Primary audience: iPhone players.
- Use TypeScript, Vite, Three.js and DOM UI. Keep production dependencies minimal.
- Keep pure game logic independent of rendering and frame rate. Extend the fixed-step simulation rather than adding gameplay timers to rendering.
- Store story and world content in external structured data. Write natural American English; all characters are adults.
- Never reproduce real facility layouts, access arrangements or switching procedures. Mini-games are fictional abstractions.
- Do not invent contemporary GPU specifications. Store verified manufacturer sources and dates, or clearly mark illustrative fiction.
- Test touch-only play at 390×844, 844×390, 430×932, 932×430 and 1366×768. Inspect the actual screenshots.
- Before delivery run `npm run typecheck`, `npm test`, `npm run build`, and `npm run test:e2e`.
- Keep docs explicit about implemented versus planned behavior. Do not claim device hardware validation from browser emulation.
- No telemetry, external fonts, accounts, ads, or runtime network dependencies.
- Save compatibility matters. Bump versions and add explicit migration tests when the save schema changes. Unknown versions must fail safely.
