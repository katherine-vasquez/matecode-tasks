# MateCode Tasks

SPA de gestión de tareas construida como Proyecto Integrador 4 (FSM4 - Henry). Permite a los usuarios registrarse, iniciar sesión y gestionar sus tareas personales de forma segura y persistente en la nube.

**URL de producción:** https://matecode-tasks-omega.vercel.app

**Usuario de prueba para el revisor** (cuenta creada solo para evaluación, sin datos reales):

- Email: `kathevasquez+revisor@gmail.com`
- Contraseña: `123456`

> **Sobre el resumen por email:** AWS SES está en modo *sandbox*, por lo que solo envía a direcciones verificadas en la consola. Este usuario de prueba está verificado, así que el botón "Enviar resumen por email" funciona con él. El correo puede llegar a la carpeta **Spam** (el remitente es una dirección personal enviada vía Amazon SES, sin dominio propio). Con un correo no verificado, la app muestra un mensaje de error claro y el resto de la aplicación sigue funcionando.

## Contexto

MateCode es una startup ficticia que desarrolla aplicaciones web para pequeñas empresas. Este proyecto resuelve la necesidad de un cliente de gestionar tareas diarias de forma organizada, persistente y accesible desde cualquier dispositivo.

## Stack tecnológico

- **Frontend:** React + TypeScript + Vite
- **Backend as a Service:** Firebase (Authentication + Firestore)
- **Notificaciones por email:** AWS SES
- **Deploy:** Vercel
- **Testing:** Vitest + React Testing Library

## Decisiones arquitectónicas

### Estructura por capas

El proyecto separa responsabilidades en capas claras dentro de `src/`:

- `pages/` — vistas completas asociadas a una ruta (Login, Register, Tasks)
- `components/` — piezas de UI reutilizables (TodoForm, TodoList, TaskFilterBar, SortSelect)
- `features/` — lógica de negocio por dominio (AuthContext)
- `services/` — integración con servicios externos (Firebase, Firestore, AWS SES)
- `routes/` — configuración de rutas protegidas
- `hooks/` — lógica reutilizable con estado (useAuth, useTasks)
- `utils/` — funciones puras sin dependencias de React ni Firebase (filtros y orden de tareas), fáciles de testear
- `types/` — definiciones de TypeScript compartidas
- `api/` — funciones serverless de Vercel (envío de email con SES)

Esta separación permite que agregar funcionalidades sea predecible: la lógica de negocio no se mezcla con la UI, y las integraciones externas están aisladas en `services/`.

### Extras de la consigna: filtros, orden y arrastrar y soltar

- **Filtros** (todas / pendientes / completadas): lógica en funciones puras (`filterTasks`, `getTaskCounts`); el componente `TaskFilterBar` solo presenta y notifica. Usa `aria-pressed` para ser accesible.
- **Prioridad y fecha de vencimiento**: se agregaron como campos **opcionales** (`priority`, `dueDate`) para no romper las tareas ya guardadas; al leerlas, una tarea sin prioridad se trata como "media". La fecha se guarda como texto `YYYY-MM-DD` para evitar problemas de zona horaria.
- **Selector de orden** (Manual / Prioridad / Fecha de vencimiento): el orden se calcula en el cliente con `sortTasks`, sin consultas nuevas ni índices compuestos en Firestore. Las tareas sin fecha siempre quedan al final.
- **Arrastrar y soltar** con `@dnd-kit`: solo está activo en modo Manual, porque arrastrar mientras se ordena por prioridad o fecha sería contradictorio. Funciona con mouse, táctil y teclado (asa de arrastre). La posición se guarda en un campo opcional `order` con `writeBatch`; al reordenar una lista filtrada se reutilizan las claves de las tareas visibles, así el resto no cambia de lugar.

### Manejo de errores y estados

- `useTasks` expone `loading` y `error`; `onSnapshot` tiene callback de error, y se limpia la suscripción al desmontar.
- Las acciones de `TodoList` (marcar, editar, eliminar) capturan fallos de Firestore y muestran un mensaje en pantalla.
- El envío de email muestra estados de carga, éxito y error, y el botón se deshabilita mientras se envía.
- La función serverless valida el formato del email y de cada tarea, y **escapa el HTML** de los títulos antes de armar el correo.

### Autenticación y estado global

