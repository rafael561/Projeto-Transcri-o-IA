package com.enterprise.transcricao.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;

import java.time.Duration;

@Configuration
public class TranskriptorConfig {

    @Value("${external-apis.transkriptor.base-url}")
    private String baseUrl;

    @Value("${external-apis.transkriptor.api-key}")
    private String apiKey;

    @Value("${external-apis.transkriptor.timeout}")
    private Long timeout;

    @Bean(name = "transkriptorWebClient")
    public WebClient transkriptorWebClient() {
        return WebClient.builder()
                .baseUrl(baseUrl)
                .defaultHeader(HttpHeaders.AUTHORIZATION, "Bearer " + apiKey)
                .defaultHeader(HttpHeaders.CONTENT_TYPE, MediaType.APPLICATION_JSON_VALUE)
                .defaultHeader(HttpHeaders.ACCEPT, MediaType.APPLICATION_JSON_VALUE)
                .defaultHeader("User-Agent", "enterprise-TranscricaoApp/1.0")
                .codecs(configurer -> {
                    configurer.defaultCodecs().maxInMemorySize(100 * 1024 * 1024); // 100MB
                })
                .build();
    }

    // Configurações específicas da API Transkriptor
    public static class TranskriptorEndpoints {
        public static final String UPLOAD_AUDIO = "/upload";
        public static final String GET_TRANSCRIPTION = "/transcription/{id}";
        public static final String GET_STATUS = "/status/{id}";
        public static final String LIST_SUPPORTED_FORMATS = "/formats";
        public static final String GET_LANGUAGES = "/languages";
    }

    public static class TranskriptorFormats {
        public static final String[] SUPPORTED_AUDIO_FORMATS = {
            "mp3", "wav", "m4a", "ogg", "flac", "aac"
        };
        
        public static final String[] SUPPORTED_VIDEO_FORMATS = {
            "mp4", "avi", "mov", "mkv", "wmv", "webm"
        };
    }

    public static class TranskriptorLanguages {
        public static final String PORTUGUESE_BR = "pt-BR";
        public static final String ENGLISH_US = "en-US";
        public static final String SPANISH = "es";
        public static final String FRENCH = "fr";
        public static final String AUTO_DETECT = "auto";
    }

    // Getters para uso nos Services
    public String getBaseUrl() {
        return baseUrl;
    }

    public String getApiKey() {
        return apiKey;
    }

    public Long getTimeout() {
        return timeout;
    }

    public Duration getTimeoutDuration() {
        return Duration.ofMillis(timeout);
    }
}
