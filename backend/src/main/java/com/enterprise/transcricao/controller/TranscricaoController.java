package com.enterprise.transcricao.controller;

import com.enterprise.transcricao.dto.TranscricaoDTO;
import com.enterprise.transcricao.service.TranscricaoService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/transcricao")
@Tag(name = "Transcrição", description = "Operações de transcrição e processamento de áudio")
@CrossOrigin(origins = "*")
public class TranscricaoController {

    private static final Logger logger = LoggerFactory.getLogger(TranscricaoController.class);

    @Autowired
    private TranscricaoService transcricaoService;

    @Operation(
        summary = "Iniciar transcrição",
        description = "Inicia o processo de transcrição de uma reunião usando a API Transkriptor"
    )
    @ApiResponses(value = {
        @ApiResponse(responseCode = "202", description = "Transcrição iniciada com sucesso"),
        @ApiResponse(responseCode = "404", description = "Reunião não encontrada"),
        @ApiResponse(responseCode = "400", description = "Dados inválidos ou arquivo não encontrado"),
        @ApiResponse(responseCode = "500", description = "Erro interno do servidor")
    })
    @PostMapping("/iniciar/{reuniaoId}")
    public ResponseEntity<Map<String, Object>> iniciarTranscricao(
            @Parameter(description = "ID da reunião para transcrever", required = true)
            @PathVariable Long reuniaoId) {

        logger.info("Recebida solicitação para iniciar transcrição da reunião ID: {}", reuniaoId);

        try {
            String jobId = transcricaoService.iniciarTranscricao(reuniaoId);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Transcrição iniciada com sucesso");
            response.put("reuniaoId", reuniaoId);
            response.put("jobId", jobId);
            response.put("status", "EM_PROCESSAMENTO");
            response.put("estimativaMinutos", 5);

            logger.info("Transcrição iniciada para reunião ID: {}. Job ID: {}", reuniaoId, jobId);
            return ResponseEntity.status(HttpStatus.ACCEPTED).body(response);

        } catch (IllegalArgumentException e) {
            logger.error("Erro de validação ao iniciar transcrição: {}", e.getMessage());
            Map<String, Object> errorResponse = createErrorResponse("Dados inválidos", e.getMessage());
            return ResponseEntity.badRequest().body(errorResponse);

        } catch (IllegalStateException e) {
            logger.error("Estado inválido ao iniciar transcrição: {}", e.getMessage());
            Map<String, Object> errorResponse = createErrorResponse("Estado inválido", e.getMessage());
            return ResponseEntity.badRequest().body(errorResponse);

        } catch (Exception e) {
            logger.error("Erro interno ao iniciar transcrição para reunião ID: {}", reuniaoId, e);
            Map<String, Object> errorResponse = createErrorResponse("Erro interno", "Falha no processamento da transcrição");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

    @Operation(
        summary = "Consultar status da transcrição",
        description = "Consulta o status atual de uma transcrição em processamento"
    )
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Status obtido com sucesso"),
        @ApiResponse(responseCode = "404", description = "Job não encontrado"),
        @ApiResponse(responseCode = "500", description = "Erro na consulta de status")
    })
    @GetMapping("/status/{jobId}")
    public ResponseEntity<Map<String, Object>> consultarStatus(
            @Parameter(description = "ID do job de transcrição", required = true)
            @PathVariable String jobId) {

        logger.info("Consultando status da transcrição. Job ID: {}", jobId);

        try {
            String statusResponse = transcricaoService.consultarStatusTranscricao(jobId);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("jobId", jobId);
            response.put("statusRaw", statusResponse);
            response.put("timestamp", java.time.LocalDateTime.now());

            // Em produção, seria feito parsing do JSON de resposta da API
            response.put("status", "PROCESSANDO");
            response.put("progresso", "75%");

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            logger.error("Erro ao consultar status da transcrição: {}", jobId, e);
            Map<String, Object> errorResponse = createErrorResponse("Erro na consulta", "Falha ao obter status da transcrição");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

    @Operation(
        summary = "Processar resultado da transcrição",
        description = "Processa e salva o resultado final da transcrição"
    )
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Transcrição processada com sucesso"),
        @ApiResponse(responseCode = "404", description = "Job ou reunião não encontrada"),
        @ApiResponse(responseCode = "500", description = "Erro no processamento")
    })
    @PostMapping("/processar/{jobId}/{reuniaoId}")
    public ResponseEntity<Map<String, Object>> processarResultado(
            @Parameter(description = "ID do job de transcrição", required = true)
            @PathVariable String jobId,
            
            @Parameter(description = "ID da reunião", required = true)
            @PathVariable Long reuniaoId) {

        logger.info("Processando resultado da transcrição. Job ID: {}, Reunião ID: {}", jobId, reuniaoId);

        try {
            TranscricaoDTO transcricaoDTO = transcricaoService.processarResultadoTranscricao(jobId, reuniaoId);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Transcrição processada com sucesso");
            response.put("reuniaoId", reuniaoId);
            response.put("transcricao", transcricaoDTO);

            logger.info("Transcrição processada com sucesso para reunião ID: {}", reuniaoId);
            return ResponseEntity.ok(response);

        } catch (IllegalArgumentException e) {
            logger.error("Erro de validação ao processar resultado: {}", e.getMessage());
            Map<String, Object> errorResponse = createErrorResponse("Dados inválidos", e.getMessage());
            return ResponseEntity.badRequest().body(errorResponse);

        } catch (Exception e) {
            logger.error("Erro interno ao processar resultado. Job ID: {}, Reunião ID: {}", jobId, reuniaoId, e);
            Map<String, Object> errorResponse = createErrorResponse("Erro interno", "Falha no processamento do resultado");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

    @Operation(
        summary = "Buscar transcrição existente",
        description = "Retorna uma transcrição já processada para uma reunião"
    )
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Transcrição encontrada"),
        @ApiResponse(responseCode = "404", description = "Transcrição não encontrada"),
        @ApiResponse(responseCode = "500", description = "Erro interno")
    })
    @GetMapping("/buscar/{reuniaoId}")
    public ResponseEntity<Map<String, Object>> buscarTranscricao(
            @Parameter(description = "ID da reunião", required = true)
            @PathVariable Long reuniaoId) {

        logger.info("Buscando transcrição existente para reunião ID: {}", reuniaoId);

        try {
            Optional<TranscricaoDTO> transcricaoOpt = transcricaoService.buscarTranscricao(reuniaoId);

            if (transcricaoOpt.isEmpty()) {
                Map<String, Object> response = new HashMap<>();
                response.put("encontrada", false);
                response.put("message", "Transcrição não encontrada para esta reunião");
                response.put("reuniaoId", reuniaoId);
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
            }

            Map<String, Object> response = new HashMap<>();
            response.put("encontrada", true);
            response.put("reuniaoId", reuniaoId);
            response.put("transcricao", transcricaoOpt.get());

            logger.info("Transcrição encontrada para reunião ID: {}", reuniaoId);
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            logger.error("Erro ao buscar transcrição para reunião ID: {}", reuniaoId, e);
            Map<String, Object> errorResponse = createErrorResponse("Erro interno", "Falha na busca da transcrição");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

    @Operation(
        summary = "Listar todas as transcrições",
        description = "Retorna lista de todas as transcrições concluídas"
    )
    @ApiResponse(responseCode = "200", description = "Lista obtida com sucesso")
    @GetMapping("/listar")
    public ResponseEntity<Map<String, Object>> listarTranscricoes() {
        logger.info("Listando todas as transcrições concluídas");

        try {
            List<TranscricaoDTO> transcricoes = transcricaoService.listarTranscricoesConcluidas();

            Map<String, Object> response = new HashMap<>();
            response.put("total", transcricoes.size());
            response.put("transcricoes", transcricoes);
            response.put("timestamp", java.time.LocalDateTime.now());

            logger.info("Listadas {} transcrições", transcricoes.size());
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            logger.error("Erro ao listar transcrições", e);
            Map<String, Object> errorResponse = createErrorResponse("Erro interno", "Falha ao listar transcrições");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

    @Operation(
        summary = "Reprocessar transcrição",
        description = "Reprocessa uma transcrição existente ou inicia nova transcrição se necessário"
    )
    @ApiResponses(value = {
        @ApiResponse(responseCode = "202", description = "Reprocessamento iniciado"),
        @ApiResponse(responseCode = "200", description = "Transcrição reprocessada"),
        @ApiResponse(responseCode = "404", description = "Reunião não encontrada"),
        @ApiResponse(responseCode = "500", description = "Erro no reprocessamento")
    })
    @PostMapping("/reprocessar/{reuniaoId}")
    public ResponseEntity<Map<String, Object>> reprocessarTranscricao(
            @Parameter(description = "ID da reunião para reprocessar", required = true)
            @PathVariable Long reuniaoId) {

        logger.info("Reprocessando transcrição para reunião ID: {}", reuniaoId);

        try {
            TranscricaoDTO transcricaoDTO = transcricaoService.reprocessarTranscricao(reuniaoId);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Transcrição reprocessada com sucesso");
            response.put("reuniaoId", reuniaoId);
            response.put("transcricao", transcricaoDTO);

            logger.info("Transcrição reprocessada para reunião ID: {}", reuniaoId);
            return ResponseEntity.ok(response);

        } catch (RuntimeException e) {
            if (e.getMessage().contains("iniciado")) {
                // Nova transcrição foi iniciada
                Map<String, Object> response = new HashMap<>();
                response.put("success", true);
                response.put("message", "Nova transcrição iniciada para reprocessamento");
                response.put("reuniaoId", reuniaoId);
                response.put("status", "EM_PROCESSAMENTO");

                return ResponseEntity.status(HttpStatus.ACCEPTED).body(response);
            }

            logger.error("Erro ao reprocessar transcrição para reunião ID: {}", reuniaoId, e);
            Map<String, Object> errorResponse = createErrorResponse("Erro no reprocessamento", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);

        } catch (Exception e) {
            logger.error("Erro interno ao reprocessar transcrição para reunião ID: {}", reuniaoId, e);
            Map<String, Object> errorResponse = createErrorResponse("Erro interno", "Falha no reprocessamento");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

    @Operation(
        summary = "Obter texto simples da transcrição",
        description = "Retorna apenas o texto da transcrição sem metadados"
    )
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Texto obtido com sucesso"),
        @ApiResponse(responseCode = "404", description = "Transcrição não encontrada")
    })
    @GetMapping("/texto/{reuniaoId}")
    public ResponseEntity<Map<String, Object>> obterTextoTranscricao(
            @Parameter(description = "ID da reunião", required = true)
            @PathVariable Long reuniaoId,
            
            @Parameter(description = "Incluir timestamps no texto")
            @RequestParam(defaultValue = "false") boolean incluirTimestamps) {

        logger.info("Obtendo texto da transcrição para reunião ID: {}", reuniaoId);

        try {
            Optional<TranscricaoDTO> transcricaoOpt = transcricaoService.buscarTranscricao(reuniaoId);

            if (transcricaoOpt.isEmpty()) {
                Map<String, Object> response = new HashMap<>();
                response.put("encontrada", false);
                response.put("message", "Transcrição não encontrada");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
            }

            TranscricaoDTO transcricao = transcricaoOpt.get();
            String texto = incluirTimestamps && transcricao.getTextoComTimestamps() != null ?
                          transcricao.getTextoComTimestamps() : transcricao.getTextoCompleto();

            Map<String, Object> response = new HashMap<>();
            response.put("encontrada", true);
            response.put("reuniaoId", reuniaoId);
            response.put("texto", texto);
            response.put("incluirTimestamps", incluirTimestamps);
            response.put("totalPalavras", transcricao.getMetadados() != null ? 
                        transcricao.getMetadados().getTotalPalavras() : 0);

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            logger.error("Erro ao obter texto da transcrição para reunião ID: {}", reuniaoId, e);
            Map<String, Object> errorResponse = createErrorResponse("Erro interno", "Falha ao obter texto");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

    // Método auxiliar para criar respostas de erro padronizadas
    private Map<String, Object> createErrorResponse(String erro, String mensagem) {
        Map<String, Object> response = new HashMap<>();
        response.put("success", false);
        response.put("erro", erro);
        response.put("mensagem", mensagem);
        response.put("timestamp", java.time.LocalDateTime.now());
        return response;
    }
}