Se usa React Context (`AuthContext`) junto con `onAuthStateChanged` de Firebase (patrón Observer) para mantener el estado de sesión sincronizado en toda la app sin prop drilling. El estado `loading` evita redirecciones prematuras mientras Firebase determina si existe una sesión activa.

### Seguridad de datos

La protección real de los datos no depende del filtrado en el cliente, sino de las **Firestore Security Rules**, que verifican que `request.auth.uid` coincida con el `userId` del documento antes de permitir lectura, escritura, actualización o borrado. Las reglas están versionadas en [`firestore.rules`](./firestore.rules) (y `firebase.json`), y se publican desde Firebase Console o con `firebase deploy --only firestore:rules`. Se verificó explícitamente que un usuario no puede acceder a las tareas de otro usuario, usando dos cuentas de prueba distintas.

```
match /tasks/{taskId} {
  allow create: if request.auth != null && request.resource.data.userId == request.auth.uid;
  allow read, delete: if request.auth != null && resource.data.userId == request.auth.uid;
  allow update: if request.auth != null && resource.data.userId == request.auth.uid
                && request.resource.data.userId == request.auth.uid;
}
```

### Credenciales y variables de entorno

- Las credenciales de Firebase están en variables de entorno con prefijo `VITE_` (requerido por Vite para exponerlas al bundle del cliente). Estas credenciales son públicas por diseño; la seguridad real vive en las Firestore Rules.
- Las credenciales de AWS viven **sin** el prefijo `VITE_`, exclusivamente como variables de entorno del lado del servidor (función serverless en Vercel), nunca en el frontend. Esto evita que puedan extraerse inspeccionando el bundle del navegador.

## Instalación local

```bash
git clone https://github.com/katherine-vasquez/matecode-tasks.git
cd matecode-tasks
npm install
```

Crear un archivo `.env` en la raíz (ver `.env.example`) con las siguientes variables:

VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=


Estos valores se obtienen desde Firebase Console → Project Settings → tu app web.

```bash
npm run dev
```

## Scripts disponibles

- `npm run dev` — servidor de desarrollo
- `npm run build` — build de producción
- `npm run test` — corre los tests con Vitest (61 tests)
- `npm run lint` — análisis estático con oxlint
- `npm run preview` — sirve el build de producción localmente

## Variables de entorno necesarias

### Frontend (con prefijo `VITE_`, expuestas al navegador)

VITE_FIREBASE_API_KEY
VITE_FIREBASE_AUTH_DOMAIN
VITE_FIREBASE_PROJECT_ID
VITE_FIREBASE_STORAGE_BUCKET
VITE_FIREBASE_MESSAGING_SENDER_ID
VITE_FIREBASE_APP_ID


### Función serverless (sin prefijo, solo lado servidor)

AWS_ACCESS_KEY_ID
AWS_SECRET_ACCESS_KEY
AWS_REGION
SES_SENDER_EMAIL


Todas configuradas directamente en Vercel (Project Settings → Environment Variables), nunca en el código fuente.

## Estado de funcionalidades

| Funcionalidad | Estado |
|---|---|
| Registro, login, logout | ✅ Funcional |
| Sesión persistente | ✅ Funcional |
| Rutas protegidas | ✅ Funcional |
| CRUD de tareas con sincronización en tiempo real (onSnapshot) | ✅ Funcional |
| Firestore Security Rules (aislamiento por usuario) | ✅ Funcional y verificado con dos usuarios distintos |
| Filtros por estado | ✅ Funcional |
| Prioridad, fecha de vencimiento y orden | ✅ Funcional |
| Arrastrar y soltar para reordenar | ✅ Funcional |
| Tests unitarios, de componentes y de la función serverless (Vitest + RTL) | ✅ 61 tests pasando |
| Deploy en Vercel | ✅ Funcional |
| Email de resumen vía AWS SES | ✅ Funcional y verificado en producción |

## Tests

Los tests verifican comportamiento, no solo que los componentes rendericen:

- **Funciones puras**: filtros, contadores, orden por prioridad/fecha, orden manual y vencimiento.
- **Componentes**: formulario (título vacío, campos nuevos), lista (marcar, editar, cancelar, eliminar, título vacío al editar, error de Firestore), barra de filtros.
- **Página de tareas**: filtros, selector de orden, estado de carga, error de suscripción y los tres estados del email (éxito, error de la función serverless y botón deshabilitado mientras envía).
- **Servicios**: `emailService` (POST correcto, respuesta con error, falla de red) y mensajes de error de autenticación.
- **Función serverless** (`api/send-summary`): 405, payload inválido (email, tareas, sin body), éxito, escape de HTML y error de AWS SES. Los servicios externos (Firebase, AWS SES, `fetch`) se reemplazan con mocks.

