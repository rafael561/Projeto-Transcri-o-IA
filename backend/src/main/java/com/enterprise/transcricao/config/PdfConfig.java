package com.enterprise.transcricao.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;

import java.nio.file.Path;
import java.nio.file.Paths;

@Configuration
public class PdfConfig {

    @Value("${reports.pdf.output-directory}")
    private String outputDirectory;

    @Value("${reports.pdf.template-directory}")
    private String templateDirectory;

    @Value("${reports.json.output-directory}")
    private String jsonOutputDirectory;

    // Configurações de PDF
    public static class PdfSettings {
        public static final String DEFAULT_FONT = "Arial";
        public static final float DEFAULT_FONT_SIZE = 12f;
        public static final float HEADER_FONT_SIZE = 16f;
        public static final float TITLE_FONT_SIZE = 20f;
        
        // Margens da página (em pontos)
        public static final float MARGIN_TOP = 50f;
        public static final float MARGIN_BOTTOM = 50f;
        public static final float MARGIN_LEFT = 50f;
        public static final float MARGIN_RIGHT = 50f;
        
        // Cores (RGB)
        public static final float[] PRIMARY_COLOR = {0f, 0.48f, 1f}; // #007BFF
        public static final float[] SECONDARY_COLOR = {0.4f, 0.4f, 0.4f}; // #666666
        public static final float[] TEXT_COLOR = {0.2f, 0.2f, 0.2f}; // #333333
        public static final float[] BACKGROUND_COLOR = {0.97f, 0.97f, 0.98f}; // #F8F9FA
    }

    // Templates disponíveis
    public static class Templates {
        public static final String FURPS_REPORT = "relatorio-furps-template.html";
        public static final String EXECUTIVE_SUMMARY = "resumo-executivo-template.html";
        public static final String TRANSCRIPTION_ONLY = "transcricao-template.html";
    }

    // Configurações de exportação
    public static class ExportSettings {
        public static final String PDF_EXTENSION = ".pdf";
        public static final String JSON_EXTENSION = ".json";
        public static final String HTML_EXTENSION = ".html";
        
        public static final String DEFAULT_PDF_NAME_PATTERN = "relatorio-furps-{reuniaoId}-{timestamp}";
        public static final String DEFAULT_JSON_NAME_PATTERN = "dados-reuniao-{reuniaoId}-{timestamp}";
        
        // Configurações de compressão
        public static final boolean ENABLE_COMPRESSION = true;
        public static final int COMPRESSION_LEVEL = 6; // 0-9
    }

    // Metadados padrão do PDF
    public static class PdfMetadata {
        public static final String CREATOR = "enterprise - Sistema de Transcrição e Análise";
        public static final String PRODUCER = "iText 7 PDF Generator";
        public static final String SUBJECT = "Relatório de Análise FURPS de Reunião";
        public static final String KEYWORDS = "reunião, transcrição, análise, FURPS, IA";
    }

    // Getters para uso nos Services
    public String getOutputDirectory() {
        return outputDirectory;
    }

    public String getTemplateDirectory() {
        return templateDirectory;
    }

    public String getJsonOutputDirectory() {
        return jsonOutputDirectory;
    }

    public Path getOutputPath() {
        return Paths.get(outputDirectory);
    }

    public Path getTemplatePath() {
        return Paths.get(templateDirectory);
    }

    public Path getJsonOutputPath() {
        return Paths.get(jsonOutputDirectory);
    }

    // Método para criar nome de arquivo único
    public String generateFileName(String pattern, Long reuniaoId) {
        return pattern
                .replace("{reuniaoId}", String.valueOf(reuniaoId))
                .replace("{timestamp}", String.valueOf(System.currentTimeMillis()));
    }
}
