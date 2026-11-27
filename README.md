# TuTurno

Aplicación de reservas de citas para pequeños comercios (peluquerías, barberías, fisioterapia, estética…), inspirada en Booksy.

Proyecto Intermodular · 2º DAM · IES Belén · Antonio Manuel Gámez Pérez

## Tecnologías

| Parte | Tecnología |
| --- | --- |
| App | Expo (React Native), JavaScript |
| Backend | Java 21, Spring Boot 4, Maven |
| Base de datos | PostgreSQL 17, migraciones con Flyway |
| Documentación de la API | Swagger (springdoc-openapi) |

## Estructura del repositorio

```
TuTurno/
├── app/                 App móvil y web (Expo)
├── backend/             API REST (Spring Boot)
├── docs/                Documentación del proyecto
└── docker-compose.yml   Base de datos PostgreSQL para desarrollo
```

## Requisitos

Instala esto antes de empezar:

- [Git](https://git-scm.com/)
- [Java 21](https://adoptium.net/) o superior
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (debe estar abierto)
- [Node.js](https://nodejs.org/) LTS
- La app **Expo Go** en el móvil (Google Play o App Store), si quieres probarla en el móvil

No hace falta instalar Maven ni PostgreSQL: el proyecto trae Maven incluido y la base de datos se arranca con Docker.

## Puesta en marcha

Abre una terminal para la base de datos y el backend, y otra para la app.

### 1. Clonar el repositorio

```bash
git clone https://github.com/USUARIO/TuTurno.git
cd TuTurno
```

### 2. Arrancar la base de datos

Desde la raíz del proyecto:

```bash
docker compose up -d
```

Comprueba que está en marcha con `docker ps`: debe aparecer el contenedor `tuturno-postgres`. La primera vez tarda unos segundos en crear la base de datos.

### 3. Arrancar el backend

```bash
cd backend
```

En Windows (PowerShell):

```powershell
.\mvnw spring-boot:run
```

En macOS o Linux:

```bash
./mvnw spring-boot:run
```

La primera vez tarda varios minutos porque descarga las dependencias. Está listo cuando aparece `Started BackendApplication`. Al arrancar, Flyway crea automáticamente todas las tablas.

Para comprobar que funciona, abre en el navegador:

- http://localhost:8080/health → debe responder `{"status":"OK","database":"UP"}`
- http://localhost:8080/swagger-ui.html → documentación de la API

Deja esta terminal abierta mientras uses la app.

### 4. Configurar la app

En **otra terminal**, desde la raíz del proyecto:

```bash
cd app
npm install
```

Crea el archivo `.env` a partir de la plantilla:

```bash
# Windows (PowerShell)
Copy-Item .env.example .env

# macOS o Linux
cp .env.example .env
```

Abre `app/.env` y elige la URL del backend según dónde vayas a ver la app:

- **En el navegador del mismo ordenador:** déjalo como está.
  ```
  EXPO_PUBLIC_API_URL=http://localhost:8080
  ```
- **En el móvil con Expo Go:** pon la IP de tu ordenador en la red local. Desde el móvil, `localhost` es el propio móvil, no el ordenador.
  ```
  EXPO_PUBLIC_API_URL=http://192.168.1.35:8080
  ```
  La IP se consulta con `ipconfig` en Windows (línea "Dirección IPv4") o con `ifconfig` / `ip a` en macOS y Linux.

### 5. Arrancar la app

**En el navegador:**

```bash
npx expo start --web
```

Se abre en http://localhost:8081.

**En el móvil:**

```bash
npx expo start
```

1. Conecta el móvil a la **misma red Wi-Fi** que el ordenador.
2. Abre **Expo Go** y escanea el código QR que aparece en la terminal. En iPhone, escanéalo con la cámara.

Si el móvil no consigue conectar (redes con restricciones o firewall), usa:

```bash
npx expo start --tunnel
```

Si cambias el archivo `.env`, reinicia la app limpiando la caché: `npx expo start -c`.

## Parar todo

- Backend y app: `Ctrl + C` en sus terminales.
- Base de datos: `docker compose down` desde la raíz. Los datos se conservan.
- Para borrar también los datos y empezar de cero: `docker compose down -v`.

## Problemas frecuentes

| Problema | Solución |
| --- | --- |
| `Connection refused` al arrancar el backend | La base de datos no está en marcha. Abre Docker Desktop y ejecuta `docker compose up -d` desde la raíz |
| `port is already allocated` al arrancar Docker | Otro programa usa el puerto 5434. Cámbialo en `docker-compose.yml` y en `backend/src/main/resources/application.yml` |
| La app en el móvil dice que no puede conectar con el backend | Revisa que `app/.env` tiene la IP del ordenador, no `localhost`, y que el firewall permite conexiones al puerto 8080 en redes privadas |
| Expo Go no abre el proyecto | Actualiza Expo Go a la última versión desde la tienda |

## Documentación

- [`docs/`](docs/) — documentación del proyecto
- Esquema de la base de datos: `backend/src/main/resources/db/migration/V1__esquema_inicial.sql`