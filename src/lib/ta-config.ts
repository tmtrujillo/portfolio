// TA's connection to the AI. Two values, both public (neither is a secret).
//
// After deploying the Worker (ta-worker/README.md), paste its address and the
// Turnstile site key here, then rebuild. While TA_ENDPOINT is empty, TA runs
// without the AI: scripted suggestions, spotlight cards and the email button.
//
// For local testing, leave these empty and start the site with
//   PUBLIC_TA_ENDPOINT=http://localhost:8787 npx astro dev
// so a test address never gets committed.
const ENDPOINT = 'https://ta-worker.taylortrujillom.workers.dev'; // e.g. 'https://ta-worker.<your-subdomain>.workers.dev'
const TURNSTILE = '0x4AAAAAAGGGUf8jiRZc2v2c'; // the Turnstile widget's site key (the public half)

export const TA_ENDPOINT: string = (import.meta.env.PUBLIC_TA_ENDPOINT ?? ENDPOINT).replace(/\/+$/, '');
export const TURNSTILE_SITE_KEY: string = import.meta.env.PUBLIC_TURNSTILE_SITE_KEY ?? TURNSTILE;
