package privat.velohub

import org.springframework.boot.autoconfigure.SpringBootApplication
import org.springframework.boot.runApplication

@SpringBootApplication
class VeloHubApplication

fun main(args: Array<String>) {
    runApplication<VeloHubApplication>(*args)
}
