# ---- Stage 1: Build ----
FROM eclipse-temurin:21-jdk-alpine AS builder

WORKDIR /app

# Gradle Wrapper zuerst kopieren (besseres Layer-Caching)
COPY gradlew .
COPY gradle gradle
COPY build.gradle.kts .
COPY settings.gradle.kts .

# Abhängigkeiten vorab herunterladen (Cache-Schicht)
RUN chmod +x gradlew && ./gradlew dependencies --no-daemon -q || true

# Quellcode kopieren und bauen
COPY src src
RUN ./gradlew bootJar --no-daemon -x test

# ---- Stage 2: Runtime ----
FROM eclipse-temurin:21-jre-alpine

WORKDIR /app

# Non-root User für Sicherheit
RUN addgroup -S velohub && adduser -S velohub -G velohub
USER velohub

COPY --from=builder /app/build/libs/*.jar app.jar

EXPOSE 8080

ENTRYPOINT ["java", "-jar", "app.jar"]

