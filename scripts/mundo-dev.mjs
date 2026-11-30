// Servidor mínimo para trabalhar nos mundos: serve public/ e as bibliotecas, sem login, sem Keycloak e sem dados.
// Uso: node scripts/mundo-dev.mjs [porta]   →  http://localhost:4173/mundo.html?mundo=_modelo
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORTA = +process.argv[2] || +process.env.PORT || 4173;
const app = express();
app.disable('x-powered-by');
app.use(express.static(path.join(ROOT, 'public'), { index: false, etag: false, lastModified: false, setHeaders: (res) => res.setHeader('Cache-Control', 'no-store') }));
app.use('/vendor/three', express.static(path.join(ROOT, 'node_modules/three')));
app.use('/vendor/fonts/archivo', express.static(path.join(ROOT, 'node_modules/@fontsource/archivo/files')));
app.use('/vendor/fonts/barlow-condensed', express.static(path.join(ROOT, 'node_modules/@fontsource/barlow-condensed/files')));
app.use('/vendor/lucide', express.static(path.join(ROOT, 'node_modules/lucide-static')));
app.get(['/', '/mundo'], (req, res) => res.sendFile(path.join(ROOT, 'public/mundo.html')));
app.listen(PORTA, '127.0.0.1', () => console.log(`Mundos em http://localhost:${PORTA}/mundo.html`));
