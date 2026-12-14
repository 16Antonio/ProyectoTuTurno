# TuTurno · Guía para probar la aplicación desde cero

**Proyecto Intermodular · 2.º DAM · IES Belén**
**Autor:** Antonio Manuel Gámez Pérez
**Estado:** Sprint 2 (diciembre de 2026)

Esta guía explica, paso a paso, cómo descargar el proyecto, arrancarlo y probar todo lo que está hecho hasta ahora.

Solo hace falta tener instalado:

| Programa | Para qué | Cómo comprobarlo |
| --- | --- | --- |
| **Git** | Descargar el proyecto | `git --version` |
| **Docker Desktop** (abierto) | Arrancar la base de datos **y el backend** | `docker --version` |
| **Node.js** (versión LTS) | Arrancar la app web | `node -v` |

> ✅ **No hace falta instalar Java, Maven ni PostgreSQL**, ni configurar `JAVA_HOME`: el backend (Java 21 + Spring Boot) se compila y se ejecuta **dentro de Docker**, que ya trae todo lo necesario.

> ⚠️ **Importante: de momento la app se prueba solo en la versión web (navegador).**
> La versión Android está en desarrollo y todavía no se puede probar. Todo lo de esta guía se hace en el navegador del ordenador.

---

## Índice

1. [Descargar el proyecto (git clone)](#1-descargar-el-proyecto-git-clone)
2. [Arrancar la base de datos y el backend (Docker)](#2-arrancar-la-base-de-datos-y-el-backend-docker)
3. [Cargar los usuarios de prueba (opcional)](#3-cargar-los-usuarios-de-prueba-opcional)
4. [Arrancar la app web](#4-arrancar-la-app-web)
5. [Guion de pruebas](#5-guion-de-pruebas)
6. [Probar la API directamente con Swagger](#6-probar-la-api-directamente-con-swagger)
7. [Apagar todo](#7-apagar-todo)
8. [Solución de problemas](#8-solución-de-problemas)
9. [Resumen rápido](#9-resumen-rápido)

---

## 1. Descargar el proyecto (git clone)

Abrir una terminal en la carpeta donde se quiera guardar el proyecto y ejecutar:

```bash
git clone https://github.com/16Antonio/ProyectoTuTurno.git
cd ProyectoTuTurno
```

> 🔒 El repositorio es **privado**. Para poder clonarlo, hay que tener acceso con una cuenta de GitHub invitada como colaboradora. Si `git clone` pide usuario y contraseña o da error de acceso, avisadme para que os añada al repositorio.

Después de clonar, la estructura es esta:

```
ProyectoTuTurno/
├── app/                   ← App web y móvil (Expo)
│   ├── src/app/           ← Pantallas: inicio, login, registro, perfil
│   ├── src/components/    ← Piezas reutilizables (campos, botones...)
│   ├── src/api/           ← Conexión con el backend
│   ├── src/lib/           ← Sesión y almacenamiento del token
│   └── .env.example       ← Plantilla de configuración de la app
├── backend/               ← API REST (Spring Boot), arquitectura por capas
│   ├── src/main/java/com/tuturno/
│   │   ├── controller/    ← Endpoints HTTP
│   │   ├── service/       ← Lógica de negocio
│   │   ├── dao/           ← Acceso a datos (Spring Data JPA)
│   │   ├── model/         ← Entidades (tablas)
│   │   ├── dto/           ← Datos que entran y salen de la API
│   │   ├── config/        ← Seguridad, JWT, CORS, Swagger
│   │   ├── security/      ← Generación del token JWT
│   │   └── exception/     ← Gestión centralizada de errores
│   ├── src/main/resources/
│   │   ├── application.yml       ← Configuración del backend
│   │   └── db/migration/         ← Migraciones Flyway (crean las tablas)
│   └── Dockerfile         ← Receta para ejecutar el backend en Docker
├── db/
│   ├── V1__esquema_inicial.sql   ← Esquema completo (copia de referencia)
│   └── datos_prueba.sql          ← Usuarios de prueba (solo desarrollo)
└── docker-compose.yml     ← Arranca la base de datos y el backend con Docker
```

---

## 2. Arrancar la base de datos y el backend (Docker)

El proyecto tiene dos "contenedores" de Docker, definidos en `docker-compose.yml`:

| Contenedor | Qué es | Dirección desde el ordenador |
| --- | --- | --- |
| `tuturno-db` | Base de datos PostgreSQL 17 | `localhost:5434` |
| `tuturno-backend` | API REST (Java 21 + Spring Boot) | `http://localhost:8080` |

1. **Abrir Docker Desktop** y esperar a que termine de arrancar (abajo a la izquierda debe aparecer en verde *"Engine running"*).

2. Desde la **raíz del proyecto** (la carpeta `ProyectoTuTurno`), ejecutar:

   ```bash
   docker compose up -d --build
   ```

   - `--build` hace que Docker **compile el backend** a partir del código (con Maven, dentro del propio Docker).
   - `-d` deja los contenedores funcionando en segundo plano, así que la terminal queda libre.

   **La primera vez tarda varios minutos** (entre 3 y 10, según la conexión), porque descarga las imágenes de PostgreSQL, Maven y Java y todas las librerías del backend. Las siguientes veces es casi inmediato.

   Docker arranca primero la base de datos, **espera a que esté lista** y después arranca el backend. Al arrancar, el backend crea automáticamente todas las tablas (migraciones de Flyway).

3. **Comprobar que los dos contenedores están en marcha:**

   ```bash
   docker ps
   ```

   Deben aparecer **`tuturno-db`** y **`tuturno-backend`**, los dos con estado `Up`.

4. **Comprobar que el backend funciona.** Esperar unos 20 segundos (lo que tarda en arrancar Spring Boot) y abrir en el navegador:

   **http://localhost:8080/health**

   Debe responder:

   ```json
   {"status":"UP","database":"UP"}
   ```

   - `status: UP` → el backend está encendido.
   - `database: UP` → el backend está conectado a PostgreSQL.

   Si la página no carga, esperar un poco más y recargar. Para ver qué está haciendo el backend por dentro:

   ```bash
   docker logs tuturno-backend
   ```

   Cuando está listo, al final aparece una línea como `Started BackendApplication in 6.3 seconds`.

**Datos de la base de datos** (por si se quiere abrir con pgAdmin o DBeaver):

| Dato | Valor |
| --- | --- |
| Servidor | `localhost` |
| Puerto | `5434` |
| Base de datos | `tuturno` |
| Usuario | `tuturno` |
| Contraseña | `tuturno` |

> ℹ️ Se usa el puerto **5434** (y no el 5432 habitual de PostgreSQL) para no chocar con un PostgreSQL que ya esté instalado en el ordenador.

---

## 3. Cargar los usuarios de prueba (opcional)

La base de datos empieza **vacía**. Hay dos formas de tener usuarios:

- **Crearlos desde la propia app** con la pantalla "Crear cuenta" (se explica en el guion de pruebas). No hace falta nada más.
- **Cargar dos usuarios ya preparados** con el script `db/datos_prueba.sql`.

Usuarios que crea el script (la contraseña de los dos es **`12345678`**):

| Email | Contraseña | Tipo de cuenta |
| --- | --- | --- |
| `cliente@tuturno.com` | `12345678` | Cliente |
| `antonio@tuturno.com` | `12345678` | Profesional |

Con el backend ya arrancado (es quien crea las tablas: `/health` debe responder `UP`), ejecutar desde la **raíz del proyecto**:

```bash
docker cp db/datos_prueba.sql tuturno-db:/tmp/datos_prueba.sql
docker exec tuturno-db psql -U tuturno -d tuturno -f /tmp/datos_prueba.sql
```

Debe responder `INSERT 0 2` (2 usuarios creados). Si responde `INSERT 0 0`, es que ya estaban creados: no pasa nada, el script se puede ejecutar varias veces sin problema.

---

## 4. Arrancar la app web

1. Desde la raíz del proyecto, entrar en la carpeta de la app:

   ```bash
   cd app
   ```

2. **Instalar las librerías** (solo la primera vez; tarda un par de minutos):

   ```bash
   npm install
   ```

3. **Crear el archivo de configuración `.env`** a partir de la plantilla (solo la primera vez):

   ```powershell
   # Windows (PowerShell)
   copy .env.example .env
   ```

   ```bash
   # macOS / Linux
   cp .env.example .env
   ```

   Su contenido debe ser esta línea, que indica dónde está el backend:

   ```
   EXPO_PUBLIC_API_URL=http://localhost:8080
   ```

   > Si no se crea el `.env`, la app usa esa misma dirección por defecto, así que también funcionaría. Se recomienda crearlo igualmente.

4. **Arrancar la app:**

   ```bash
   npx expo start -c
   ```

   (`-c` limpia la caché; conviene usarlo la primera vez.)

   Cuando aparezca el menú de Expo con un código QR, **pulsar la tecla `w`** en la terminal. Se abrirá el navegador con la app en:

   **http://localhost:8081**

   > ⚠️ Si Expo pregunta *"Need to install the following packages: expo… Ok to proceed?"*, responder **`n`**: significa que no se ha hecho el `npm install` del paso 2.
   >
   > ⚠️ La app debe abrirse en el puerto **8081**. El backend solo acepta peticiones de esa dirección (configuración CORS). Si Expo dice que el puerto 8081 está ocupado y propone otro, hay que cerrar lo que lo esté usando (por ejemplo, otra ventana de Expo) y volver a arrancar.

   El código QR es para la versión Android, que **todavía no está disponible**: no hace falta usarlo.

Debe aparecer la pantalla de inicio de **TuTurno** con los enlaces **"Iniciar sesión"** y **"Crear cuenta"**.

---

## 5. Guion de pruebas

Con todo encendido (base de datos y backend en Docker, y la app), estas son las pruebas recomendadas. Entre paréntesis aparece lo que **debe ocurrir**.

> 💡 Para ver la app como en un móvil, se puede pulsar **F12** en el navegador y activar la vista de dispositivo móvil (icono del móvil, o `Ctrl + Shift + M`). El diseño se adapta: en el ordenador los formularios aparecen centrados y en el móvil ocupan todo el ancho.

### 5.1 Registro

En el inicio, pulsar **"Crear cuenta"**.

| # | Qué hacer | Qué debe pasar |
| --- | --- | --- |
| 1 | Escribir contraseñas distintas en "Contraseña" y "Repite la contraseña" y pulsar **Crear cuenta** | Aparece en rojo *"Las contraseñas no coinciden"* (se comprueba en la propia app, sin llamar al backend). |
| 2 | Dejar el nombre y el email vacíos, con las dos contraseñas iguales, y pulsar **Crear cuenta** | Arriba aparece *"Revisa los datos del formulario"* y, debajo de cada campo, su error en rojo (*"El nombre es obligatorio"*, *"El email es obligatorio"*). |
| 3 | Poner un email sin formato válido (por ejemplo `hola`) o una contraseña de menos de 8 caracteres | Error en rojo debajo del campo correspondiente. |
| 4 | Usar un email que ya existe (por ejemplo `antonio@tuturno.com`, si se cargaron los datos de prueba) | Aparece *"Ya existe una cuenta con ese email"*. |
| 5 | Elegir **"Soy profesional"**, rellenar todo bien con un email nuevo y pulsar **Crear cuenta** | Se crea la cuenta, **se inicia sesión automáticamente** y el inicio muestra *"Hola, [nombre] 👋 · Has entrado como profesional"*. |

### 5.2 Mantener la sesión

| # | Qué hacer | Qué debe pasar |
| --- | --- | --- |
| 6 | Con la sesión iniciada, **recargar la página** (F5) | Sigue saludando: la sesión se mantiene. |
| 7 | **Cerrar la pestaña** y volver a abrir `http://localhost:8081` | Sigue saludando. La sesión dura 7 días. |

> El token de la sesión se guarda en el navegador. Se puede ver en **F12 → Application → Local Storage → `http://localhost:8081`** con el nombre `tuturno_token`.

### 5.3 Inicio de sesión

Como todavía no existe el botón de cerrar sesión (llega en el próximo sprint), para probar el login hay que **borrar la sesión a mano**:

> **F12 → Application → Local Storage → `http://localhost:8081`** → clic derecho sobre `tuturno_token` → **Delete** → recargar la página (F5).
> (Otra forma: abrir la app en una **ventana de incógnito**, que empieza sin sesión.)

Después, en el inicio, pulsar **"Iniciar sesión"**.

| # | Qué hacer | Qué debe pasar |
| --- | --- | --- |
| 8 | Pulsar **Entrar** con todo vacío | *"Revisa los datos del formulario"* y error debajo del email y de la contraseña. |
| 9 | Email correcto y contraseña incorrecta | *"Email o contraseña incorrectos"*. |
| 10 | Email que no existe | El **mismo** mensaje, *"Email o contraseña incorrectos"* (a propósito: así no se puede averiguar qué emails están registrados). |
| 11 | Datos correctos (por ejemplo `cliente@tuturno.com` / `12345678`) | Entra y el inicio muestra *"Hola, Cliente Prueba 👋 · Has entrado como cliente"*. |
| 12 | Escribir la contraseña y pulsar **Enter** | También entra (no hace falta pulsar el botón). |

### 5.4 Token no válido

| # | Qué hacer | Qué debe pasar |
| --- | --- | --- |
| 13 | En **F12 → Application → Local Storage**, cambiar el valor de `tuturno_token` por cualquier texto (por ejemplo `hola`) y recargar | La app detecta que el token no es válido, lo borra y vuelve a mostrar "Iniciar sesión" y "Crear cuenta". |

### 5.5 Editar perfil

Con la sesión iniciada, en el inicio pulsar **"Mi perfil"**.

| # | Qué hacer | Qué debe pasar |
| --- | --- | --- |
| 14 | Abrir la pantalla | Aparecen en gris el **email** y el **tipo de cuenta** (no se pueden cambiar) y, debajo, el **nombre** y el **teléfono** ya rellenos. |
| 15 | Escribir `abc` en el teléfono y pulsar **Guardar cambios** | Error en rojo: *"El teléfono no es válido (ej. 612 345 678)"*. |
| 16 | Borrar el nombre y guardar | Error: *"El nombre es obligatorio"*. |
| 17 | Poner un nombre nuevo y un teléfono válido (`612 345 678` o `+34 612 345 678`) y guardar | Mensaje verde *"Datos guardados"*. |
| 18 | Recargar la página (F5) | Los datos nuevos siguen ahí (están guardados en la base de datos). |
| 19 | Pulsar **"Volver al inicio"** | El saludo ya muestra el **nombre nuevo**. |
| 20 | Sin sesión (borrando el token como en 5.3), ir directamente a `http://localhost:8081/perfil` | La app redirige al inicio: el perfil no es accesible sin sesión. |

### 5.6 Comprobar los datos en la base de datos (opcional)

Para ver los usuarios guardados y comprobar que **las contraseñas están cifradas** (no se guardan tal cual):

**Con Docker:**

```bash
docker exec -it tuturno-db psql -U tuturno -d tuturno -c "SELECT id, email, nombre, telefono, rol, LEFT(password_hash, 20) AS password_cifrada FROM usuarios;"
```

**Con pgAdmin o DBeaver:** conectarse con los datos del apartado 2 y abrir la tabla `usuarios`.

La columna `password_hash` contiene textos como `$2a$10$...`: es la contraseña cifrada con **BCrypt**, que no se puede descifrar.

---

## 6. Probar la API directamente con Swagger

El backend tiene su documentación interactiva en:

**http://localhost:8080/swagger-ui.html**

Desde ahí se pueden probar los endpoints sin usar la app.

### Endpoints disponibles

| Método | Ruta | Necesita sesión | Qué hace |
| --- | --- | --- | --- |
| `GET` | `/health` | No | Comprueba que el backend y la base de datos funcionan. |
| `POST` | `/auth/registro` | No | Crea una cuenta. Responde `201`. |
| `POST` | `/auth/login` | No | Inicia sesión. Devuelve el **token** y los datos del usuario. |
| `GET` | `/usuarios/yo` | **Sí** | Devuelve los datos del usuario del token. |
| `PUT` | `/usuarios/yo` | **Sí** | Cambia el nombre y el teléfono del usuario del token. |

### Cómo probar un endpoint que necesita sesión

1. Abrir **`POST /auth/login`** → **Try it out** → pegar en el cuerpo:

   ```json
   {"email":"antonio@tuturno.com","password":"12345678"}
   ```

   → **Execute**. En la respuesta, copiar el valor de `token` (el texto largo que empieza por `eyJ`, **sin las comillas**).

2. Pulsar el botón **Authorize 🔓** (arriba a la derecha), pegar el token y pulsar **Authorize** → **Close**.

3. Ahora **`GET /usuarios/yo`** → **Try it out** → **Execute** devuelve `200` con los datos del usuario.

### Pruebas interesantes

| Prueba | Resultado esperado |
| --- | --- |
| `GET /usuarios/yo` **sin** token (Authorize → Logout) | `401` (no autorizado) |
| `GET /usuarios/yo` con un token modificado (cambiando una letra) | `401`: la firma del token ya no es válida |
| `POST /auth/registro` con `{"nombre":"","email":"x","password":"1","rol":"CLIENTE"}` | `400` con un error por cada campo |
| `POST /auth/registro` con un email ya registrado | `409` (conflicto) |
| `POST /auth/registro` con `"rol":"EMPLEADO"` | `400`: solo se puede registrar como cliente o profesional |
| `POST /auth/login` con contraseña incorrecta | `401` *"Email o contraseña incorrectos"* |
| `PUT /usuarios/yo` con `{"nombre":"Antonio","telefono":"abc"}` | `400` *"El teléfono no es válido"* |

Todos los errores de la API tienen el mismo formato JSON:

```json
{
  "status": 400,
  "mensaje": "Revisa los datos del formulario",
  "errores": {
    "email": "El email no tiene un formato válido"
  }
}
```

---

## 7. Apagar todo

1. **App:** en su terminal, pulsar `Ctrl + C`.
2. **Base de datos y backend**, desde la raíz del proyecto:

   ```bash
   docker compose down
   ```

   Esto apaga los dos contenedores **conservando los datos** para la próxima vez.

   Para **borrar también todos los datos** y empezar de cero:

   ```bash
   docker compose down -v
   ```

Para volver a arrancar otro día solo hace falta `docker compose up -d` (desde la raíz) y `npx expo start` + tecla `w` (en `app`). Ya no hay que repetir `npm install`, ni crear el `.env`, ni cargar los datos de prueba.

> 🔄 **Si se descarga una versión nueva del proyecto** (`git pull`), hay que volver a compilar el backend con `docker compose up -d --build`.

---

## 8. Solución de problemas

### Docker, base de datos y backend

| Problema | Causa | Solución |
| --- | --- | --- |
| `docker compose` da un error de conexión (`error during connect`, `Is the docker daemon running?`) | Docker Desktop no está abierto | Abrir Docker Desktop, esperar a que esté en verde y repetir. |
| Docker pide **WSL** o da error de virtualización | Docker Desktop en Windows necesita WSL 2 | Abrir PowerShell como administrador, ejecutar `wsl --update` y reiniciar el ordenador. |
| `port is already allocated` en el puerto **5434** | Otro programa usa ese puerto (por ejemplo, un PostgreSQL instalado configurado en ese puerto) | Parar ese programa (Windows: tecla Windows → *Servicios* → `postgresql-x64-…` → **Detener**) y repetir `docker compose up -d`. |
| `port is already allocated` en el puerto **8080** | Otro programa usa ese puerto (otro servidor, otro backend…) | Cerrar ese programa y repetir `docker compose up -d`. |
| `Conflict. The container name "/tuturno-db" is already in use` | Quedó un contenedor de una prueba anterior | `docker rm -f tuturno-db tuturno-backend` y repetir `docker compose up -d --build`. |
| El `--build` falla al descargar (`Could not transfer artifact`, `timeout`…) | Problema de conexión a internet durante la descarga | Repetir `docker compose up -d --build`; continúa donde se quedó. |
| `http://localhost:8080/health` no carga | El backend todavía está arrancando, o ha fallado | Esperar 20-30 segundos y recargar. Si sigue igual, ver el motivo con `docker logs tuturno-backend`. |
| En `docker ps` el backend aparece como `Restarting` | El backend falla al arrancar | Ver el error con `docker logs tuturno-backend`. |
| En `docker logs tuturno-backend` sale `password authentication failed for user "tuturno"` | La base de datos se creó en una prueba anterior con otra contraseña | `docker compose down -v` y después `docker compose up -d --build` (borra los datos de prueba). |

### App

| Problema | Causa | Solución |
| --- | --- | --- |
| *"Need to install the following packages: expo"* o `Cannot determine the project's Expo SDK version` | No se ha hecho `npm install` | Responder `n`, ejecutar `npm install` dentro de `app` y volver a arrancar. |
| La app dice *"No se puede conectar con el servidor"* | El backend está apagado, o la dirección del `.env` no es correcta | Comprobar que `http://localhost:8080/health` responde y que `app/.env` contiene `EXPO_PUBLIC_API_URL=http://localhost:8080`. Tras cambiar el `.env`, reiniciar con `npx expo start -c`. |
| En la consola del navegador (F12) aparece un error **CORS** | La app no está en el puerto 8081 | Cerrar las otras ventanas de Expo y arrancar de nuevo para que use el 8081. |
| La pantalla sale en blanco o con datos antiguos | Caché de Expo | Parar con `Ctrl + C` y arrancar con `npx expo start -c`. |
| Al iniciar sesión sale *"Email o contraseña incorrectos"* con un usuario de prueba | La base de datos está vacía (cada ordenador tiene la suya) | Cargar los datos de prueba (apartado 3) o crear una cuenta desde "Crear cuenta". |

### Mensajes que se pueden ignorar

- En la consola del navegador: *"Cannot record touch end without a touch start"*. Es un aviso de React Native en web al hacer clic con el ratón.
- En la consola del navegador: *"Unchecked runtime.lastError: Could not establish connection"*. Lo produce alguna extensión del navegador, no la app.

---

## 9. Resumen rápido

Para quien ya tenga instalado Git, Node.js y Docker Desktop (abierto):

```bash
# 1. Descargar
git clone https://github.com/16Antonio/ProyectoTuTurno.git
cd ProyectoTuTurno

# 2. Base de datos + backend (la primera vez tarda unos minutos)
docker compose up -d --build
#    Esperar a que http://localhost:8080/health responda {"status":"UP","database":"UP"}

# 3. Usuarios de prueba (opcional)
docker cp db/datos_prueba.sql tuturno-db:/tmp/datos_prueba.sql
docker exec tuturno-db psql -U tuturno -d tuturno -f /tmp/datos_prueba.sql

# 4. App
cd app
npm install
copy .env.example .env          # Windows  (macOS/Linux: cp .env.example .env)
npx expo start -c               # y pulsar la tecla "w"
```

| Qué | Dirección |
| --- | --- |
| App web | http://localhost:8081 |
| Comprobación del backend | http://localhost:8080/health |
| Documentación de la API (Swagger) | http://localhost:8080/swagger-ui.html |

| Usuario de prueba | Contraseña | Tipo |
| --- | --- | --- |
| `cliente@tuturno.com` | `12345678` | Cliente |
| `antonio@tuturno.com` | `12345678` | Profesional |

> 📱 **Recordatorio:** por ahora la app se prueba **solo en el navegador**. La versión Android llegará en próximos sprints.
