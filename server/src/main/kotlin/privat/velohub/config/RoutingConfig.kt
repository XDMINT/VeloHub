package privat.velohub.config

import org.springframework.context.annotation.Bean
import org.springframework.context.annotation.Configuration
import org.springframework.web.client.RestClient

@Configuration
class RoutingConfig(private val props: RoutingProperties) {

    @Bean
    fun orsRestClient(): RestClient = RestClient.builder()
        .baseUrl(props.baseUrl)
        .defaultHeader("Authorization", props.apiKey)
        .defaultHeader("Content-Type", "application/json")
        .build()
}

