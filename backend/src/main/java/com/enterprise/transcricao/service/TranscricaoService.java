package com.enterprise.transcricao.service;

import com.enterprise.transcricao.config.TranskriptorConfig;
import com.enterprise.transcricao.dto.TranscricaoDTO;
import com.enterprise.transcricao.model.entity.Reuniao;
import com.enterprise.transcricao.model.entity.Transcricao;
import com.enterprise.transcricao.model.entity.Participante;
import com.enterprise.transcricao.repository.ReuniaoRepository;
import com.enterprise.transcricao.repository.TranscricaoRepository;
import com.enterprise.transcricao.util.TranscricaoParser;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.core.io.FileSystemResource;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.reactive.function.BodyInserters;
import org.springframework.web.reactive.function.client.WebClient;

import java.io.File;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class TranscricaoService {

    private static final Logger logger = LoggerFactory.getLogger(TranscricaoService.class);

    @Autowired
    @Qualifier("transkriptorWebClient")
    private WebClient transkriptorWebClient;

    @Autowired
    private TranskriptorConfig transkriptorConfig;

    @Autowired
    private ReuniaoRepository reuniaoRepository;

    @Autowired
    private TranscricaoRepository transcricaoRepository;

    @Autowired
    private TranscricaoParser transcricaoParser;

    /**
     * Inicia processo de transcrição de uma reunião
     */
    @Transactional
    public String iniciarTranscricao(Long reuniaoId) {
        logger.info("Iniciando transcrição para reunião ID: {}", reuniaoId);

        Optional<Reuniao> reuniaoOpt = reuniaoRepository.findById(reuniaoId);
        if (reuniaoOpt.isEmpty()) {
            throw new IllegalArgumentException("Reunião não encontrada: " + reuniaoId);
        }

        Reuniao reuniao = reuniaoOpt.get();
        
        // Validar se arquivo existe
        File audioFile = new File(reuniao.getArquivoAudio());
        if (!audioFile.exists()) {
            throw new IllegalStateException("Arquivo de áudio não encontrado: " + reuniao.getArquivoAudio());
        }

        // Atualizar status da reunião
        reuniao.setStatusTranscricao(Reuniao.StatusTranscricao.EM_PROCESSAMENTO);
        reuniaoRepository.save(reuniao);

        try {
            // Fazer upload do arquivo para Transkriptor
            String jobId = uploadToTranskriptor(audioFile, reuniao);
            
            logger.info("Upload para Transkriptor concluído. Job ID: {}", jobId);
            return jobId;

        } catch (Exception e) {
            logger.error("Erro ao iniciar transcrição para reunião ID: {}", reuniaoId, e);
            
            // Reverter status em caso de erro
            reuniao.setStatusTranscricao(Reuniao.StatusTranscricao.ERRO);
            reuniaoRepository.save(reuniao);
            
            throw new RuntimeException("Falha ao iniciar transcrição", e);
        }
    }

    /**
     * Consulta status da transcrição na API Transkriptor
     */
    public String consultarStatusTranscricao(String jobId) {
        logger.info("Consultando status da transcrição. Job ID: {}", jobId);

        try {
            ResponseEntity<String> response = transkriptorWebClient
                    .get()
                    .uri(TranskriptorConfig.TranskriptorEndpoints.GET_STATUS, jobId)
                    .retrieve()
                    .toEntity(String.class)
                    .block(transkriptorConfig.getTimeoutDuration());

            if (response != null && response.getStatusCode().is2xxSuccessful()) {
                String responseBody = response.getBody();
                logger.info("Status da transcrição obtido: {}", jobId);
                return responseBody;
            } else {
                throw new RuntimeException("Erro na consulta de status: " + (response != null ? response.getStatusCode() : "null"));
            }

        } catch (Exception e) {
            logger.error("Erro ao consultar status da transcrição: {}", jobId, e);
            throw new RuntimeException("Falha na consulta de status", e);
        }
    }

    /**
     * Recupera resultado da transcrição e processa
     */
    @Transactional
    public TranscricaoDTO processarResultadoTranscricao(String jobId, Long reuniaoId) {
        logger.info("Processando resultado da transcrição. Job ID: {}, Reunião ID: {}", jobId, reuniaoId);

        try {
            // Buscar resultado na API Transkriptor
            String transcricaoJson = obterTranscricaoCompleta(jobId);
            
            // Processar resposta JSON
            TranscricaoDTO transcricaoDTO = transcricaoParser.parseTranskriptorResponse(transcricaoJson);
            transcricaoDTO.setReuniaoId(reuniaoId);

            // Salvar no banco de dados
            Transcricao transcricaoEntity = salvarTranscricao(transcricaoDTO, transcricaoJson);

            // Atualizar status da reunião
            Reuniao reuniao = reuniaoRepository.findById(reuniaoId)
                    .orElseThrow(() -> new IllegalArgumentException("Reunião não encontrada"));
            
            reuniao.setStatusTranscricao(Reuniao.StatusTranscricao.CONCLUIDA);
            reuniao.setTranscricao(transcricaoEntity);
            reuniaoRepository.save(reuniao);

            // Salvar participantes identificados
            salvarParticipantes(transcricaoDTO.getParticipantesDetectados(), reuniao);

            logger.info("Transcrição processada e salva com sucesso. ID: {}", transcricaoEntity.getId());
            return transcricaoDTO;

        } catch (Exception e) {
            logger.error("Erro ao processar resultado da transcrição: {}", jobId, e);
            
            // Marcar como erro
            reuniaoRepository.findById(reuniaoId).ifPresent(reuniao -> {
                reuniao.setStatusTranscricao(Reuniao.StatusTranscricao.ERRO);
                reuniaoRepository.save(reuniao);
            });
            
            throw new RuntimeException("Falha no processamento da transcrição", e);
        }
    }

    /**
     * Busca transcrição existente por ID da reunião
     */
    public Optional<TranscricaoDTO> buscarTranscricao(Long reuniaoId) {
        logger.info("Buscando transcrição para reunião ID: {}", reuniaoId);

        Optional<Transcricao> transcricaoOpt = transcricaoRepository.findByReuniaoId(reuniaoId);
        
        if (transcricaoOpt.isEmpty()) {
            logger.info("Transcrição não encontrada para reunião ID: {}", reuniaoId);
            return Optional.empty();
        }

        Transcricao transcricao = transcricaoOpt.get();
        
        // Converter entity para DTO
        TranscricaoDTO dto = convertToDTO(transcricao);
        
        logger.info("Transcrição encontrada para reunião ID: {}", reuniaoId);
        return Optional.of(dto);
    }

    /**
     * Lista todas as transcrições concluídas
     */
    public List<TranscricaoDTO> listarTranscricoesConcluidas() {
        logger.info("Listando todas as transcrições concluídas");

        List<Transcricao> transcricoes = transcricaoRepository.findAll();
        List<TranscricaoDTO> dtos = new ArrayList<>();

        for (Transcricao transcricao : transcricoes) {
            dtos.add(convertToDTO(transcricao));
        }

        logger.info("Encontradas {} transcrições concluídas", dtos.size());
        return dtos;
    }

    /**
     * Reprocessa transcrição existente
     */
    @Transactional
    public TranscricaoDTO reprocessarTranscricao(Long reuniaoId) {
        logger.info("Reprocessando transcrição para reunião ID: {}", reuniaoId);

        Optional<Transcricao> transcricaoExistente = transcricaoRepository.findByReuniaoId(reuniaoId);
        
        if (transcricaoExistente.isPresent()) {
            // Reprocessar JSON existente se disponível
            String jsonData = transcricaoExistente.get().getDadosJson();
            if (jsonData != null && !jsonData.trim().isEmpty()) {
                TranscricaoDTO dto = transcricaoParser.parseTranskriptorResponse(jsonData);
                dto.setReuniaoId(reuniaoId);
                
                logger.info("Transcrição reprocessada com sucesso para reunião ID: {}", reuniaoId);
                return dto;
            }
        }

        // Se não há dados para reprocessar, iniciar nova transcrição
        String jobId = iniciarTranscricao(reuniaoId);
        
        // Em produção, aqui haveria um mecanismo assíncrono para aguardar conclusão
        logger.info("Nova transcrição iniciada para reunião ID: {}. Job ID: {}", reuniaoId, jobId);
        
        throw new RuntimeException("Reprocessamento iniciado. Consulte o status em alguns minutos.");
    }

    // Métodos privados auxiliares

    private String uploadToTranskriptor(File audioFile, Reuniao reuniao) {
        logger.info("Fazendo upload para Transkriptor: {}", audioFile.getName());

        try {
            // Preparar dados para upload multipart
            MultiValueMap<String, Object> parts = new LinkedMultiValueMap<>();
            parts.add("file", new FileSystemResource(audioFile));
            parts.add("language", TranskriptorConfig.TranskriptorLanguages.PORTUGUESE_BR);
            parts.add("speaker_labels", true);
            parts.add("punctuation", true);
            parts.add("format", "json");

            // Fazer requisição
            ResponseEntity<String> response = transkriptorWebClient
                    .post()
                    .uri(TranskriptorConfig.TranskriptorEndpoints.UPLOAD_AUDIO)
                    .contentType(MediaType.MULTIPART_FORM_DATA)
                    .body(BodyInserters.fromMultipartData(parts))
                    .retrieve()
                    .toEntity(String.class)
                    .block(transkriptorConfig.getTimeoutDuration());

            if (response != null && response.getStatusCode().is2xxSuccessful()) {
                // Extrair job ID da resposta (implementação específica da API)
                String responseBody = response.getBody();
                return extractJobIdFromResponse(responseBody);
            } else {
                throw new RuntimeException("Erro no upload: " + (response != null ? response.getStatusCode() : "null"));
            }

        } catch (Exception e) {
            logger.error("Erro no upload para Transkriptor", e);
            throw new RuntimeException("Falha no upload", e);
        }
    }

    private String obterTranscricaoCompleta(String jobId) {
        logger.info("Obtendo transcrição completa. Job ID: {}", jobId);

        try {
            ResponseEntity<String> response = transkriptorWebClient
                    .get()
                    .uri(TranskriptorConfig.TranskriptorEndpoints.GET_TRANSCRIPTION, jobId)
                    .retrieve()
                    .toEntity(String.class)
                    .block(transkriptorConfig.getTimeoutDuration());

            if (response != null && response.getStatusCode().is2xxSuccessful()) {
                return response.getBody();
            } else {
                throw new RuntimeException("Erro ao obter transcrição: " + (response != null ? response.getStatusCode() : "null"));
            }

        } catch (Exception e) {
            logger.error("Erro ao obter transcrição completa: {}", jobId, e);
            throw new RuntimeException("Falha ao obter transcrição", e);
        }
    }

    private Transcricao salvarTranscricao(TranscricaoDTO dto, String jsonData) {
        Transcricao transcricao = new Transcricao();
        
        transcricao.setReuniaoId(dto.getReuniaoId());
        transcricao.setTextoCompleto(dto.getTextoCompleto());
        transcricao.setTextoComTimestamps(dto.getTextoComTimestamps());
        transcricao.setDadosJson(jsonData);
        transcricao.setApiUtilizada("Transkriptor");
        
        if (dto.getMetadados() != null) {
            transcricao.setPrecisaoTranscricao(dto.getMetadados().getPrecisaoGeral());
            transcricao.setIdiomaDetectado(dto.getMetadados().getIdiomaDetectado());
            transcricao.setTotalPalavras(dto.getMetadados().getTotalPalavras());
            transcricao.setDuracaoAudio(dto.getMetadados().getDuracaoAudio());
            transcricao.setTempoProcessamento(dto.getMetadados().getTempoProcessamento());
        }
        
        return transcricaoRepository.save(transcricao);
    }

    private void salvarParticipantes(List<TranscricaoDTO.ParticipanteInfo> participantesInfo, Reuniao reuniao) {
        if (participantesInfo == null || participantesInfo.isEmpty()) {
            return;
        }

        List<Participante> participantes = new ArrayList<>();
        
        for (TranscricaoDTO.ParticipanteInfo info : participantesInfo) {
            Participante participante = new Participante();
            participante.setReuniao(reuniao);
            participante.setNome(info.getNome());
            participante.setTempoFala(info.getTempoFala());
            participante.setTotalPalavras(info.getTotalPalavras());
            participante.setPercentualParticipacao(info.getPercentualParticipacao());
            
            participantes.add(participante);
        }

        // Salvar através da reunião (cascade)
        reuniao.setParticipantes(participantes);
    }

    private TranscricaoDTO convertToDTO(Transcricao transcricao) {
        TranscricaoDTO dto = new TranscricaoDTO();
        
        dto.setReuniaoId(transcricao.getReuniao().getId());
        dto.setTextoCompleto(transcricao.getTextoCompleto());
        dto.setTextoComTimestamps(transcricao.getTextoComTimestamps());

        // Converter metadados
        TranscricaoDTO.MetadatosTranscricao metadados = new TranscricaoDTO.MetadatosTranscricao();
        metadados.setPrecisaoGeral(transcricao.getPrecisaoTranscricao());
        metadados.setIdiomaDetectado(transcricao.getIdiomaDetectado());
        metadados.setTotalPalavras(transcricao.getTotalPalavras());
        metadados.setDuracaoAudio(transcricao.getDuracaoAudio());
        metadados.setApiUtilizada(transcricao.getApiUtilizada());
        metadados.setDataProcessamento(transcricao.getDataProcessamento());
        metadados.setTempoProcessamento(transcricao.getTempoProcessamento());
        dto.setMetadados(metadados);

        // Reprocessar segmentos se há JSON disponível
        if (transcricao.getDadosJson() != null && !transcricao.getDadosJson().trim().isEmpty()) {
            try {
                TranscricaoDTO dtoCompleto = transcricaoParser.parseTranskriptorResponse(transcricao.getDadosJson());
                dto.setSegmentos(dtoCompleto.getSegmentos());
                dto.setParticipantesDetectados(dtoCompleto.getParticipantesDetectados());
            } catch (Exception e) {
                logger.warn("Erro ao reprocessar JSON da transcrição ID: {}", transcricao.getId(), e);
            }
        }

        return dto;
    }

    private String extractJobIdFromResponse(String responseBody) {
        // Implementação específica para extrair job ID da resposta da API Transkriptor
        // Aqui seria feito o parsing do JSON de resposta
        try {
            // Exemplo simplificado - em produção usaria Jackson
            if (responseBody != null && responseBody.contains("job_id")) {
                // Extrair job_id do JSON
                int start = responseBody.indexOf("\"job_id\":\"") + 10;
                int end = responseBody.indexOf("\"", start);
                return responseBody.substring(start, end);
            }
            return "job_" + System.currentTimeMillis(); // Fallback
        } catch (Exception e) {
            logger.error("Erro ao extrair job ID da resposta", e);
            return "job_" + System.currentTimeMillis();
        }
    }
}
