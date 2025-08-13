package com.enterprise.transcricao.util;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.SerializationFeature;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import com.enterprise.transcricao.config.PdfConfig;
import com.enterprise.transcricao.dto.RelatorioDTO;
import com.enterprise.transcricao.dto.TranscricaoDTO;
import com.enterprise.transcricao.dto.AnaliseDTO;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@Component
public class JsonExporter {

    private static final Logger logger = LoggerFactory.getLogger(JsonExporter.class);

    @Autowired
    private PdfConfig pdfConfig;

    private final ObjectMapper objectMapper;

    public JsonExporter() {
        this.objectMapper = new ObjectMapper();
        this.objectMapper.registerModule(new JavaTimeModule());
        this.objectMapper.disable(SerializationFeature.WRITE_DATES_AS_TIMESTAMPS);
        this.objectMapper.enable(SerializationFeature.INDENT_OUTPUT);
    }

    /**
     * Exporta relatório completo para JSON
     */
    public String exportRelatorioCompleto(RelatorioDTO relatorioDTO, TranscricaoDTO transcricaoDTO, AnaliseDTO analiseDTO) throws IOException {
        logger.info("Exportando relatório completo JSON para reunião ID: {}", relatorioDTO.getReuniaoId());

        // Criar estrutura completa dos dados
        Map<String, Object> dadosCompletos = new HashMap<>();
        
        // Metadados da exportação
        dadosCompletos.put("metadados_exportacao", createExportMetadata(relatorioDTO.getReuniaoId()));
        
        // Dados da reunião
        dadosCompletos.put("reuniao", relatorioDTO);
        
        // Dados da transcrição
        dadosCompletos.put("transcricao", transcricaoDTO);
        
        // Dados da análise
        dadosCompletos.put("analise", analiseDTO);

        // Gerar nome do arquivo
        String fileName = pdfConfig.generateFileName(
            PdfConfig.ExportSettings.DEFAULT_JSON_NAME_PATTERN, 
            relatorioDTO.getReuniaoId()
        ) + PdfConfig.ExportSettings.JSON_EXTENSION;

        Path outputPath = pdfConfig.getJsonOutputPath().resolve(fileName);
        
        // Criar diretório se não existir
        Files.createDirectories(outputPath.getParent());

        // Escrever JSON
        try {
            objectMapper.writeValue(outputPath.toFile(), dadosCompletos);
            logger.info("JSON exportado com sucesso: {}", outputPath.toString());
            return outputPath.toString();
            
        } catch (Exception e) {
            logger.error("Erro ao exportar JSON para reunião ID: {}", relatorioDTO.getReuniaoId(), e);
            throw new IOException("Falha na exportação do JSON", e);
        }
    }

    /**
     * Exporta apenas dados da transcrição
     */
    public String exportTranscricao(TranscricaoDTO transcricaoDTO) throws IOException {
        logger.info("Exportando transcrição JSON para reunião ID: {}", transcricaoDTO.getReuniaoId());

        String fileName = "transcricao-" + transcricaoDTO.getReuniaoId() + "-" + System.currentTimeMillis() + ".json";
        Path outputPath = pdfConfig.getJsonOutputPath().resolve(fileName);
        
        Files.createDirectories(outputPath.getParent());

        try {
            Map<String, Object> dados = new HashMap<>();
            dados.put("metadados_exportacao", createExportMetadata(transcricaoDTO.getReuniaoId()));
            dados.put("transcricao", transcricaoDTO);

            objectMapper.writeValue(outputPath.toFile(), dados);
            logger.info("JSON de transcrição exportado: {}", outputPath.toString());
            return outputPath.toString();
            
        } catch (Exception e) {
            logger.error("Erro ao exportar JSON de transcrição para reunião ID: {}", transcricaoDTO.getReuniaoId(), e);
            throw new IOException("Falha na exportação do JSON de transcrição", e);
        }
    }

    /**
     * Exporta apenas análise FURPS
     */
    public String exportAnalise(AnaliseDTO analiseDTO) throws IOException {
        logger.info("Exportando análise JSON para reunião ID: {}", analiseDTO.getReuniaoId());

        String fileName = "analise-" + analiseDTO.getReuniaoId() + "-" + System.currentTimeMillis() + ".json";
        Path outputPath = pdfConfig.getJsonOutputPath().resolve(fileName);
        
        Files.createDirectories(outputPath.getParent());

        try {
            Map<String, Object> dados = new HashMap<>();
            dados.put("metadados_exportacao", createExportMetadata(analiseDTO.getReuniaoId()));
            dados.put("analise", analiseDTO);

            objectMapper.writeValue(outputPath.toFile(), dados);
            logger.info("JSON de análise exportado: {}", outputPath.toString());
            return outputPath.toString();
            
        } catch (Exception e) {
            logger.error("Erro ao exportar JSON de análise para reunião ID: {}", analiseDTO.getReuniaoId(), e);
            throw new IOException("Falha na exportação do JSON de análise", e);
        }
    }

