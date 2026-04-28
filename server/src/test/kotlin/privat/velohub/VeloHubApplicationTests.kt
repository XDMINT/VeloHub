package privat.velohub

import org.junit.jupiter.api.Test
import org.junit.jupiter.api.assertDoesNotThrow

class VeloHubApplicationTests {

    @Test
    fun applicationClassCanBeCreatedWithoutSpringContext() {
        assertDoesNotThrow { VeloHubApplication() }
    }

}
