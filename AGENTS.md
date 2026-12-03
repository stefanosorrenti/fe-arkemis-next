<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Continuità del progetto — 3 dicembre 2026

Prima di intervenire leggere `../frontend.md` e `../docs/03-design-layout.md`: descrivono stato corrente, perimetro e decisioni del proprietario. I blocchi Next.js sopra restano validi e non vanno rimossi.

- Flussi principali BASIC implementati: login, Ragazzi, Appuntamenti/dettaglio/presenze/annullamento, Attività con creazione dal dettaglio e lista/dettaglio/eliminazione. Il proprietario ha confermato il funzionamento nel browser; non riproporre questi passi come mancanti.
- Proporre piccoli passi prima del codice e mantenere la soluzione più semplice. Riutilizzare componenti standard; niente nuove astrazioni o dipendenze senza esigenza concreta.
- JavaScript, shadcn Base UI con `render`, Axios nei componenti con `.then/.catch/.finally`, FormData al submit, updater di stato chiamati `currentData`.
- Non ripristinare AuthProvider/useAuth/RequireAuth/interceptor, getRomeDate, il flag active e encodeURIComponent nel dettaglio o il doppio some sui presenti: sono stati eliminati su richiesta. Nessun AbortController.
- Input data nel fuso del computer con `new Date(...).toISOString()`; display Europe/Rome. `loading.jsx` separato per il parametro dinamico; lo stato loading gestisce la GET.
- Layout radice minimale, sessione/sidebar nel gruppo `(pages)`, login separato. Nessun logout o profilo, home segnaposto, desktop soltanto.
- Backend in sola lettura per i contratti; non reinizializzare database o leggere segreti. Solo `.env`, niente `.env.local`/`.env.example`.
- Eseguire build in WSL usando Node/npm Linux tramite nvm. I controlli con API simulate non equivalgono a prove browser o HTTP reali.
- Ogni operazione Git di scrittura è riservata al proprietario; solo consultazione in lettura. Nessun nuovo intervento applicativo già approvato.