    /**
     * Importa dados JSON de volta para objetos
     */
    @SuppressWarnings("unchecked")
    public Map<String, Object> importJson(String filePath) throws IOException {
        logger.info("Importando dados JSON de: {}", filePath);

        try {
            File jsonFile = new File(filePath);
            if (!jsonFile.exists()) {
                throw new IOException("Arquivo JSON não encontrado: " + filePath);
            }

            Map<String, Object> dados = objectMapper.readValue(jsonFile, Map.class);
            logger.info("JSON importado com sucesso de: {}", filePath);
            return dados;
            
        } catch (Exception e) {
            logger.error("Erro ao importar JSON de: {}", filePath, e);
            throw new IOException("Falha na importação do JSON", e);
        }
    }

    /**
     * Converte objeto para JSON String
     */
    public String toJsonString(Object objeto) throws IOException {
        try {
            return objectMapper.writeValueAsString(objeto);
        } catch (Exception e) {
            logger.error("Erro ao converter objeto para JSON string", e);
            throw new IOException("Falha na conversão para JSON", e);
        }
    }

    /**
     * Converte JSON String para Map
     */
    @SuppressWarnings("unchecked")
    public Map<String, Object> fromJsonString(String jsonString) throws IOException {
        try {
            return objectMapper.readValue(jsonString, Map.class);
        } catch (Exception e) {
            logger.error("Erro ao converter JSON string para Map", e);
            throw new IOException("Falha na conversão de JSON", e);
        }
    }

    /**
     * Valida se arquivo JSON é válido
     */
    public boolean validateJsonFile(String filePath) {
        try {
            File jsonFile = new File(filePath);
            if (!jsonFile.exists()) return false;

            // Tenta fazer parse do JSON
            objectMapper.readValue(jsonFile, Map.class);
            
            // Verifica tamanho mínimo
            return jsonFile.length() > 10;
            
        } catch (Exception e) {
            logger.error("JSON inválido: {}", filePath, e);
            return false;
        }
    }

    /**
     * Cria metadados da exportação
     */
    private Map<String, Object> createExportMetadata(Long reuniaoId) {
        Map<String, Object> metadados = new HashMap<>();
        metadados.put("reuniao_id", reuniaoId);
        metadados.put("data_exportacao", LocalDateTime.now());
        metadados.put("versao_formato", "1.0");
        metadados.put("sistema", "enterprise - Sistema de Transcrição e Análise");
        metadados.put("formato", "JSON");
        return metadados;
    }

    /**
     * Remove arquivos JSON antigos
     */
    public void cleanOldJsonFiles(int daysOld) {
        try {
            Path outputDir = pdfConfig.getJsonOutputPath();
            if (!Files.exists(outputDir)) return;
            
            long cutoffTime = System.currentTimeMillis() - (daysOld * 24L * 60L * 60L * 1000L);
            
            Files.walk(outputDir)
                    .filter(Files::isRegularFile)
                    .filter(path -> path.toString().endsWith(".json"))
                    .filter(path -> {
                        try {
                            return Files.getLastModifiedTime(path).toMillis() < cutoffTime;
                        } catch (IOException e) {
                            return false;
                        }
                    })
                    .forEach(path -> {
                        try {
                            Files.delete(path);
                            logger.info("Arquivo JSON antigo removido: {}", path);
                        } catch (IOException e) {
                            logger.warn("Não foi possível remover arquivo JSON: {}", path, e);
                        }
                    });
                    
        } catch (Exception e) {
            logger.error("Erro na limpeza de arquivos JSON antigos", e);
        }
    }

    /**
     * Comprime JSON (remove espaços desnecessários)
     */
    public String compressJson(String jsonString) throws IOException {
        try {
            Object obj = objectMapper.readValue(jsonString, Object.class);
            ObjectMapper compactMapper = new ObjectMapper();
            compactMapper.registerModule(new JavaTimeModule());
            compactMapper.disable(SerializationFeature.WRITE_DATES_AS_TIMESTAMPS);
            compactMapper.disable(SerializationFeature.INDENT_OUTPUT);
            
            return compactMapper.writeValueAsString(obj);
            
        } catch (Exception e) {
            logger.error("Erro ao comprimir JSON", e);
            throw new IOException("Falha na compressão do JSON", e);
        }
    }
}
