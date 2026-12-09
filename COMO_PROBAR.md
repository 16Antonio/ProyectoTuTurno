# TuTurno · Guía para probar la aplicación desde cero

**Proyecto Intermodular · 2.º DAM · IES Belén**
**Autor:** Antonio Manuel Gámez Pérez
**Estado:** Sprint 2 (diciembre de 2026)

Esta guía explica, paso a paso, cómo descargar el proyecto, preparar la base de datos, arrancar el backend y la app, y probar todo lo que está hecho hasta ahora.

Se necesita tener instalado **Git**, **Java 21 o superior**, **Node.js** (versión LTS) y **Docker Desktop** (o, en su lugar, PostgreSQL). Maven no hace falta: el proyecto trae su propio Maven (`mvnw`).

> ⚠️ **Importante: de momento la app se prueba solo en la versión web (navegador).**
> La versión Android está en desarrollo y todavía no se puede probar. Todo lo de esta guía se hace en el navegador del ordenador.

---

## Índice

1. [Descargar el proyecto (git clone)](#1-descargar-el-proyecto-git-clone)
2. [Preparar la base de datos](#2-preparar-la-base-de-datos)
3. [Arrancar el backend](#3-arrancar-el-backend)
4. [Cargar los usuarios de prueba (opcional)](#4-cargar-los-usuarios-de-prueba-opcional)
5. [Arrancar la app web](#5-arrancar-la-app-web)
6. [Guion de pruebas](#6-guion-de-pruebas)
7. [Probar la API directamente con Swagger](#7-probar-la-api-directamente-con-swagger)
8. [Apagar todo](#8-apagar-todo)
9. [Solución de problemas](#9-solución-de-problemas)
10. [Resumen rápido](#10-resumen-rápido)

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
│   └── src/main/resources/
│       ├── application.yml       ← Configuración del backend
│       └── db/migration/         ← Migraciones Flyway (crean las tablas)
├── db/
│   ├── V1__esquema_inicial.sql   ← Esquema completo (copia de referencia)
│   └── datos_prueba.sql          ← Usuarios de prueba (solo desarrollo)
└── docker-compose.yml     ← Base de datos PostgreSQL con Docker
```

---

## 2. Preparar la base de datos

Hay dos opciones. **La A (Docker) es la recomendada** porque no hay que configurar nada.

### Opción A: con Docker (recomendada)

1. **Abrir Docker Desktop** y esperar a que termine de arrancar (el indicador de abajo a la izquierda debe estar en verde, *"Engine running"*).

2. Desde la **raíz del proyecto** (la carpeta `ProyectoTuTurno`), ejecutar:

   ```bash
   docker compose up -d
   ```

   La primera vez descarga la imagen de PostgreSQL 17, así que puede tardar uno o dos minutos.

3. Comprobar que está en marcha:

   ```bash
   docker ps
   ```

   Debe aparecer un contenedor llamado **`tuturno-db`** con el estado `Up` y el puerto `0.0.0.0:5434->5432/tcp`.

Esto crea automáticamente:

| Dato | Valor |
| --- | --- |
| Servidor | `localhost` |
| Puerto | `5434` |
| Base de datos | `tuturno` |
| Usuario | `tuturno` |
| Contraseña | `tuturno` |

Son exactamente los valores que el backend usa por defecto, así que **no hay que crear ningún archivo `.env` en la raíz** ni configurar nada más.

> ℹ️ Se usa el puerto **5434** (y no el 5432 habitual de PostgreSQL) para no chocar con un PostgreSQL que ya esté instalado en el ordenador.

Ya se puede pasar al [apartado 3](#3-arrancar-el-backend).

---

### Opción B: con PostgreSQL instalado en el ordenador

Solo si no se quiere o no se puede usar Docker.

**1. Crear el usuario y la base de datos.** Entrar en PostgreSQL como administrador (usuario `postgres`), con **pgAdmin** (*Query Tool*) o con `psql`, y ejecutar:

```sql
CREATE USER tuturno WITH PASSWORD 'tuturno';
CREATE DATABASE tuturno OWNER tuturno;
```

Si el usuario ya existía con otra contraseña:

```sql
ALTER USER tuturno WITH PASSWORD 'tuturno';
```

**2. El puerto.** Un PostgreSQL instalado normalmente escucha en el puerto **5432**, pero el backend lo busca por defecto en el **5434**. Hay dos soluciones (elegir una):

- **Indicar el puerto al arrancar el backend** con la variable de entorno `DB_URL` (se explica en el [apartado 3](#3-arrancar-el-backend), paso 3).
- O cambiar el puerto de PostgreSQL a 5434 en su archivo `postgresql.conf` (línea `port = 5434`) y reiniciar el servicio.

**3. Extensión necesaria.** El esquema usa la extensión `btree_gist` (impide citas solapadas), que viene incluida con PostgreSQL. La migración la activa sola. Como el usuario `tuturno` no es administrador, si al arrancar el backend aparece un error de permisos al crear la extensión, hay que activarla una vez como `postgres`, conectado a la base de datos `tuturno`:

```sql
CREATE EXTENSION IF NOT EXISTS btree_gist;
```

---

## 3. Arrancar el backend

1. **Abrir una terminal nueva** (esta terminal se queda ocupada mientras el backend está encendido) y entrar en la carpeta del backend:

   ```bash
   cd backend
   ```

2. **Arrancar el backend:**

   En **Windows (PowerShell)**:

   ```powershell
   .\mvnw spring-boot:run
   ```

   En **macOS o Linux**:

   ```bash
   chmod +x mvnw      # solo la primera vez
   ./mvnw spring-boot:run
   ```

3. **Solo si se usa la opción B con PostgreSQL en el puerto 5432**, arrancar así en lugar del paso 2:

   ```powershell
   # Windows (PowerShell)
   $env:DB_URL="jdbc:postgresql://localhost:5432/tuturno"; .\mvnw spring-boot:run
   ```

   ```bash
   # macOS / Linux
   DB_URL=jdbc:postgresql://localhost:5432/tuturno ./mvnw spring-boot:run
   ```

4. **Esperar.** La primera vez tarda varios minutos, porque Maven descarga todas las librerías. Las siguientes veces arranca en unos segundos.

   El backend está listo cuando en la terminal aparece una línea como:

   ```
   Started BackendApplication in 4.2 seconds
   ```

   La primera vez también aparecerá que **Flyway ha creado las tablas**:

   ```
   Migrating schema "public" to version "1 - init"
   Migrating schema "public" to version "2 - esquema inicial"
   ```

   > Pueden salir algunos avisos `WARNING` (por ejemplo, de Lombok o de `sun.misc.Unsafe`). Son normales y no afectan.

5. **Comprobar que funciona.** Abrir en el navegador:

   **http://localhost:8080/health**

   Debe responder:

   ```json
   {"status":"UP","database":"UP"}
   ```

   - `status: UP` → el backend está encendido.
   - `database: UP` → el backend está conectado a PostgreSQL.

Dejar esta terminal abierta.

---

## 4. Cargar los usuarios de prueba (opcional)

La base de datos empieza **vacía**. Hay dos formas de tener usuarios:

- **Crearlos desde la propia app** con la pantalla "Crear cuenta" (se explica en el guion de pruebas). No hace falta nada más.
- **Cargar dos usuarios ya preparados** con el script `db/datos_prueba.sql`, como se explica aquí.

Usuarios que crea el script (la contraseña de los dos es **`12345678`**):

| Email | Contraseña | Tipo de cuenta |
| --- | --- | --- |
| `cliente@tuturno.com` | `12345678` | Cliente |
| `antonio@tuturno.com` | `12345678` | Profesional |

> ⚠️ El script se ejecuta **después de haber arrancado el backend al menos una vez**, porque es el backend quien crea las tablas.

**Con Docker (opción A)**, desde la raíz del proyecto, en una terminal nueva (vale en Windows, macOS y Linux):

```bash
docker cp db/datos_prueba.sql tuturno-db:/tmp/datos_prueba.sql
docker exec tuturno-db psql -U tuturno -d tuturno -f /tmp/datos_prueba.sql
```

Debe responder `INSERT 0 2` (2 usuarios creados). Si responde `INSERT 0 0`, es que ya estaban creados: no pasa nada, el script se puede ejecutar varias veces sin problema.

**Con PostgreSQL instalado (opción B)**: abrir pgAdmin o DBeaver, conectarse a la base de datos `tuturno` (puerto, usuario y contraseña del apartado 2), abrir una ventana de consulta, pegar el contenido de `db/datos_prueba.sql` y ejecutarlo.

---

## 5. Arrancar la app web

1. **Abrir otra terminal nueva** (la del backend debe seguir abierta) y entrar en la carpeta de la app:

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

## 6. Guion de pruebas

Con las tres piezas encendidas (base de datos, backend y app), estas son las pruebas recomendadas. Entre paréntesis aparece lo que **debe ocurrir**.

> 💡 Para ver la app como en un móvil, se puede pulsar **F12** en el navegador y activar la vista de dispositivo móvil (icono del móvil, o `Ctrl + Shift + M`). El diseño se adapta: en el ordenador los formularios aparecen centrados y en el móvil ocupan todo el ancho.

### 6.1 Registro

En el inicio, pulsar **"Crear cuenta"**.

| # | Qué hacer | Qué debe pasar |
| --- | --- | --- |
| 1 | Escribir contraseñas distintas en "Contraseña" y "Repite la contraseña" y pulsar **Crear cuenta** | Aparece en rojo *"Las contraseñas no coinciden"* (se comprueba en la propia app, sin llamar al backend). |
| 2 | Dejar el nombre y el email vacíos, con las dos contraseñas iguales, y pulsar **Crear cuenta** | Arriba aparece *"Revisa los datos del formulario"* y, debajo de cada campo, su error en rojo (*"El nombre es obligatorio"*, *"El email es obligatorio"*). |
| 3 | Poner un email sin formato válido (por ejemplo `hola`) o una contraseña de menos de 8 caracteres | Error en rojo debajo del campo correspondiente. |
| 4 | Usar un email que ya existe (por ejemplo `antonio@tuturno.com`, si se cargaron los datos de prueba) | Aparece *"Ya existe una cuenta con ese email"*. |
| 5 | Elegir **"Soy profesional"**, rellenar todo bien con un email nuevo y pulsar **Crear cuenta** | Se crea la cuenta, **se inicia sesión automáticamente** y el inicio muestra *"Hola, [nombre] 👋 · Has entrado como profesional"*. |

### 6.2 Mantener la sesión

| # | Qué hacer | Qué debe pasar |
| --- | --- | --- |
| 6 | Con la sesión iniciada, **recargar la página** (F5) | Sigue saludando: la sesión se mantiene. |
| 7 | **Cerrar la pestaña** y volver a abrir `http://localhost:8081` | Sigue saludando. La sesión dura 7 días. |

> El token de la sesión se guarda en el navegador. Se puede ver en **F12 → Application → Local Storage → `http://localhost:8081`** con el nombre `tuturno_token`.

### 6.3 Inicio de sesión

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

### 6.4 Token no válido

| # | Qué hacer | Qué debe pasar |
| --- | --- | --- |
| 13 | En **F12 → Application → Local Storage**, cambiar el valor de `tuturno_token` por cualquier texto (por ejemplo `hola`) y recargar | La app detecta que el token no es válido, lo borra y vuelve a mostrar "Iniciar sesión" y "Crear cuenta". |

### 6.5 Editar perfil

Con la sesión iniciada, en el inicio pulsar **"Mi perfil"**.

| # | Qué hacer | Qué debe pasar |
| --- | --- | --- |
| 14 | Abrir la pantalla | Aparecen en gris el **email** y el **tipo de cuenta** (no se pueden cambiar) y, debajo, el **nombre** y el **teléfono** ya rellenos. |
| 15 | Escribir `abc` en el teléfono y pulsar **Guardar cambios** | Error en rojo: *"El teléfono no es válido (ej. 612 345 678)"*. |
| 16 | Borrar el nombre y guardar | Error: *"El nombre es obligatorio"*. |
| 17 | Poner un nombre nuevo y un teléfono válido (`612 345 678` o `+34 612 345 678`) y guardar | Mensaje verde *"Datos guardados"*. |
| 18 | Recargar la página (F5) | Los datos nuevos siguen ahí (están guardados en la base de datos). |
| 19 | Pulsar **"Volver al inicio"** | El saludo ya muestra el **nombre nuevo**. |
| 20 | Sin sesión (borrando el token como en 6.3), ir directamente a `http://localhost:8081/perfil` | La app redirige al inicio: el perfil no es accesible sin sesión. |

### 6.6 Comprobar los datos en la base de datos (opcional)

Para ver los usuarios guardados y comprobar que **las contraseñas están cifradas** (no se guardan tal cual):

**Con Docker:**

```bash
docker exec -it tuturno-db psql -U tuturno -d tuturno -c "SELECT id, email, nombre, telefono, rol, LEFT(password_hash, 20) AS password_cifrada FROM usuarios;"
```

**Con pgAdmin o DBeaver:** conectarse con los datos del apartado 2 y abrir la tabla `usuarios`.

La columna `password_hash` contiene textos como `$2a$10$...`: es la contraseña cifrada con **BCrypt**, que no se puede descifrar.

---

## 7. Probar la API directamente con Swagger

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

## 8. Apagar todo

1. **App:** en su terminal, pulsar `Ctrl + C`.
2. **Backend:** en su terminal, pulsar `Ctrl + C`.
3. **Base de datos (Docker)**, desde la raíz del proyecto:

   ```bash
   docker compose down
   ```

   Esto apaga PostgreSQL **conservando los datos** para la próxima vez.

   Para **borrar también todos los datos** y empezar de cero:

   ```bash
   docker compose down -v
   ```

Para volver a arrancar otro día solo hace falta: `docker compose up -d` → `.\mvnw spring-boot:run` (en `backend`) → `npx expo start` + tecla `w` (en `app`). Ya no hay que repetir `npm install`, ni crear el `.env`, ni cargar los datos de prueba.

---

## 9. Solución de problemas

### Base de datos

| Problema | Causa | Solución |
| --- | --- | --- |
| `docker compose up -d` da error de conexión con Docker | Docker Desktop no está abierto | Abrir Docker Desktop, esperar a que esté en verde y repetir. |
| Error `port is already allocated` en el puerto 5434 | Otro programa usa ese puerto | Cerrar ese programa, o cambiar `"5434:5432"` por otro puerto libre en `docker-compose.yml` y arrancar el backend con `DB_URL` apuntando a ese puerto (como en el apartado 3, paso 3). |

### Backend

| Problema | Causa | Solución |
| --- | --- | --- |
| `la autentificación password falló para el usuario «tuturno»` (o *password authentication failed*) | El backend se conecta a un PostgreSQL con otro usuario o contraseña | **Docker:** si el contenedor se creó antes con otra contraseña, recrearlo con `docker compose down -v` y `docker compose up -d`. **PostgreSQL instalado:** ejecutar el `ALTER USER` del apartado 2.B. |
| `Connection refused` o `Unable to obtain connection from database` | La base de datos no está encendida o está en otro puerto | Comprobar `docker ps`. Con PostgreSQL instalado, revisar el puerto (apartado 2.B, punto 2). |
| `release version 21 not supported` o error de versión de Java | La versión de Java es anterior a la 21 | Instalar Java 21 o superior y comprobar con `java -version`. |
| `Port 8080 was already in use` | Otro programa usa el puerto 8080 (por ejemplo, otro backend abierto) | Cerrar ese programa y volver a arrancar. |
| macOS/Linux: `permission denied: ./mvnw` | Falta el permiso de ejecución | `chmod +x mvnw` |
| Error al crear la extensión `btree_gist` (solo opción B) | El usuario `tuturno` no puede crear extensiones | Ejecutar `CREATE EXTENSION IF NOT EXISTS btree_gist;` como `postgres` en la base de datos `tuturno` y volver a arrancar. |

### App

| Problema | Causa | Solución |
| --- | --- | --- |
| *"Need to install the following packages: expo"* o `Cannot determine the project's Expo SDK version` | No se ha hecho `npm install` | Responder `n`, ejecutar `npm install` dentro de `app` y volver a arrancar. |
| La app dice *"No se puede conectar con el servidor"* | El backend está apagado, o la dirección del `.env` no es correcta | Comprobar que `http://localhost:8080/health` responde y que `app/.env` contiene `EXPO_PUBLIC_API_URL=http://localhost:8080`. Tras cambiar el `.env`, reiniciar con `npx expo start -c`. |
| En la consola del navegador (F12) aparece un error **CORS** | La app no está en el puerto 8081 | Cerrar las otras ventanas de Expo y arrancar de nuevo para que use el 8081. |
| La pantalla sale en blanco o con datos antiguos | Caché de Expo | Parar con `Ctrl + C` y arrancar con `npx expo start -c`. |
| Al iniciar sesión sale *"Email o contraseña incorrectos"* con un usuario de prueba | La base de datos está vacía (cada ordenador tiene la suya) | Cargar los datos de prueba (apartado 4) o crear una cuenta desde "Crear cuenta". |

### Mensajes que se pueden ignorar

- En la consola del navegador: *"Cannot record touch end without a touch start"*. Es un aviso de React Native en web al hacer clic con el ratón.
- En la consola del navegador: *"Unchecked runtime.lastError: Could not establish connection"*. Lo produce alguna extensión del navegador, no la app.
- En el arranque del backend: avisos `WARNING` de `sun.misc.Unsafe` (Lombok).

---

## 10. Resumen rápido

Para quien ya tenga todo instalado (Git, Java 21+, Node.js y Docker Desktop abierto):

```bash
# 1. Descargar
git clone https://github.com/16Antonio/ProyectoTuTurno.git
cd ProyectoTuTurno

# 2. Base de datos
docker compose up -d

# 3. Backend (terminal 1) — esperar a "Started BackendApplication"
cd backend
.\mvnw spring-boot:run          # Windows
# ./mvnw spring-boot:run        # macOS / Linux

# 4. Usuarios de prueba (terminal nueva, desde la raíz; opcional)
docker cp db/datos_prueba.sql tuturno-db:/tmp/datos_prueba.sql
docker exec tuturno-db psql -U tuturno -d tuturno -f /tmp/datos_prueba.sql

# 5. App (terminal 2)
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
