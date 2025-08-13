package com.enterprise.transcricao.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import io.swagger.v3.oas.models.servers.Server;
import io.swagger.v3.oas.models.tags.Tag;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

@Configuration
public class SwaggerConfig {

    @Bean
    public OpenAPI customOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("API de Transcrição e Análise Inteligente de Reuniões")
                        .version("1.0.0")
                        .description("""
                                Sistema completo para transcrição automática e análise inteligente de reuniões
                                com geração de relatórios FURPS e exportação em PDF/JSON.
                                
                                Funcionalidades principais:
                                • Upload e processamento de arquivos de áudio/vídeo
                                • Transcrição automática via Transkriptor API
                                • Análise inteligente via DeepSeek AI
                                • Geração de relatórios FURPS estruturados
                                • Histórico pesquisável de reuniões
                                • Exportação em PDF e JSON
                                """)
                        .contact(new Contact()
                                .name("Equipe de Desenvolvimento - enterprise")
                                .email("desenvolvimento@enterprise.com")
                                .url("https://www.enterprise.com"))
                        .license(new License()
                                .name("MIT License")
                                .url("https://opensource.org/licenses/MIT")))
                .servers(List.of(
                        new Server()
                                .url("http://localhost:8080/api")
                                .description("Servidor de Desenvolvimento"),
                        new Server()
                                .url("https://api.transcricao.enterprise.com")
                                .description("Servidor de Produção")
                ))
                .tags(List.of(
                        new Tag()
                                .name("Áudio")
                                .description("Operações de upload e gerenciamento de arquivos de áudio"),
                        new Tag()
                                .name("Transcrição")
                                .description("Operações de transcrição e processamento de áudio"),
                        new Tag()
                                .name("Análise")
                                .description("Análise inteligente de conteúdo usando IA"),
                        new Tag()
                                .name("Relatórios")
                                .description("Geração e exportação de relatórios FURPS"),
                        new Tag()
                                .name("Histórico")
                                .description("Consulta e filtro do histórico de reuniões")
                ));
    }
}
