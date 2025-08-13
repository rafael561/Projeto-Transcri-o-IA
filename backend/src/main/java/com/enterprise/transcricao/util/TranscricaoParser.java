package com.enterprise.transcricao.util;

import com.enterprise.transcricao.dto.TranscricaoDTO;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@Component
public class TranscricaoParser {

    private static final Logger logger = LoggerFactory.getLogger(TranscricaoParser.class);

    private final ObjectMapper objectMapper = new ObjectMapper();

    // Padrões regex para parsing de timestamps
    private static final Pattern TIMESTAMP_PATTERN = Pattern.compile(
        "\\[(\\d{2}:\\d{2}:\\d{2})\\]|\\[(\\d{1,2}:\\d{2})\\]|(\\d{2}:\\d{2}:\\d{2})|(\\d{1,2}:\\d{2})"
    );

    // Padrão para identificar speakers
    private static final Pattern SPEAKER_PATTERN = Pattern.compile(
        "^(Speaker\\s*\\d+|Participante\\s*\\d+|\\w+)\\s*:", Pattern.CASE_INSENSITIVE
    );

    /**
     * Processa resposta JSON da API Transkriptor
     */
    public TranscricaoDTO parseTranskriptorResponse(String jsonResponse) {
        logger.info("Processando resposta JSON da API Transkriptor");

        try {
            JsonNode rootNode = objectMapper.readTree(jsonResponse);
            TranscricaoDTO transcricaoDTO = new TranscricaoDTO();

            // Extrair texto completo
            if (rootNode.has("text")) {
                transcricaoDTO.setTextoCompleto(rootNode.get("text").asText());
            }

            // Processar segmentos com timestamps
            if (rootNode.has("segments")) {
                List<TranscricaoDTO.SegmentoTranscricao> segmentos = parseSegments(rootNode.get("segments"));
                transcricaoDTO.setSegmentos(segmentos);
                
                // Gerar texto com timestamps a partir dos segmentos
                String textoComTimestamps = generateTextWithTimestamps(segmentos);
                transcricaoDTO.setTextoComTimestamps(textoComTimestamps);
            }

            // Extrair metadados
            TranscricaoDTO.MetadatosTranscricao metadados = extractMetadata(rootNode);
            transcricaoDTO.setMetadados(metadados);

            // Identificar e processar participantes
            List<TranscricaoDTO.ParticipanteInfo> participantes = identifyParticipants(transcricaoDTO.getSegmentos());
            transcricaoDTO.setParticipantesDetectados(participantes);

            logger.info("Resposta da API Transkriptor processada com sucesso");
            return transcricaoDTO;

        } catch (Exception e) {
            logger.error("Erro ao processar resposta JSON da API Transkriptor", e);
            throw new RuntimeException("Falha no processamento da resposta JSON", e);
        }
    }

    /**
     * Processa texto de transcrição simples (sem JSON)
     */
    public TranscricaoDTO parseSimpleTranscription(String transcriptionText) {
        logger.info("Processando transcrição de texto simples");

        TranscricaoDTO transcricaoDTO = new TranscricaoDTO();
        transcricaoDTO.setTextoCompleto(transcriptionText);

        // Tentar extrair segmentos do texto formatado
        List<TranscricaoDTO.SegmentoTranscricao> segmentos = extractSegmentsFromText(transcriptionText);
        transcricaoDTO.setSegmentos(segmentos);

        if (!segmentos.isEmpty()) {
            transcricaoDTO.setTextoComTimestamps(transcriptionText);
            
            // Identificar participantes
            List<TranscricaoDTO.ParticipanteInfo> participantes = identifyParticipants(segmentos);
            transcricaoDTO.setParticipantesDetectados(participantes);
        }

        // Criar metadados básicos
        TranscricaoDTO.MetadatosTranscricao metadados = new TranscricaoDTO.MetadatosTranscricao();
        metadados.setTotalPalavras(countWords(transcriptionText));
        metadados.setApiUtilizada("Transkriptor");
        transcricaoDTO.setMetadados(metadados);

        logger.info("Transcrição simples processada com sucesso");
        return transcricaoDTO;
    }

    /**
     * Limpa e normaliza texto da transcrição
     */
    public String cleanTranscriptionText(String rawText) {
        if (rawText == null || rawText.trim().isEmpty()) {
            return "";
        }

        String cleanText = rawText;

        // Remover caracteres especiais desnecessários
        cleanText = cleanText.replaceAll("[\\x00-\\x1F\\x7F]", ""); // Caracteres de controle
        cleanText = cleanText.replaceAll("\\s+", " "); // Múltiplos espaços
        cleanText = cleanText.replaceAll("\\n+", "\n"); // Múltiplas quebras de linha

        // Normalizar pontuação
        cleanText = cleanText.replaceAll("\\s+([.!?,:;])", "$1"); // Espaços antes da pontuação
        cleanText = cleanText.replaceAll("([.!?])\\s*([A-ZÀ-Ú])", "$1 $2"); // Espaço após ponto

        // Normalizar timestamps
        cleanText = normalizeTimestamps(cleanText);

        return cleanText.trim();
    }

