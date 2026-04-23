package privat.velohub.config

import jakarta.annotation.PostConstruct
import org.slf4j.LoggerFactory
import org.springframework.jdbc.core.JdbcTemplate
import org.springframework.stereotype.Component

@Component
class SchemaMigrationRunner(
    private val jdbcTemplate: JdbcTemplate
) {
    private val log = LoggerFactory.getLogger(SchemaMigrationRunner::class.java)

    @PostConstruct
    fun migrate() {
        // Defensive startup migration for existing databases where Hibernate did not add owner_id.
        jdbcTemplate.execute("ALTER TABLE trips ADD COLUMN IF NOT EXISTS owner_id uuid")
        jdbcTemplate.execute(
            "UPDATE trips SET owner_id = '00000000-0000-0000-0000-000000000000' WHERE owner_id IS NULL"
        )
        jdbcTemplate.execute("ALTER TABLE trips ALTER COLUMN owner_id SET NOT NULL")
        jdbcTemplate.execute("CREATE INDEX IF NOT EXISTS idx_trips_owner_id ON trips(owner_id)")
        log.info("Schema migration ensured trips.owner_id exists and is indexed")
    }
}


