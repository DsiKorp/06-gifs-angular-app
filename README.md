# Gifs App Angular

Aplicación web construida con Angular 22 para explorar GIFs desde la API de Giphy. La app permite ver tendencias, buscar por texto y revisar el historial de búsquedas persistido en `localStorage`.

## Descripción

El proyecto está organizado como una SPA con rutas lazy loaded, componentes standalone y un servicio central que consume la API de Giphy. La interfaz usa Tailwind CSS y presenta un menú lateral fijo para navegar entre las vistas principales.

## Funcionalidades

- Visualización de GIFs en tendencia.
- Búsqueda de GIFs por texto.
- Scroll infinito en las vistas de tendencias y búsqueda.
- Historial de búsquedas persistido en `localStorage`.
- Navegación por historial desde el menú lateral.
- Carga diferida de páginas mediante `loadComponent`.
- Enrutado con `HashLocationStrategy`.

## Stack técnico

- Angular 22
- TypeScript 6
- Angular Router
- Angular HttpClient con backend `fetch` (por defecto desde Angular 22)
- Signals para manejo de estado local
- Tailwind CSS 4
- RxJS
- Vitest para pruebas unitarias

## Estructura principal

```text
src/
	app/
		app.config.ts
		app.routes.ts
		gifs/
			components/
				gif-list/
				gifs-side-menu/
				masonry-grid/
			interfaces/
			mapper/
			pages/
				dashboard-page/
				trending-page/
				search-page/
				gif-history-page/
			services/
				gifs.service.ts
		shared/
			services/
				scroll-state.service.ts
	environments/
		environment.ts
		environment.development.ts
		environment.generated.ts   # generado, no versionado
scripts/
	generate-env.mjs
```

## Arquitectura

### Rutas

La aplicación define un contenedor principal en `/dashboard` y carga sus páginas hijas de forma perezosa:

- `/dashboard/trending`: muestra los GIFs en tendencia.
- `/dashboard/search`: permite buscar GIFs por término.
- `/dashboard/history/:query`: muestra el historial asociado a una búsqueda concreta.

Si la URL no coincide con ninguna ruta válida, la app redirige a `#/dashboard/trending`.

### Servicio principal

El archivo `src/app/gifs/services/gifs.service.ts` concentra la lógica de negocio:

- Obtiene GIFs trending desde `GET /gifs/trending`.
- Realiza búsquedas con `GET /gifs/search`.
- Mantiene el estado mediante Angular Signals.
- Agrupa resultados de 3 en 3 para renderizar la cuadrícula.
- Guarda el historial de búsquedas en `localStorage` bajo la clave `gifs_history`.

### Persistencia local

El historial se almacena en el navegador y se reutiliza para:

- poblar las opciones dinámicas del menú lateral,
- reconstruir resultados históricos en la ruta `/dashboard/history/:query`.

### Interfaz

- Menú lateral fijo con branding y accesos a Trending, Search e historial.
- Cuadrícula de GIFs con diseño responsivo.
- Assets estáticos servidos desde `public/`.

## Requisitos

- Node.js `^22.22.3`, `^24.15.0` o `>=26.0.0` (requisitos del Angular CLI 22).
- npm 8 o superior.

## Instalación

```bash
cp .env.example .env    # 1. crear el archivo de variables de entorno
$EDITOR .env             # 2. completar API_KEY=<tu key de Giphy>
npm install              # 3. instalar dependencias (genera el archivo de entorno)
```

El paso 3 es importante: el hook `postinstall` ejecuta `scripts/generate-env.mjs`, que crea `src/environments/environment.generated.ts` a partir del `.env`. Si ese archivo no existe, la compilación falla con `Cannot find module './environment.generated'`.

## Ejecución en desarrollo

```bash
npm start
```

Esto levanta el servidor de desarrollo de Angular. La aplicación usa hash routing, por lo que normalmente navegarás con URLs del tipo:

```text
http://localhost:4200/#/dashboard/trending
```

## Build de producción

```bash
npm run build
```

La compilación genera la salida en:

```text
dist/gifs-app-angular
```

## Pruebas

```bash
npm test
```

Las pruebas unitarias se ejecutan con Vitest mediante el builder `@angular/build:unit-test`. Actualmente el repositorio solo contiene una especificación base en `src/app/app.spec.ts`, y su caso `should render title` falla porque sigue buscando el `<h1>Hello, gifs-app-angular</h1>` del scaffold inicial, que ya no existe en `src/app/app.html`.

