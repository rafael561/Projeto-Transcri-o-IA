package com.enterprise.transcricao.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;

import java.time.Duration;

@Configuration
public class DeepSeekConfig {

    @Value("${external-apis.deepseek.base-url}")
    private String baseUrl;

    @Value("${external-apis.deepseek.api-key}")
    private String apiKey;

    @Value("${external-apis.deepseek.model}")
    private String model;

    @Value("${external-apis.deepseek.timeout}")
    private Long timeout;

    @Bean(name = "deepSeekWebClient")
    public WebClient deepSeekWebClient() {
        return WebClient.builder()
                .baseUrl(baseUrl)
                .defaultHeader(HttpHeaders.AUTHORIZATION, "Bearer " + apiKey)
                .defaultHeader(HttpHeaders.CONTENT_TYPE, MediaType.APPLICATION_JSON_VALUE)
                .defaultHeader(HttpHeaders.ACCEPT, MediaType.APPLICATION_JSON_VALUE)
                .defaultHeader("User-Agent", "enterprise-TranscricaoApp/1.0")
                .codecs(configurer -> {
                    configurer.defaultCodecs().maxInMemorySize(50 * 1024 * 1024); // 50MB
                })
                .build();
    }

    // Configurações específicas da API DeepSeek
    public static class DeepSeekEndpoints {
        public static final String CHAT_COMPLETIONS = "/v1/chat/completions";
        public static final String MODELS = "/v1/models";
    }

    public static class DeepSeekModels {
        public static final String DEEPSEEK_CHAT = "deepseek-chat";
        public static final String DEEPSEEK_CODER = "deepseek-coder";
        public static final String DEEPSEEK_V3 = "deepseek-v3";
    }

    public static class DeepSeekPrompts {
        // Template para análise FURPS
        public static final String FURPS_ANALYSIS_TEMPLATE = 
            "Analise a seguinte transcrição de reunião e classifique os principais pontos segundo o método FURPS " +
            "(Funcionalidade, Usabilidade, Confiabilidade/Reliability, Performance, Suportabilidade/Supportability). " +
            "Retorne um JSON estruturado com cada seção contendo 'resumo' e 'pontosPrincipais' (array de strings).\n\n" +
            "Transcrição: {transcricao}\n\n" +
            "Responda apenas com JSON válido, sem explicações adicionais.";

        // Template para identificação de riscos e oportunidades
        public static final String RISK_OPPORTUNITY_TEMPLATE = 
            "Analise a seguinte transcrição de reunião e identifique:\n" +
            "1. Principais decisões tomadas\n" +
            "2. Riscos identificados (categorizados como BAIXO, MEDIO ou ALTO)\n" +
            "3. Oportunidades identificadas (categorizadas como BAIXO, MEDIO ou ALTO)\n" +
            "4. Resumo geral da reunião\n\n" +
            "Transcrição: {transcricao}\n\n" +
            "Responda em formato JSON estruturado.";

        // Template para análise de sentimentos
        public static final String SENTIMENT_ANALYSIS_TEMPLATE = 
            "Analise o sentimento geral da seguinte transcrição de reunião. " +
            "Identifique momentos de tensão, momentos positivos, e forneça um score de positividade (0.0 a 1.0). " +
            "Categorize o sentimento geral como POSITIVO, NEUTRO ou NEGATIVO.\n\n" +
            "Transcrição: {transcricao}\n\n" +
            "Responda em formato JSON.";

        // Template para resumo executivo
        public static final String EXECUTIVE_SUMMARY_TEMPLATE = 
            "Crie um resumo executivo profissional da seguinte transcrição de reunião, incluindo:\n" +
            "1. Principais tópicos discutidos\n" +
            "2. Decisões tomadas\n" +
            "3. Próximos passos\n" +
            "4. Participantes mais ativos\n\n" +
            "Transcrição: {transcricao}\n\n" +
            "Mantenha o resumo conciso e profissional.";
    }

    // Configurações de parâmetros da API
    public static class DeepSeekParameters {
        public static final double DEFAULT_TEMPERATURE = 0.3;
        public static final int DEFAULT_MAX_TOKENS = 4000;
        public static final double DEFAULT_TOP_P = 0.9;
        public static final int DEFAULT_TOP_K = 50;
    }

    // Getters para uso nos Services
    public String getBaseUrl() {
        return baseUrl;
    }

    public String getApiKey() {
        return apiKey;
    }

    public String getModel() {
        return model;
    }

    public Long getTimeout() {
        return timeout;
    }

    public Duration getTimeoutDuration() {
        return Duration.ofMillis(timeout);
    }
}
