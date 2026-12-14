# =====================================================================
# TuTurno · Backend en Docker
# Permite arrancar el backend SIN tener Java ni Maven instalados:
# la "caja" ya trae Java 21 dentro.
# =====================================================================

# ---------- Etapa 1: compilar (caja con Maven + Java 21) ----------
FROM maven:3.9-eclipse-temurin-21 AS compilar
WORKDIR /app

# Primero solo el pom.xml: así las librerías se descargan una vez
# y Docker las reutiliza aunque cambie el código.
COPY pom.xml .
RUN mvn -q dependency:go-offline

# Después el código, y se genera el .jar
COPY src ./src
RUN mvn -q package -DskipTests

# ---------- Etapa 2: ejecutar (caja pequeña, solo con Java 21) ----------
FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=compilar /app/target/*.jar app.jar

EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