## Configuración de entorno

Los valores de entorno están definidos en:

- `src/environments/environment.ts` (producción)
- `src/environments/environment.development.ts` (desarrollo, se activa por `fileReplacements` en `angular.json`)

Ambos incluyen:

- nombre y slogan de la aplicación,
- URL base de la API de Giphy,
- API key usada por el servicio de GIFs.

### API key desde `.env`

La API key **no** está hardcodeada en los archivos de ambiente. Se lee de un archivo `.env` en la raíz del proyecto y se inyecta en build time:

```text
.env                          →  scripts/generate-env.mjs  →  src/environments/environment.generated.ts
```

`scripts/generate-env.mjs` lee la variable `API_KEY` y escribe un archivo generado con el valor:

```ts
// Generado por scripts/generate-env.mjs. No editar a mano.
export const apiKey = '...';
```

Ese archivo está en `.gitignore`, igual que `.env`. Los archivos de ambiente lo importan:

```ts
import { apiKey } from './environment.generated';

export const environment = {
  production: true,
  // ...
  apiKey,
  giphyUrl: 'https://api.giphy.com/v1'
};
```

### Generar el archivo manualmente

Si borraste el archivo generado o lo creaste en otra máquina, se regenera con:

```bash
npm run env:generate
```

También se genera automáticamente antes de cada tarea:

| Script | Hook | Cuándo se ejecuta |
| --- | --- | --- |
| `npm install` | `postinstall` | Al instalar dependencias |
| `npm start` | `prestart` | Antes de `ng serve` |
| `npm run build` | `prebuild` | Antes de `ng build` |
| `npm test` | `pretest` | Antes de `ng test` |
| `npm run watch` | `prewatch` | Antes de `ng build --watch` |

### Variables de entorno del sistema y CI

La variable `API_KEY` del entorno del proceso tiene prioridad sobre el archivo `.env`, así que en CI se puede definir directamente:

```bash
API_KEY=<tu key> npm run build
```

Si no hay `.env` ni variable `API_KEY`, el generador avisa por consola y deja `apiKey: ''`:

```text
[env] API_KEY no definida. Define .env o la variable API_KEY.
```

La app compila y arranca, pero las llamadas a Giphy fallan por `api_key` inválido.

### Clonar el repositorio en otra máquina

El archivo `.env` es local y **no viaja en git**, así que hay que crearlo siempre:

```bash
git clone <url-del-repo>
cd 06-gifs-angular-app
cp .env.example .env
$EDITOR .env             # completar API_KEY
npm install              # el postinstall genera el archivo de entorno
npm start
```

`.env.example` sí está versionado y sirve de plantilla.

### Nota de seguridad

Esta es una SPA: la API key se compila dentro del bundle JS y es visible para cualquiera que abra la app. El `.env` evita commitearla, pero **no** la protege en runtime. Para una key con permisos sensibles hace falta un proxy/backend. Además, como la key estuvo hardcodeada en commits anteriores, conviene **rotarla en Giphy** y limpiar el historial de git.

## Recursos estáticos

La carpeta `public/` contiene los recursos visuales usados por la interfaz, por ejemplo:

- `GifSearch.png`
- `IcoGifSearch.png`
- `IcoGifSearch.ico`
- `favicon.ico`

## Decisiones de implementación observadas en el código

- Se usa `provideHttpClient()`; `FetchBackend` es el backend por defecto desde Angular 22 (`withFetch()` quedó deprecado).
- La navegación utiliza `HashLocationStrategy`.
- Las páginas principales se cargan con `loadComponent`.
- El estado de scroll se conserva mediante `ScrollStateService`.
- El mapeo de la respuesta de Giphy hacia el modelo interno `Gif` se realiza en `GifMapper`.

## Estado actual del proyecto

El proyecto está actualizado a Angular 22 (con TypeScript 6, Tailwind CSS 4.3 y Vitest 5) y compila correctamente con:

```bash
npm run build
```

El servidor de desarrollo (`npm start`) responde correctamente y el bundle de estilos se genera con Tailwind.

## Posibles mejoras

- Separar el estado de carga de trending y búsqueda para evitar acoplamiento entre flujos.
- Reutilizar el componente `masonry-grid` en las páginas que hoy renderizan la cuadrícula manualmente.
- Completar y actualizar las pruebas unitarias existentes.
- Eliminar carpetas duplicadas como `search-page copy` y `trending-page copy` si ya no se utilizan.

## Autoría

README generado a partir de la revisión del código actual del proyecto.