## Flujo de envío de emails

1. El usuario hace click en el botón "Enviar resumen por email" desde la vista de tareas.
2. El frontend (`services/emailService.ts`) hace un `POST` a `/api/send-summary` con su email y el array de tareas actuales (título, descripción, estado de completado).
3. La función serverless (`api/send-summary.ts`) valida el payload, arma un resumen HTML (total de tareas, completadas, pendientes, listado) y llama a `SendEmailCommand` de `@aws-sdk/client-ses`, usando credenciales que solo existen en el entorno del servidor.
4. AWS SES envía el email al remitente/destinatario verificado (la cuenta está en modo sandbox, por lo que solo puede enviar a direcciones verificadas explícitamente en la consola de SES).
5. La función responde con éxito o error, y el frontend refleja el estado (loading/success/error) sin recargar la página.

En ningún momento las credenciales de AWS quedan expuestas en el código del cliente: el frontend solo conoce la ruta `/api/send-summary`, nunca las claves de acceso.

## Uso de IA en el desarrollo

Se utilizó Claude (Anthropic) como asistente de desarrollo a lo largo de todo el proyecto, con un patrón de trabajo basado en:

- **Auditar el código generado con preguntas específicas**: se verificó explícitamente, con dos cuentas de usuario reales, que las Security Rules impiden el acceso cruzado a datos entre usuarios, en lugar de asumir que las reglas escritas funcionan como se espera.
- **Depuración guiada por mensajes de error reales**: ante fallos concretos (módulos no encontrados por inconsistencias en nombres de archivo, archivos guardados vacíos, un `vite.config.ts` con sintaxis duplicada), se usó el mensaje de error como punto de partida para diagnosticar la causa antes de aplicar una solución, en vez de reintentar cambios a ciegas.
- **Lectura de logs de producción para diagnosticar fallos no evidentes desde el frontend**: cuando la integración con SES devolvía errores genéricos, se usó `vercel logs --expand` para obtener el stack trace completo del servidor. Esto permitió identificar dos errores concretos de transcripción: una variable de entorno (`AWS_REGION`) que contenía por error el comando de terminal en lugar del valor real, y un `AWS_SECRET_ACCESS_KEY` mal copiado que generaba un error de firma (`SignatureDoesNotMatch`). Esto reforzó la importancia de verificar el valor real de cada variable de entorno en producción, no solo su existencia.

### Prompts utilizados y cómo influyeron

Estos son prompts reales de la etapa final del proyecto y las decisiones que resultaron de cada uno:

| Prompt (resumido) | Cómo influyó | Decisión mía |
|---|---|---|
| "Revisemos lo que tienen en el website para esta entrega: mi profesor me dijo que arreglara el front y que hiciera los puntos extra" (con la consigna y la rúbrica adjuntas) | Se auditó el repositorio contra cada categoría de la rúbrica y salió una lista de brechas: reglas de Firestore sin versionar, pocos tests, errores sin manejar, CSS de plantilla de Vite | Priorizar primero lo que se califica (tests, errores, documentación) y después los extras |
| "Prepara los cambios, pruébalos y dame un parche que yo aplique" | Cada mejora llegó como un commit independiente, con build, lint y tests ejecutados antes de entregarse | Revisar los commits y verificar cada cambio en producción antes de continuar |
| Pregunta sobre cómo ordenar y arrastrar a la vez | Se propuso limitar el arrastre al modo Manual y guardar `order` como campo opcional | Aceptarlo, porque no rompe las tareas existentes y evita ordenar con dos criterios en conflicto |

**Qué no se delegó a la IA:** la verificación en producción con el usuario de prueba, la configuración de variables de entorno y credenciales en Vercel/AWS, y la decisión final de qué extras incluir.

**Qué se corrigió de lo sugerido:** una prueba de arrastrar y soltar parecía fallar; se investigó con una prueba real en el navegador y resultó ser un problema de la prueba (la tarea quedaba fuera de la pantalla simulada), no del código. Se verificó con mouse y con teclado antes de dar el cambio por bueno.
