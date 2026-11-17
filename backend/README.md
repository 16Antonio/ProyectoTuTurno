# TuTurno · Backend

Java 21 · Spring Boot 4 · PostgreSQL 17 · Flyway · Spring Security · Swagger (springdoc)

## Arrancar en local

1. Levanta PostgreSQL desde la raíz del repo:
   ```bash
   docker compose up -d
   ```
2. Arranca el backend:
   ```bash
   cd backend
   ./mvnw spring-boot:run      (en Windows: mvnw.cmd spring-boot:run)
   ```
3. Comprueba:
   - http://localhost:8080/health → `{"status":"UP","database":"UP"}`
   - http://localhost:8080/swagger-ui.html

## Variables de entorno

| Variable | Por defecto |
|---|---|
| `DB_URL` | `jdbc:postgresql://localhost:5432/tuturno` |
| `DB_USER` | `tuturno` |
| `DB_PASSWORD` | `tuturno` |
| `PORT` | `8080` |
| `CORS_ORIGINS` | `http://localhost:8081` |

Las migraciones van en `src/main/resources/db/migration` (`V2__descripcion.sql`, ...).
