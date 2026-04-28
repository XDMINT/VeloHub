package privat.velohub.config

import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder
import org.springframework.security.crypto.password.PasswordEncoder

@Configuration
class SecurityBeansConfig {

    @Bean
    fun passwordEncoder(authProperties: AuthProperties): PasswordEncoder =
        BCryptPasswordEncoder(authProperties.bcryptStrength)
}