    /**
     * Extrai estatísticas do texto da transcrição
     */
    public Map<String, Integer> extractStatistics(String transcriptionText) {
        Map<String, Integer> stats = new HashMap<>();

        if (transcriptionText == null || transcriptionText.trim().isEmpty()) {
            return stats;
        }

        // Contar palavras
        stats.put("totalPalavras", countWords(transcriptionText));

        // Contar sentenças
        stats.put("totalSentencas", countSentences(transcriptionText));

        // Contar parágrafos
        stats.put("totalParagrafos", countParagraphs(transcriptionText));

        // Contar timestamps
        stats.put("totalTimestamps", countTimestamps(transcriptionText));

        // Contar speakers únicos
        stats.put("totalSpeakers", countUniqueSpeakers(transcriptionText));

        // Estimar duração em segundos
        stats.put("duracaoEstimada", estimateDuration(transcriptionText));

        return stats;
    }

    /**
     * Converte tempo em diferentes formatos
     */
    public String convertTimeFormat(String timeStr, String fromFormat, String toFormat) {
        try {
            int totalSeconds = 0;

            // Parse do formato de entrada
            switch (fromFormat.toLowerCase()) {
                case "hh:mm:ss":
                    String[] hms = timeStr.split(":");
                    totalSeconds = Integer.parseInt(hms[0]) * 3600 + 
                                 Integer.parseInt(hms[1]) * 60 + 
                                 Integer.parseInt(hms[2]);
                    break;
                case "mm:ss":
                    String[] ms = timeStr.split(":");
                    totalSeconds = Integer.parseInt(ms[0]) * 60 + Integer.parseInt(ms[1]);
                    break;
                case "seconds":
                    totalSeconds = Integer.parseInt(timeStr);
                    break;
            }

            // Conversão para formato de saída
            switch (toFormat.toLowerCase()) {
                case "hh:mm:ss":
                    int hours = totalSeconds / 3600;
                    int minutes = (totalSeconds % 3600) / 60;
                    int seconds = totalSeconds % 60;
                    return String.format("%02d:%02d:%02d", hours, minutes, seconds);
                case "mm:ss":
                    int mins = totalSeconds / 60;
                    int secs = totalSeconds % 60;
                    return String.format("%02d:%02d", mins, secs);
                case "seconds":
                    return String.valueOf(totalSeconds);
                default:
                    return timeStr;
            }

        } catch (Exception e) {
            logger.error("Erro na conversão de formato de tempo: {} -> {}", fromFormat, toFormat, e);
            return timeStr;
        }
    }

    // Métodos privados auxiliares

    private List<TranscricaoDTO.SegmentoTranscricao> parseSegments(JsonNode segmentsNode) {
        List<TranscricaoDTO.SegmentoTranscricao> segmentos = new ArrayList<>();

        if (segmentsNode.isArray()) {
            for (JsonNode segmentNode : segmentsNode) {
                TranscricaoDTO.SegmentoTranscricao segmento = new TranscricaoDTO.SegmentoTranscricao();

                if (segmentNode.has("text")) {
                    segmento.setTexto(segmentNode.get("text").asText());
                }
                if (segmentNode.has("start")) {
                    segmento.setInicio(segmentNode.get("start").asInt());
                    segmento.setTimestamp(convertSecondsToTimestamp(segmentNode.get("start").asInt()));
                }
                if (segmentNode.has("end")) {
                    segmento.setFim(segmentNode.get("end").asInt());
                }
                if (segmentNode.has("speaker")) {
                    segmento.setSpeaker(segmentNode.get("speaker").asText());
                }
                if (segmentNode.has("confidence")) {
                    segmento.setConfianca(segmentNode.get("confidence").asDouble());
                }

                segmentos.add(segmento);
            }
        }

        return segmentos;
    }

    private TranscricaoDTO.MetadatosTranscricao extractMetadata(JsonNode rootNode) {
        TranscricaoDTO.MetadatosTranscricao metadados = new TranscricaoDTO.MetadatosTranscricao();

        if (rootNode.has("language")) {
            metadados.setIdiomaDetectado(rootNode.get("language").asText());
        }
        if (rootNode.has("duration")) {
            metadados.setDuracaoAudio(rootNode.get("duration").asInt());
        }
        if (rootNode.has("word_count")) {
            metadados.setTotalPalavras(rootNode.get("word_count").asInt());
        }
        if (rootNode.has("confidence")) {
            metadados.setPrecisaoGeral(rootNode.get("confidence").asDouble());
        }

        metadados.setApiUtilizada("Transkriptor");

        return metadados;
    }

