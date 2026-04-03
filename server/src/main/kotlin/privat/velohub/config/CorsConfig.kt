package privat.velohub.config

import org.springframework.beans.factory.annotation.Value
import org.springframework.context.annotation.Configuration
import org.springframework.web.servlet.config.annotation.CorsRegistry
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer

/**
 * CORS-Konfiguration für die VeloHub API.
 *
 * Erlaubt dem React-Frontend (Vite Dev-Server / Docker nginx) den Zugriff auf alle /api/...-Routen.
 * Erlaubte Origins werden via Property konfiguriert, damit lokale Entwicklung (Port 5173)
 * und Docker-Betrieb (Port 3000) ohne Code-Änderung funktionieren.
 *
 * Konfiguration:
 *   - Lokal:  velohub.cors.allowed-origins=http://localhost:5173 (application.properties)
 *   - Docker: VELOHUB_CORS_ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000
 */
@Configuration
class CorsConfig(
    @Value("\${velohub.cors.allowed-origins:http://localhost:5173}")
    private val allowedOriginsRaw: String
) : WebMvcConfigurer {

    override fun addCorsMappings(registry: CorsRegistry) {
        val origins = allowedOriginsRaw
            .split(",")
            .map { it.trim() }
            .filter { it.isNotBlank() }
            .toTypedArray()

        registry.addMapping("/api/**")
            .allowedOrigins(*origins)
            .allowedMethods("GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS")
            .allowedHeaders("*")
            .allowCredentials(false)
            .maxAge(3600)
    }
}


