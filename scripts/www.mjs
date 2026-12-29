// Copia os arquivos do app web para www/, que é o que vai dentro do app Android.
import { cpSync, mkdirSync, rmSync } from 'node:fs';
const files = ['index.html', 'style.css', 'app.js', 'i18n.js', 'config.js', 'cloud.js', 'manifest.json', 'sw.js', 'privacidade.html', 'termos.html', 'img'];
rmSync('www', { recursive: true, force: true }); mkdirSync('www');
for (const f of files) cpSync(f, 'www/' + f, { recursive: true });
console.log('www pronto');
