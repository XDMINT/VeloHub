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
        jdbcTemplate.execute(
            """
            INSERT INTO user_accounts(id, created_at, last_active_at)
            VALUES ('00000000-0000-0000-0000-000000000000', now(), now())
            ON CONFLICT (id) DO NOTHING
            """.trimIndent()
        )
        jdbcTemplate.execute("ALTER TABLE trips ALTER COLUMN owner_id SET NOT NULL")
        jdbcTemplate.execute("CREATE INDEX IF NOT EXISTS idx_trips_owner_id ON trips(owner_id)")
        jdbcTemplate.execute(
            """
            CREATE TABLE IF NOT EXISTS auth_refresh_tokens (
                id uuid PRIMARY KEY,
                user_id uuid NOT NULL,
                token_hash varchar(128) NOT NULL,
                expires_at timestamp with time zone NOT NULL,
                created_at timestamp with time zone NOT NULL,
                last_used_at timestamp with time zone NOT NULL,
                revoked_at timestamp with time zone
            )
            """.trimIndent()
        )
        jdbcTemplate.execute(
            "CREATE UNIQUE INDEX IF NOT EXISTS uq_auth_refresh_tokens_token_hash ON auth_refresh_tokens(token_hash)"
        )
        jdbcTemplate.execute(
            "CREATE INDEX IF NOT EXISTS idx_auth_refresh_tokens_user_id ON auth_refresh_tokens(user_id)"
        )
        jdbcTemplate.execute(
            "CREATE INDEX IF NOT EXISTS idx_auth_refresh_tokens_expires_at ON auth_refresh_tokens(expires_at)"
        )
        jdbcTemplate.execute(
            """
            CREATE UNIQUE INDEX IF NOT EXISTS uq_user_accounts_email_lower
            ON user_accounts (lower(email))
            WHERE email IS NOT NULL
            """.trimIndent()
        )
        jdbcTemplate.execute(
            """
            DO $$
            BEGIN
                IF NOT EXISTS (
                    SELECT 1
                    FROM pg_constraint
                    WHERE conname = 'fk_trips_owner_id_cascade'
                ) THEN
                    ALTER TABLE trips
                        ADD CONSTRAINT fk_trips_owner_id_cascade
                        FOREIGN KEY (owner_id)
                        REFERENCES user_accounts(id)
                        ON DELETE CASCADE;
                END IF;

                IF NOT EXISTS (
                    SELECT 1 FROM pg_constraint WHERE conname = 'fk_auth_refresh_tokens_user_id_cascade'
                ) THEN
                    ALTER TABLE auth_refresh_tokens
                        ADD CONSTRAINT fk_auth_refresh_tokens_user_id_cascade
                        FOREIGN KEY (user_id)
                        REFERENCES user_accounts(id)
                        ON DELETE CASCADE;
                END IF;

                IF NOT EXISTS (
                    SELECT 1 FROM pg_constraint WHERE conname = 'fk_base_camps_trip_id_cascade'
                ) THEN
                    ALTER TABLE base_camps
                        ADD CONSTRAINT fk_base_camps_trip_id_cascade
                        FOREIGN KEY (trip_id)
                        REFERENCES trips(id)
                        ON DELETE CASCADE;
                END IF;

                IF NOT EXISTS (
                    SELECT 1 FROM pg_constraint WHERE conname = 'fk_transfers_trip_id_cascade'
                ) THEN
                    ALTER TABLE transfers
                        ADD CONSTRAINT fk_transfers_trip_id_cascade
                        FOREIGN KEY (trip_id)
                        REFERENCES trips(id)
                        ON DELETE CASCADE;
                END IF;

                IF NOT EXISTS (
                    SELECT 1 FROM pg_constraint WHERE conname = 'fk_accommodations_base_camp_id_cascade'
                ) THEN
                    ALTER TABLE accommodations
                        ADD CONSTRAINT fk_accommodations_base_camp_id_cascade
                        FOREIGN KEY (base_camp_id)
                        REFERENCES base_camps(id)
                        ON DELETE CASCADE;
                END IF;

                IF NOT EXISTS (
                    SELECT 1 FROM pg_constraint WHERE conname = 'fk_cycling_routes_base_camp_id_cascade'
                ) THEN
                    ALTER TABLE cycling_routes
                        ADD CONSTRAINT fk_cycling_routes_base_camp_id_cascade
                        FOREIGN KEY (base_camp_id)
                        REFERENCES base_camps(id)
                        ON DELETE CASCADE;
                END IF;
            END $$;
            """.trimIndent()
        )
        log.info("Schema migration ensured trips.owner_id and user/email auth constraints")
    }
}


