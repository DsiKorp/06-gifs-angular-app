// Genera src/environments/environment.generated.ts a partir de .env (o de las
// variables de entorno del proceso, útil en CI).
import { existsSync, writeFileSync } from 'node:fs';
import { loadEnvFile } from 'node:process';

const envFile = new URL('../.env', import.meta.url);
if (existsSync(envFile)) {
  loadEnvFile(envFile);
}

const apiKey = process.env.API_KEY ?? '';

// Evita inyectar comillas o saltos de línea en el archivo generado
if (apiKey && !/^[A-Za-z0-9_-]+$/.test(apiKey)) {
  throw new Error('API_KEY contiene caracteres no permitidos');
}

if (!apiKey) {
  console.warn('[env] API_KEY no definida. Define .env o la variable API_KEY.');
}

const target = new URL('../src/environments/environment.generated.ts', import.meta.url);
writeFileSync(
  target,
  `// Generado por scripts/generate-env.mjs. No editar a mano.\nexport const apiKey = '${apiKey}';\n`
);
