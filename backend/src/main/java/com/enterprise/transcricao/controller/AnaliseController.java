package com.enterprise.transcricao.controller;

import com.enterprise.transcricao.dto.AnaliseDTO;
import com.enterprise.transcricao.dto.TranscricaoDTO;
import com.enterprise.transcricao.service.AnaliseIAService;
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
@RequestMapping("/analise")
@Tag(name = "Análise", description = "Análise inteligente de conteúdo usando IA")
@CrossOrigin(origins = "*")
public class AnaliseController {

    private static final Logger logger = LoggerFactory.getLogger(AnaliseController.class);

    @Autowired
    private AnaliseIAService analiseIAService;

    @Autowired
    private TranscricaoService transcricaoService;

    @Operation(
        summary = "Análise completa de reunião",
        description = "Realiza análise completa da transcrição usando IA (DeepSeek) incluindo sentimentos, riscos, oportunidades e classificação FURPS"
    )
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Análise concluída com sucesso"),
        @ApiResponse(responseCode = "404", description = "Reunião ou transcrição não encontrada"),
        @ApiResponse(responseCode = "400", description = "Dados inválidos"),
        @ApiResponse(responseCode = "500", description = "Erro interno do servidor")
    })
    @PostMapping("/completa/{reuniaoId}")
    public ResponseEntity<Map<String, Object>> analisarReuniaoCompleta(
            @Parameter(description = "ID da reunião para analisar", required = true)
            @PathVariable Long reuniaoId) {

        logger.info("Iniciando análise completa para reunião ID: {}", reuniaoId);

        try {
            // Buscar transcrição existente
            Optional<TranscricaoDTO> transcricaoOpt = transcricaoService.buscarTranscricao(reuniaoId);
            
            if (transcricaoOpt.isEmpty()) {
                Map<String, Object> errorResponse = createErrorResponse("Transcrição não encontrada", 
                    "É necessário ter uma transcrição concluída antes de realizar a análise");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(errorResponse);
            }

            TranscricaoDTO transcricao = transcricaoOpt.get();
            String textoTranscricao = transcricao.getTextoCompleto();

            if (textoTranscricao == null || textoTranscricao.trim().isEmpty()) {
                Map<String, Object> errorResponse = createErrorResponse("Texto vazio", 
                    "A transcrição não contém texto para análise");
                return ResponseEntity.badRequest().body(errorResponse);
            }

            // Realizar análise completa
            AnaliseDTO analiseDTO = analiseIAService.analisarTranscricao(reuniaoId, textoTranscricao);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Análise completa realizada com sucesso");
            response.put("reuniaoId", reuniaoId);
            response.put("analise", analiseDTO);
            response.put("tempoProcessamento", analiseDTO.getMetricas() != null ? 
                        analiseDTO.getMetricas().getTempoProcessamento() : 0);

            logger.info("Análise completa concluída para reunião ID: {}", reuniaoId);
            return ResponseEntity.ok(response);

        } catch (IllegalArgumentException e) {
            logger.error("Erro de validação na análise: {}", e.getMessage());
            Map<String, Object> errorResponse = createErrorResponse("Dados inválidos", e.getMessage());
            return ResponseEntity.badRequest().body(errorResponse);

        } catch (Exception e) {
            logger.error("Erro interno na análise para reunião ID: {}", reuniaoId, e);
            Map<String, Object> errorResponse = createErrorResponse("Erro interno", 
                "Falha durante o processamento da análise");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

    @Operation(
        summary = "Análise de sentimentos",
        description = "Realiza apenas análise de sentimentos da transcrição"
    )
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Análise de sentimentos concluída"),
        @ApiResponse(responseCode = "404", description = "Transcrição não encontrada"),
        @ApiResponse(responseCode = "500", description = "Erro na análise")
    })
    @PostMapping("/sentimentos/{reuniaoId}")
    public ResponseEntity<Map<String, Object>> analisarSentimentos(
            @Parameter(description = "ID da reunião", required = true)
            @PathVariable Long reuniaoId) {

        logger.info("Analisando sentimentos para reunião ID: {}", reuniaoId);

        try {
            Optional<TranscricaoDTO> transcricaoOpt = transcricaoService.buscarTranscricao(reuniaoId);
            
            if (transcricaoOpt.isEmpty()) {
                Map<String, Object> errorResponse = createErrorResponse("Transcrição não encontrada", 
                    "Transcrição necessária para análise de sentimentos");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(errorResponse);
            }

            String textoTranscricao = transcricaoOpt.get().getTextoCompleto();
            
            // Realizar análise completa para obter sentimentos
            AnaliseDTO analiseCompleta = analiseIAService.analisarTranscricao(reuniaoId, textoTranscricao);
            AnaliseDTO.AnaliseEmocional sentimentos = analiseCompleta.getAnaliseEmocional();

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("reuniaoId", reuniaoId);
            response.put("sentimentos", sentimentos);

            logger.info("Análise de sentimentos concluída para reunião ID: {}", reuniaoId);
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            logger.error("Erro na análise de sentimentos para reunião ID: {}", reuniaoId, e);
            Map<String, Object> errorResponse = createErrorResponse("Erro na análise", 
                "Falha na análise de sentimentos");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

    @Operation(
        summary = "Identificar riscos",
        description = "Identifica riscos mencionados na transcrição da reunião"
    )
    @ApiResponse(responseCode = "200", description = "Riscos identificados com sucesso")
    @PostMapping("/riscos/{reuniaoId}")
    public ResponseEntity<Map<String, Object>> identificarRiscos(
            @Parameter(description = "ID da reunião", required = true)
            @PathVariable Long reuniaoId) {

        logger.info("Identificando riscos para reunião ID: {}", reuniaoId);

        try {
            Optional<TranscricaoDTO> transcricaoOpt = transcricaoService.buscarTranscricao(reuniaoId);
            
            if (transcricaoOpt.isEmpty()) {
                Map<String, Object> errorResponse = createErrorResponse("Transcrição não encontrada", 
                    "Transcrição necessária para identificação de riscos");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(errorResponse);
            }

            String textoTranscricao = transcricaoOpt.get().getTextoCompleto();
            
            // Realizar análise completa para obter riscos
            AnaliseDTO analiseCompleta = analiseIAService.analisarTranscricao(reuniaoId, textoTranscricao);
            List<AnaliseDTO.RiscoIdentificado> riscos = analiseCompleta.getRiscosIdentificados();

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("reuniaoId", reuniaoId);
            response.put("totalRiscos", riscos != null ? riscos.size() : 0);
            response.put("riscos", riscos);

            // Estatísticas dos riscos
            if (riscos != null && !riscos.isEmpty()) {
                long riscosAltos = riscos.stream().filter(r -> "ALTO".equals(r.getNivelRisco())).count();
                long riscosMedios = riscos.stream().filter(r -> "MEDIO".equals(r.getNivelRisco())).count();
                long riscosBaixos = riscos.stream().filter(r -> "BAIXO".equals(r.getNivelRisco())).count();

                Map<String, Object> estatisticas = new HashMap<>();
                estatisticas.put("altos", riscosAltos);
                estatisticas.put("medios", riscosMedios);
                estatisticas.put("baixos", riscosBaixos);
                response.put("estatisticas", estatisticas);
            }

            logger.info("Identificados {} riscos para reunião ID: {}", riscos != null ? riscos.size() : 0, reuniaoId);
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            logger.error("Erro na identificação de riscos para reunião ID: {}", reuniaoId, e);
            Map<String, Object> errorResponse = createErrorResponse("Erro na identificação", 
                "Falha na identificação de riscos");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

    @Operation(
        summary = "Identificar oportunidades",
        description = "Identifica oportunidades mencionadas na transcrição da reunião"
    )
    @ApiResponse(responseCode = "200", description = "Oportunidades identificadas com sucesso")
    @PostMapping("/oportunidades/{reuniaoId}")
    public ResponseEntity<Map<String, Object>> identificarOportunidades(
            @Parameter(description = "ID da reunião", required = true)
            @PathVariable Long reuniaoId) {

        logger.info("Identificando oportunidades para reunião ID: {}", reuniaoId);

        try {
            Optional<TranscricaoDTO> transcricaoOpt = transcricaoService.buscarTranscricao(reuniaoId);
            
            if (transcricaoOpt.isEmpty()) {
                Map<String, Object> errorResponse = createErrorResponse("Transcrição não encontrada", 
                    "Transcrição necessária para identificação de oportunidades");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(errorResponse);
            }

            String textoTranscricao = transcricaoOpt.get().getTextoCompleto();
            
            // Realizar análise completa para obter oportunidades
            AnaliseDTO analiseCompleta = analiseIAService.analisarTranscricao(reuniaoId, textoTranscricao);
            List<AnaliseDTO.OportunidadeIdentificada> oportunidades = analiseCompleta.getOportunidadesIdentificadas();

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("reuniaoId", reuniaoId);
            response.put("totalOportunidades", oportunidades != null ? oportunidades.size() : 0);
            response.put("oportunidades", oportunidades);

            // Estatísticas das oportunidades
            if (oportunidades != null && !oportunidades.isEmpty()) {
                long oportunidadesAltas = oportunidades.stream().filter(o -> "ALTO".equals(o.getPotencial())).count();
                long oportunidadesMedias = oportunidades.stream().filter(o -> "MEDIO".equals(o.getPotencial())).count();
                long oportunidadesBaixas = oportunidades.stream().filter(o -> "BAIXO".equals(o.getPotencial())).count();

                Map<String, Object> estatisticas = new HashMap<>();
                estatisticas.put("altas", oportunidadesAltas);
                estatisticas.put("medias", oportunidadesMedias);
                estatisticas.put("baixas", oportunidadesBaixas);
                response.put("estatisticas", estatisticas);
            }

            logger.info("Identificadas {} oportunidades para reunião ID: {}", 
                       oportunidades != null ? oportunidades.size() : 0, reuniaoId);
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            logger.error("Erro na identificação de oportunidades para reunião ID: {}", reuniaoId, e);
            Map<String, Object> errorResponse = createErrorResponse("Erro na identificação", 
                "Falha na identificação de oportunidades");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

    @Operation(
        summary = "Extrair decisões principais",
        description = "Extrai as principais decisões tomadas durante a reunião"
    )
    @ApiResponse(responseCode = "200", description = "Decisões extraídas com sucesso")
    @PostMapping("/decisoes/{reuniaoId}")
    public ResponseEntity<Map<String, Object>> extrairDecisoes(
            @Parameter(description = "ID da reunião", required = true)
            @PathVariable Long reuniaoId) {

        logger.info("Extraindo decisões para reunião ID: {}", reuniaoId);

        try {
            Optional<TranscricaoDTO> transcricaoOpt = transcricaoService.buscarTranscricao(reuniaoId);
            
            if (transcricaoOpt.isEmpty()) {
                Map<String, Object> errorResponse = createErrorResponse("Transcrição não encontrada", 
                    "Transcrição necessária para extração de decisões");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(errorResponse);
            }

            String textoTranscricao = transcricaoOpt.get().getTextoCompleto();
            
            // Realizar análise completa para obter decisões
            AnaliseDTO analiseCompleta = analiseIAService.analisarTranscricao(reuniaoId, textoTranscricao);
            List<String> decisoes = analiseCompleta.getPrincipaisDecisoes();

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("reuniaoId", reuniaoId);
            response.put("totalDecisoes", decisoes != null ? decisoes.size() : 0);
            response.put("decisoes", decisoes);

            logger.info("Extraídas {} decisões para reunião ID: {}", 
                       decisoes != null ? decisoes.size() : 0, reuniaoId);
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            logger.error("Erro na extração de decisões para reunião ID: {}", reuniaoId, e);
            Map<String, Object> errorResponse = createErrorResponse("Erro na extração", 
                "Falha na extração de decisões");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

    @Operation(
        summary = "Obter resumo executivo",
        description = "Gera um resumo executivo da reunião baseado na análise IA"
    )
    @ApiResponse(responseCode = "200", description = "Resumo gerado com sucesso")
    @PostMapping("/resumo/{reuniaoId}")
    public ResponseEntity<Map<String, Object>> gerarResumoExecutivo(
            @Parameter(description = "ID da reunião", required = true)
            @PathVariable Long reuniaoId) {

        logger.info("Gerando resumo executivo para reunião ID: {}", reuniaoId);

        try {
            Optional<TranscricaoDTO> transcricaoOpt = transcricaoService.buscarTranscricao(reuniaoId);
            
            if (transcricaoOpt.isEmpty()) {
                Map<String, Object> errorResponse = createErrorResponse("Transcrição não encontrada", 
                    "Transcrição necessária para geração do resumo");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(errorResponse);
            }

            String textoTranscricao = transcricaoOpt.get().getTextoCompleto();
            
            // Realizar análise completa para obter resumo
            AnaliseDTO analiseCompleta = analiseIAService.analisarTranscricao(reuniaoId, textoTranscricao);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("reuniaoId", reuniaoId);
            response.put("resumoGeral", analiseCompleta.getResumoGeral());
            response.put("topicosAbordados", analiseCompleta.getTopicosAbordados());
            response.put("principaisDecisoes", analiseCompleta.getPrincipaisDecisoes());
            response.put("dataAnalise", analiseCompleta.getMetricas() != null ? 
                        analiseCompleta.getMetricas().getDataAnalise() : null);

            logger.info("Resumo executivo gerado para reunião ID: {}", reuniaoId);
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            logger.error("Erro na geração do resumo para reunião ID: {}", reuniaoId, e);
            Map<String, Object> errorResponse = createErrorResponse("Erro na geração", 
                "Falha na geração do resumo executivo");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

    @Operation(
        summary = "Métricas da reunião",
        description = "Retorna métricas calculadas sobre a reunião (participação, interações, etc.)"
    )
    @ApiResponse(responseCode = "200", description = "Métricas obtidas com sucesso")
    @GetMapping("/metricas/{reuniaoId}")
    public ResponseEntity<Map<String, Object>> obterMetricas(
            @Parameter(description = "ID da reunião", required = true)
            @PathVariable Long reuniaoId) {

        logger.info("Obtendo métricas para reunião ID: {}", reuniaoId);

        try {
            Optional<TranscricaoDTO> transcricaoOpt = transcricaoService.buscarTranscricao(reuniaoId);
            
            if (transcricaoOpt.isEmpty()) {
                Map<String, Object> errorResponse = createErrorResponse("Transcrição não encontrada", 
                    "Transcrição necessária para cálculo de métricas");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(errorResponse);
            }

            String textoTranscricao = transcricaoOpt.get().getTextoCompleto();
            
            // Realizar análise completa para obter métricas
            AnaliseDTO analiseCompleta = analiseIAService.analisarTranscricao(reuniaoId, textoTranscricao);
            AnaliseDTO.MetricasReuniao metricas = analiseCompleta.getMetricas();

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("reuniaoId", reuniaoId);
            response.put("metricas", metricas);

            // Adicionar métricas da transcrição
            if (transcricaoOpt.get().getMetadados() != null) {
                response.put("totalPalavras", transcricaoOpt.get().getMetadados().getTotalPalavras());
                response.put("duracaoAudio", transcricaoOpt.get().getMetadados().getDuracaoAudio());
                response.put("precisaoTranscricao", transcricaoOpt.get().getMetadados().getPrecisaoGeral());
            }

            logger.info("Métricas obtidas para reunião ID: {}", reuniaoId);
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            logger.error("Erro ao obter métricas para reunião ID: {}", reuniaoId, e);
            Map<String, Object> errorResponse = createErrorResponse("Erro nas métricas", 
                "Falha no cálculo das métricas");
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
