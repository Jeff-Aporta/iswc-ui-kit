# iswc-views — vistas ISWC por template

Repo de **vistas** (paneles front) construidas SOLO con componentes ISWC y servidas por CDN con SHA pineado.
Cada vista es `views/<nombre>.template.html`: un HTML completo con variables `{{nombre}}` (texto y atributos de
componentes) que el soporte de DER sustituye (escapando HTML) y sirve en `GET /views/<nombre>`.
Contrato general: `VISTAS-TEMPLATE-ROLES-JWT.md` (repo DER, `agents/specs/`).

Kit: `Jeff-Aporta/is-webcomponents@4567b90c9ad918505808725098be57f13bce9dcf` (pin en el `<script>` del template).
Prefijo reservado de la LIB: `iswv-` (hoy no registra tags: las vistas usan solo `iswc-*`).

## Vista `admin-agentes`

Panel del agente ADMINISTRADOR de UNA app y de su vigilante. Viewport completo con `iswc-split-panel` anidados
(redimensionables): izquierda chat del admin (48 h); derecha arriba estado admin + vigilante (cuenta atrás con
`iswc-progress-bar`) y abajo chat del vigilante; franja inferior de errores sin atender (`iswc-data-grid`, max-height
30vh con scroll). Nunca lista otros administradores. Estados vacío/cargando/error con `iswc-empty-state` y banner
`iswc-callout` si falla la carga (conserva los últimos datos).

### Variables (todas obligatorias; catálogo en `views/schemas.ts` → `VARIABLES_ADMIN_AGENTES`)

| Variable | Qué es | Ejemplo |
| --- | --- | --- |
| `{{app_nombre}}` | Nombre visible de la app | `Muestralo API` |
| `{{app_id}}` | Id de la app (`?app=`) | `muestralo-api` |
| `{{api_base}}` | URL base de la API de esa app, sin barra final | `https://api.ejemplo.com` |
| `{{titulo}}` | Título de página y cabecera | `Administrador de Muestralo API` |

Los valores viajan en `data-*` del contenedor (el navegador los des-escapa): el `<script>` nunca interpola variables.

### EP de datos

`GET {api_base}/admin.json?app={app_id}` con `Authorization: Bearer <JWT>`; refresco cada 10 s (pausado con la pestaña
oculta; la cuenta atrás avanza cada 1 s en cliente). JWT: se lee de `sessionStorage`/`localStorage`
(`iswc:sesion`, `iswc:session`, `iswc:server-api-docs:sesion`, `iswc:token`, `token`, `jwt`; JSON `{token}` o el JWT
a pelo) y, si no, de las cookies `token`/`jwt`/`access_token`. 401/403/red caída → banner claro.

Respuesta: la que hoy devuelve `adminJson()` del monitor (`dsh-agentes/herramientas/admin-panel.mjs`, la usa
`/admin.json?app=api`), contrato Zod en `views/schemas.ts` (`AdminJsonSchema`):

- `app, etiqueta, nodo, encargo, activo, existe, aviso|null, nota|null`
- `items[]`: `{ t (epoch ms), k: 'dice'|'accion'|'evidencia', x, app }` (chat del admin, 48 h)
- `vigilante`: `{ ultimo, proxima, ventanaMs, ventanaMin, retrasada, faltanMs, progreso, hallazgos, escalon, pendiente, despertares, ventanaProximaMin, lineas[{t,nodo,texto,ok}], origen, aviso, ... }`
- `admin`: `{ ultimo, enReposo, minutos|null }`
- `errores[]`: `{ id|null, app, tipo, problema, desde, estado }`
- `apps[]` (opcional): el monitor 4399 lo añade con TODOS los admins; la vista lo ignora y el EP de una app
  protegida no debería enviarlo.

### Demo y pruebas

- Demo local: servir la raíz (`deno task serve`) y abrir `/views/demo/index.html?escenario=ok|vacio|error|sin-sesion|retrasado|sin-admin`
  (sustituye variables con valores de prueba escapados y mockea el EP; `views/demo/mock-admin.mjs`).
- `deno task test:vistas`: el template solo contiene `iswc-*`/HTML base y CDN con SHA de 40 hex; todas sus `{{vars}}`
  están documentadas (y viceversa); el mock cumple el contrato Zod; render en Playwright sin errores a 1400 y 480 px
  (capturas en `.tmp/capturas/`), incluido el caso "grid caído" (tabla HTML de respaldo).

### Consumo por CDN

`https://cdn.jsdelivr.net/gh/Jeff-Aporta/iswc-views@<sha>/views/admin-agentes.template.html` (el SHA vigente está en
`iswc-full/base/PINES.json`, sección `plugins.views`).

### Nota conocida

`iswc-data-grid` (plugin `iswc-datos`) hoy NO carga por CDN: el plugin publicado importa del kit rutas `.js` que no
existen (ver «Alinear iswc-datos» en `iswc-full/agents/specs/ESTADO-ECOSISTEMA.md`). La vista lo detecta (20 s) y
pinta una tabla HTML con los mismos datos; al alinear el plugin se verá el grid sin cambiar la vista. Las pruebas
reescriben esas rutas para ejercitar el grid real.
