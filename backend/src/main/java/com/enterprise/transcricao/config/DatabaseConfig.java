package com.enterprise.transcricao.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Primary;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.jdbc.DataSourceBuilder;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;
import org.springframework.transaction.annotation.EnableTransactionManagement;

import javax.sql.DataSource;
import com.zaxxer.hikari.HikariConfig;
import com.zaxxer.hikari.HikariDataSource;

@Configuration
@EnableJpaRepositories(basePackages = "com.enterprise.transcricao.repository")
@EnableJpaAuditing
@EnableTransactionManagement
public class DatabaseConfig {

    @Value("${spring.datasource.url}")
    private String jdbcUrl;

    @Value("${spring.datasource.username}")
    private String username;

    @Value("${spring.datasource.password}")
    private String password;

    @Value("${spring.datasource.driver-class-name}")
    private String driverClassName;

    @Bean
    @Primary
    @ConfigurationProperties(prefix = "spring.datasource.hikari")
    public DataSource dataSource() {
        HikariConfig config = new HikariConfig();
        
        // Configurações básicas
        config.setJdbcUrl(jdbcUrl);
        config.setUsername(username);
        config.setPassword(password);
        config.setDriverClassName(driverClassName);
        
        // Configurações do pool de conexões
        config.setMaximumPoolSize(20);
        config.setMinimumIdle(5);
        config.setIdleTimeout(300000); // 5 minutos
        config.setConnectionTimeout(20000); // 20 segundos
        config.setMaxLifetime(1200000); // 20 minutos
        config.setLeakDetectionThreshold(60000); // 1 minuto
        
        // Configurações específicas do PostgreSQL
        config.addDataSourceProperty("cachePrepStmts", "true");
        config.addDataSourceProperty("prepStmtCacheSize", "250");
        config.addDataSourceProperty("prepStmtCacheSqlLimit", "2048");
        config.addDataSourceProperty("useServerPrepStmts", "true");
        config.addDataSourceProperty("rewriteBatchedStatements", "true");
        config.addDataSourceProperty("cacheResultSetMetadata", "true");
        config.addDataSourceProperty("cacheServerConfiguration", "true");
        config.addDataSourceProperty("elideSetAutoCommits", "true");
        config.addDataSourceProperty("maintainTimeStats", "false");
        
        // Nome do pool
        config.setPoolName("TranscricaoHikariCP");
        
        // Query de validação
        config.setConnectionTestQuery("SELECT 1");
        
        return new HikariDataSource(config);
    }

    // Configurações específicas do banco
    public static class DatabaseConstants {
        public static final String SCHEMA_NAME = "public";
        
        // Nomes das tabelas
        public static final String TABLE_REUNIOES = "reunioes";
        public static final String TABLE_TRANSCRICOES = "transcricoes";
        public static final String TABLE_RELATORIOS_FURPS = "relatorios_furps";
        public static final String TABLE_PARTICIPANTES = "participantes";
        
        // Sequências
        public static final String SEQ_REUNIOES = "reunioes_seq";
        public static final String SEQ_TRANSCRICOES = "transcricoes_seq";
        public static final String SEQ_RELATORIOS = "relatorios_furps_seq";
        public static final String SEQ_PARTICIPANTES = "participantes_seq";
        
        // Índices recomendados
        public static final String[] RECOMMENDED_INDEXES = {
            "CREATE INDEX IF NOT EXISTS idx_reunioes_data_reuniao ON reunioes(data_reuniao)",
            "CREATE INDEX IF NOT EXISTS idx_reunioes_status_transcricao ON reunioes(status_transcricao)",
            "CREATE INDEX IF NOT EXISTS idx_reunioes_status_analise ON reunioes(status_analise)",
            "CREATE INDEX IF NOT EXISTS idx_reunioes_titulo ON reunioes USING gin(to_tsvector('portuguese', titulo))",
            "CREATE INDEX IF NOT EXISTS idx_transcricoes_reuniao_id ON transcricoes(reuniao_id)",
            "CREATE INDEX IF NOT EXISTS idx_transcricoes_texto_completo ON transcricoes USING gin(to_tsvector('portuguese', texto_completo))",
            "CREATE INDEX IF NOT EXISTS idx_relatorios_reuniao_id ON relatorios_furps(reuniao_id)",
            "CREATE INDEX IF NOT EXISTS idx_participantes_reuniao_id ON participantes(reuniao_id)",
            "CREATE INDEX IF NOT EXISTS idx_participantes_nome ON participantes(nome)"
        };
    }

    // Configurações de performance
    public static class PerformanceSettings {
        // Configurações para otimização de queries com LIKE
        public static final String ENABLE_TRIGRAM_EXTENSION = "CREATE EXTENSION IF NOT EXISTS pg_trgm";
        
        // Configurações de cache
        public static final String[] CACHE_OPTIMIZATIONS = {
            "ALTER SYSTEM SET shared_buffers = '256MB'",
            "ALTER SYSTEM SET effective_cache_size = '1GB'",
            "ALTER SYSTEM SET maintenance_work_mem = '64MB'",
            "ALTER SYSTEM SET checkpoint_completion_target = 0.7",
            "ALTER SYSTEM SET wal_buffers = '16MB'",
            "ALTER SYSTEM SET default_statistics_target = 100"
        };
    }
}
