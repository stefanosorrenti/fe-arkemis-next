# Frontend BASIC

Aggiornato il 3 dicembre 2026. Applicazione desktop del progetto Arkemis; il nome definitivo è ancora da scegliere e la sidebar mostra App Title.

## Stato

Implementati login, gestione Ragazzi, elenco/creazione Appuntamenti, dettaglio con presenze e annullamento, creazione Attività dal dettaglio, elenco/dettaglio/eliminazione Attività. Il proprietario ha confermato il funzionamento nel browser. La home `/` resta un segnaposto; logout, profilo, mobile e deployment non sono inclusi nel lavoro completato.

Educatore: consultazione e scritture. Pedagogista: consultazione delle stesse pagine senza azioni di scrittura. Il backend resta responsabile dell'autorizzazione.

## Avvio in WSL

Usare Node 26.13.0 e npm dell'installazione Linux tramite nvm:

```bash
cd /home/stefa/dev/fe-arkemis/fe-arkemis-next
source ~/.nvm/nvm.sh
nvm use 26.13.0
npm run dev
```

Aprire [localhost:3000](http://localhost:3000). Il backend esistente deve essere avviato separatamente secondo la propria documentazione; non reinizializzare il database.

Configurazione nel solo `.env`, ignorato da Git:

```dotenv
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000/api/v1
```

Non creare `.env.local` o `.env.example`. Questa variabile è pubblica: non usarla per segreti. Riavviare lo sviluppo o ricostruire la build dopo una modifica.

## Pagine

| URL | Contenuto |
|---|---|
| `/login` | Accesso senza sidebar. |
| `/` | Home segnaposto con sidebar. |
| `/students` | Ricerca, filtro, elenco e modali Ragazzi. |
| `/appointment` | Elenco paginato e creazione Appuntamenti. |
| `/appointment/[id]` | Dettaglio, presenze, annullamento e creazione attività. |
| `/activity` | Elenco paginato, dettaglio ed eliminazione Attività. |

## Convenzioni

Next.js App Router, JavaScript, shadcn Base UI/Nova, Tailwind, Axios. Chiamate nei componenti con `.then/.catch/.finally`; token in sessionStorage, Bearer esplicito. Nessun provider auth/interceptor o refresh. Soluzione semplice, componenti riutilizzati direttamente e piccoli passi approvati dal proprietario.

L'input data appuntamento usa il fuso del computer e viene inviato in UTC tramite `new Date(...).toISOString()`. Per inserire orari italiani impostare il computer sul fuso italiano; visualizzazione in Europe/Rome. La conversione custom `getRomeDate` è stata rimossa su richiesta.

`appointment/[id]/loading.jsx` gestisce l'attesa del parametro dinamico tramite il confine Suspense automatico di Next.js; lo stato `loading` nella pagina gestisce la GET.

## Verifiche

```bash
npm run build
```

Build WSL riuscita dopo le funzionalità implementate. Eseguiti controlli mirati con API simulate; nessuna suite di test permanente aggiunta. Conferma browser fornita dal proprietario; non equivale a verifica di tutti i casi limite o a un nuovo collaudo del backend.

## Documentazione di continuità

- [frontend.md](../frontend.md): stato, contratti, vincoli e decisioni approvate.
- [Design e layout](../docs/03-design-layout.md): struttura e comportamento corrente.
- [Setup](../docs/02-setup-progetto.md) e [ambiente WSL](../docs/01-ambiente.md): configurazione e storico.
- [AGENTS.md](AGENTS.md): istruzioni per gli agenti; consultare le guide Next.js locali prima di cambiare codice.

Nessun prossimo intervento applicativo già autorizzato. Commit, push e altre operazioni Git di scrittura sono riservati al proprietario.
