package privat.velohub.config

import org.springframework.boot.context.properties.ConfigurationProperties
import org.springframework.stereotype.Component

@Component
@ConfigurationProperties(prefix = "velohub.routing")
class RoutingProperties {
    var baseUrl: String = "https://api.openrouteservice.org"
    var apiKey: String = ""
}

