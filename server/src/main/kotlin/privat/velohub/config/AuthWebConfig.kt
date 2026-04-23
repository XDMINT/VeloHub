package privat.velohub.config

import org.springframework.context.annotation.Configuration
import org.springframework.web.servlet.config.annotation.InterceptorRegistry
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer
import privat.velohub.security.JwtAuthInterceptor

@Configuration
class AuthWebConfig(
    private val jwtAuthInterceptor: JwtAuthInterceptor
) : WebMvcConfigurer {

    override fun addInterceptors(registry: InterceptorRegistry) {
        registry.addInterceptor(jwtAuthInterceptor)
    }
}