    private List<TranscricaoDTO.SegmentoTranscricao> extractSegmentsFromText(String text) {
        List<TranscricaoDTO.SegmentoTranscricao> segmentos = new ArrayList<>();
        String[] linhas = text.split("\n");

        for (String linha : linhas) {
            linha = linha.trim();
            if (linha.isEmpty()) continue;

            TranscricaoDTO.SegmentoTranscricao segmento = new TranscricaoDTO.SegmentoTranscricao();

            // Tentar extrair timestamp
            Matcher timestampMatcher = TIMESTAMP_PATTERN.matcher(linha);
            if (timestampMatcher.find()) {
                segmento.setTimestamp(timestampMatcher.group(0));
                linha = timestampMatcher.replaceFirst("").trim();
            }

            // Tentar identificar speaker
            Matcher speakerMatcher = SPEAKER_PATTERN.matcher(linha);
            if (speakerMatcher.find()) {
                segmento.setSpeaker(speakerMatcher.group(1));
                linha = speakerMatcher.replaceFirst("").trim();
            }

            segmento.setTexto(linha);
            if (!linha.isEmpty()) {
                segmentos.add(segmento);
            }
        }

        return segmentos;
    }

    private List<TranscricaoDTO.ParticipanteInfo> identifyParticipants(List<TranscricaoDTO.SegmentoTranscricao> segmentos) {
        if (segmentos == null || segmentos.isEmpty()) {
            return new ArrayList<>();
        }

        Map<String, TranscricaoDTO.ParticipanteInfo> participantesMap = new HashMap<>();

        for (TranscricaoDTO.SegmentoTranscricao segmento : segmentos) {
            String speaker = segmento.getSpeaker();
            if (speaker == null || speaker.trim().isEmpty()) {
                speaker = "Speaker Desconhecido";
            }

            TranscricaoDTO.ParticipanteInfo participante = participantesMap.get(speaker);
            if (participante == null) {
                participante = new TranscricaoDTO.ParticipanteInfo();
                participante.setNome(speaker);
                participante.setTempoFala(0);
                participante.setTotalPalavras(0);
                participantesMap.put(speaker, participante);
            }

            // Calcular tempo de fala (aproximado)
            if (segmento.getInicio() != null && segmento.getFim() != null) {
                int duracao = segmento.getFim() - segmento.getInicio();
                participante.setTempoFala(participante.getTempoFala() + duracao);
            }

            // Contar palavras
            if (segmento.getTexto() != null) {
                int palavras = countWords(segmento.getTexto());
                participante.setTotalPalavras(participante.getTotalPalavras() + palavras);
            }
        }

        // Calcular percentuais de participação
        int totalTempo = participantesMap.values().stream()
                .mapToInt(TranscricaoDTO.ParticipanteInfo::getTempoFala)
                .sum();

        if (totalTempo > 0) {
            participantesMap.values().forEach(p -> {
                double percentual = (double) p.getTempoFala() / totalTempo * 100;
                p.setPercentualParticipacao(Math.round(percentual * 100.0) / 100.0);
            });
        }

        return new ArrayList<>(participantesMap.values());
    }

    private String generateTextWithTimestamps(List<TranscricaoDTO.SegmentoTranscricao> segmentos) {
        StringBuilder sb = new StringBuilder();

        for (TranscricaoDTO.SegmentoTranscricao segmento : segmentos) {
            if (segmento.getTimestamp() != null) {
                sb.append("[").append(segmento.getTimestamp()).append("] ");
            }
            if (segmento.getSpeaker() != null) {
                sb.append(segmento.getSpeaker()).append(": ");
            }
            if (segmento.getTexto() != null) {
                sb.append(segmento.getTexto());
            }
            sb.append("\n");
        }

        return sb.toString();
    }

    private String normalizeTimestamps(String text) {
        // Normalizar diferentes formatos de timestamp para [HH:MM:SS]
        text = text.replaceAll("\\[(\\d{1,2}):(\\d{2})\\]", "[$1:$2:00]");
        text = text.replaceAll("\\[(\\d{1,2}):(\\d{2}):(\\d{2})\\]", "[$1:$2:$3]");
        return text;
    }

    private int countWords(String text) {
        if (text == null || text.trim().isEmpty()) return 0;
        return text.trim().split("\\s+").length;
    }

    private int countSentences(String text) {
        if (text == null || text.trim().isEmpty()) return 0;
        return text.split("[.!?]+").length;
    }

    private int countParagraphs(String text) {
        if (text == null || text.trim().isEmpty()) return 0;
        return text.split("\n\n+").length;
    }

    private int countTimestamps(String text) {
        if (text == null) return 0;
        Matcher matcher = TIMESTAMP_PATTERN.matcher(text);
        int count = 0;
        while (matcher.find()) {
            count++;
        }
        return count;
    }

    private int countUniqueSpeakers(String text) {
        if (text == null) return 0;
        Set<String> speakers = new HashSet<>();
        Matcher matcher = SPEAKER_PATTERN.matcher(text);
        while (matcher.find()) {
            speakers.add(matcher.group(1).toLowerCase());
        }
        return speakers.size();
    }

    private int estimateDuration(String text) {
        // Estimativa baseada no número de palavras (aproximadamente 150 palavras por minuto)
        int words = countWords(text);
        return (words * 60) / 150; // Retorna em segundos
    }

    private String convertSecondsToTimestamp(int seconds) {
        int hours = seconds / 3600;
        int minutes = (seconds % 3600) / 60;
        int secs = seconds % 60;
        return String.format("%02d:%02d:%02d", hours, minutes, secs);
    }
}
