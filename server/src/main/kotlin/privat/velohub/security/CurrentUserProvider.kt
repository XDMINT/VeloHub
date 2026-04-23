package privat.velohub.security

import org.springframework.http.HttpStatus
import org.springframework.stereotype.Component
import org.springframework.web.context.request.RequestContextHolder
import org.springframework.web.context.request.ServletRequestAttributes
import org.springframework.web.server.ResponseStatusException
import java.util.UUID

@Component
class CurrentUserProvider {

    fun getUserIdOrThrow(): UUID {
        val attributes = RequestContextHolder.getRequestAttributes() as? ServletRequestAttributes
            ?: throw ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentifizierung erforderlich")

        val value = attributes.request.getAttribute(AuthContext.USER_ID_REQUEST_ATTRIBUTE)
            ?: throw ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentifizierung erforderlich")

        return value as? UUID
            ?: throw ResponseStatusException(HttpStatus.UNAUTHORIZED, "Ungueltige Authentifizierung")
    }
}

