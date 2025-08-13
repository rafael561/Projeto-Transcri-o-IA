package com.enterprise.transcricao.controller;

import com.enterprise.transcricao.dto.AnaliseDTO;
import com.enterprise.transcricao.dto.RelatorioDTO;
import com.enterprise.transcricao.dto.TranscricaoDTO;
import com.enterprise.transcricao.service.AnaliseIAService;
import com.enterprise.transcricao.service.RelatorioService;
import com.enterprise.transcricao.service.TranscricaoService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.File;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/relatorio")
@Tag(name = "Relatórios", description = "Geração e exportação de relatórios FURPS")
@CrossOrigin(origins = "*")
public class RelatorioController {

    private static final Logger logger = LoggerFactory.getLogger(RelatorioController.class);

    @Autowired
    private RelatorioService relatorioService;

    @Autowired
    private TranscricaoService transcricaoService;

    @Autowired
    private AnaliseIAService analiseIAService;

    @Operation(
        summary = "Gerar relatório FURPS completo",
        description = "Gera um relatório completo seguindo a metodologia FURPS (Funcionalidade, Usabilidade, Confiabilidade, Performance, Suportabilidade)"
    )
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Relatório gerado com sucesso"),
        @ApiResponse(responseCode = "404", description = "Reunião ou transcrição não encontrada"),
        @ApiResponse(responseCode = "400", description = "Dados insuficientes para geração"),
        @ApiResponse(responseCode = "500", description = "Erro interno do servidor")
    })
    @PostMapping("/gerar/{reuniaoId}")
    public ResponseEntity<Map<String, Object>> gerarRelatorioCompleto(
            @Parameter(description = "ID da reunião", required = true)
            @PathVariable Long reuniaoId,
            
            @Parameter(description = "Forçar regeneração mesmo se já existir")
            @RequestParam(defaultValue = "false") boolean forceRegenerate) {

        logger.info("Gerando relatório FURPS para reunião ID: {}", reuniaoId);

        try {
            // Verificar se relatório já existe
            if (!forceRegenerate) {
                Optional<RelatorioDTO> relatorioExistente = relatorioService.buscarRelatorioPorReuniao(reuniaoId);
                if (relatorioExistente.isPresent()) {
                    Map<String, Object> response = new HashMap<>();
                    response.put("success", true);
                    response.put("message", "Relatório já existe (use forceRegenerate=true para regenerar)");
                    response.put("reuniaoId", reuniaoId);
                    response.put("relatorio", relatorioExistente.get());
                    return ResponseEntity.ok(response);
                }
            }

            // Buscar transcrição
            Optional<TranscricaoDTO> transcricaoOpt = transcricaoService.buscarTranscricao(reuniaoId);
            if (transcricaoOpt.isEmpty()) {
                Map<String, Object> errorResponse = createErrorResponse("Transcrição não encontrada", 
                    "É necessário ter uma transcrição concluída antes de gerar o relatório");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(errorResponse);
            }

            TranscricaoDTO transcricao = transcricaoOpt.get();

            // Realizar análise IA se necessário
            AnaliseDTO analiseIA = analiseIAService.analisarTranscricao(reuniaoId, transcricao.getTextoCompleto());

            // Gerar relatório FURPS
            RelatorioDTO relatorio = relatorioService.gerarRelatorioCompleto(reuniaoId, transcricao, analiseIA);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Relatório FURPS gerado com sucesso");
            response.put("reuniaoId", reuniaoId);
            response.put("relatorio", relatorio);

            logger.info("Relatório FURPS gerado com sucesso para reunião ID: {}", reuniaoId);
            return ResponseEntity.ok(response);

        } catch (IllegalArgumentException e) {
            logger.error("Erro de validação na geração do relatório: {}", e.getMessage());
            Map<String, Object> errorResponse = createErrorResponse("Dados inválidos", e.getMessage());
            return ResponseEntity.badRequest().body(errorResponse);

        } catch (Exception e) {
            logger.error("Erro interno na geração do relatório para reunião ID: {}", reuniaoId, e);
            Map<String, Object> errorResponse = createErrorResponse("Erro interno", 
                "Falha na geração do relatório");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

    @Operation(
        summary = "Exportar relatório para PDF",
        description = "Exporta um relatório existente para formato PDF"
    )
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "PDF gerado com sucesso"),
        @ApiResponse(responseCode = "404", description = "Relatório não encontrado"),
        @ApiResponse(responseCode = "500", description = "Erro na geração do PDF")
    })
    @GetMapping("/exportar/pdf/{reuniaoId}")
    public ResponseEntity<?> exportarParaPDF(
            @Parameter(description = "ID da reunião", required = true)
            @PathVariable Long reuniaoId,
            
            @Parameter(description = "Download direto do arquivo")
            @RequestParam(defaultValue = "false") boolean download) {

        logger.info("Exportando relatório para PDF - Reunião ID: {}", reuniaoId);

        try {
            // Buscar relatório existente
            Optional<RelatorioDTO> relatorioOpt = relatorioService.buscarRelatorioPorReuniao(reuniaoId);
            if (relatorioOpt.isEmpty()) {
                Map<String, Object> errorResponse = createErrorResponse("Relatório não encontrado", 
                    "Gere o relatório antes de exportar para PDF");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(errorResponse);
            }

            // Gerar PDF
            String pdfPath = relatorioService.exportarParaPDF(reuniaoId, relatorioOpt.get());

            if (download) {
                // Retornar arquivo para download
                File pdfFile = new File(pdfPath);
                if (!pdfFile.exists()) {
                    Map<String, Object> errorResponse = createErrorResponse("Arquivo não encontrado", 
                        "PDF gerado mas arquivo não localizado");
                    return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
                }

                Resource resource = new FileSystemResource(pdfFile);
                String filename = "relatorio-furps-" + reuniaoId + ".pdf";

                return ResponseEntity.ok()
                        .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
                        .header(HttpHeaders.CONTENT_TYPE, MediaType.APPLICATION_PDF_VALUE)
                        .body(resource);
            } else {
                // Retornar informações sobre o PDF gerado
                Map<String, Object> response = new HashMap<>();
                response.put("success", true);
                response.put("message", "PDF gerado com sucesso");
                response.put("reuniaoId", reuniaoId);
                response.put("pdfPath", pdfPath);
                response.put("downloadUrl", "/api/relatorio/exportar/pdf/" + reuniaoId + "?download=true");

                return ResponseEntity.ok(response);
            }

        } catch (Exception e) {
            logger.error("Erro na exportação para PDF - Reunião ID: {}", reuniaoId, e);
            Map<String, Object> errorResponse = createErrorResponse("Erro na exportação", 
                "Falha na geração do PDF");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

    @Operation(
        summary = "Exportar relatório para JSON",
        description = "Exporta um relatório existente para formato JSON"
    )
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "JSON gerado com sucesso"),
        @ApiResponse(responseCode = "404", description = "Relatório não encontrado"),
        @ApiResponse(responseCode = "500", description = "Erro na geração do JSON")
    })
    @GetMapping("/exportar/json/{reuniaoId}")
    public ResponseEntity<?> exportarParaJSON(
            @Parameter(description = "ID da reunião", required = true)
            @PathVariable Long reuniaoId,
            
            @Parameter(description = "Download direto do arquivo")
            @RequestParam(defaultValue = "false") boolean download) {

        logger.info("Exportando relatório para JSON - Reunião ID: {}", reuniaoId);

        try {
            // Buscar dados necessários
            Optional<RelatorioDTO> relatorioOpt = relatorioService.buscarRelatorioPorReuniao(reuniaoId);
            Optional<TranscricaoDTO> transcricaoOpt = transcricaoService.buscarTranscricao(reuniaoId);

            if (relatorioOpt.isEmpty()) {
                Map<String, Object> errorResponse = createErrorResponse("Relatório não encontrado", 
                    "Gere o relatório antes de exportar para JSON");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(errorResponse);
            }

            // Para análise, buscar ou realizar novamente
            AnaliseDTO analise = null;
            if (transcricaoOpt.isPresent()) {
                try {
                    analise = analiseIAService.analisarTranscricao(reuniaoId, transcricaoOpt.get().getTextoCompleto());
                } catch (Exception e) {
                    logger.warn("Não foi possível obter análise IA para exportação JSON: {}", e.getMessage());
                }
            }

            // Gerar JSON
            String jsonPath = relatorioService.exportarParaJSON(reuniaoId, relatorioOpt.get(), 
                                                              transcricaoOpt.orElse(null), analise);

            if (download) {
                // Retornar arquivo para download
                File jsonFile = new File(jsonPath);
                if (!jsonFile.exists()) {
                    Map<String, Object> errorResponse = createErrorResponse("Arquivo não encontrado", 
                        "JSON gerado mas arquivo não localizado");
                    return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
                }

                Resource resource = new FileSystemResource(jsonFile);
                String filename = "dados-reuniao-" + reuniaoId + ".json";

                return ResponseEntity.ok()
                        .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
                        .header(HttpHeaders.CONTENT_TYPE, MediaType.APPLICATION_JSON_VALUE)
                        .body(resource);
            } else {
                // Retornar informações sobre o JSON gerado
                Map<String, Object> response = new HashMap<>();
                response.put("success", true);
                response.put("message", "JSON gerado com sucesso");
                response.put("reuniaoId", reuniaoId);
                response.put("jsonPath", jsonPath);
                response.put("downloadUrl", "/api/relatorio/exportar/json/" + reuniaoId + "?download=true");

                return ResponseEntity.ok(response);
            }

        } catch (Exception e) {
            logger.error("Erro na exportação para JSON - Reunião ID: {}", reuniaoId, e);
            Map<String, Object> errorResponse = createErrorResponse("Erro na exportação", 
                "Falha na geração do JSON");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

    @Operation(
        summary = "Buscar relatório existente",
        description = "Retorna um relatório já gerado para uma reunião"
    )
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Relatório encontrado"),
        @ApiResponse(responseCode = "404", description = "Relatório não encontrado")
    })
    @GetMapping("/buscar/{reuniaoId}")
    public ResponseEntity<Map<String, Object>> buscarRelatorio(
            @Parameter(description = "ID da reunião", required = true)
            @PathVariable Long reuniaoId) {

        logger.info("Buscando relatório para reunião ID: {}", reuniaoId);

        try {
            Optional<RelatorioDTO> relatorioOpt = relatorioService.buscarRelatorioPorReuniao(reuniaoId);

            if (relatorioOpt.isEmpty()) {
                Map<String, Object> response = new HashMap<>();
                response.put("encontrado", false);
                response.put("message", "Relatório não encontrado para esta reunião");
                response.put("reuniaoId", reuniaoId);
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
            }

            Map<String, Object> response = new HashMap<>();
            response.put("encontrado", true);
            response.put("reuniaoId", reuniaoId);
            response.put("relatorio", relatorioOpt.get());

            logger.info("Relatório encontrado para reunião ID: {}", reuniaoId);
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            logger.error("Erro ao buscar relatório para reunião ID: {}", reuniaoId, e);
            Map<String, Object> errorResponse = createErrorResponse("Erro interno", 
                "Falha na busca do relatório");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

    @Operation(
        summary = "Listar todos os relatórios",
        description = "Retorna lista de todos os relatórios disponíveis"
    )
    @ApiResponse(responseCode = "200", description = "Lista obtida com sucesso")
    @GetMapping("/listar")
    public ResponseEntity<Map<String, Object>> listarRelatorios() {
        logger.info("Listando todos os relatórios disponíveis");

        try {
            List<RelatorioDTO> relatorios = relatorioService.listarTodosRelatorios();

            Map<String, Object> response = new HashMap<>();
            response.put("total", relatorios.size());
            response.put("relatorios", relatorios);
            response.put("timestamp", java.time.LocalDateTime.now());

            logger.info("Listados {} relatórios", relatorios.size());
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            logger.error("Erro ao listar relatórios", e);
            Map<String, Object> errorResponse = createErrorResponse("Erro interno", 
                "Falha ao listar relatórios");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

    @Operation(
        summary = "Estatísticas gerais",
        description = "Retorna estatísticas gerais sobre reuniões, transcrições e relatórios"
    )
    @ApiResponse(responseCode = "200", description = "Estatísticas obtidas com sucesso")
    @GetMapping("/estatisticas")
    public ResponseEntity<Map<String, Object>> obterEstatisticasGerais() {
        logger.info("Obtendo estatísticas gerais");

        try {
            Map<String, Object> estatisticas = relatorioService.gerarEstatisticasGerais();

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("estatisticas", estatisticas);
            response.put("timestamp", java.time.LocalDateTime.now());

            logger.info("Estatísticas gerais obtidas com sucesso");
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            logger.error("Erro ao obter estatísticas gerais", e);
            Map<String, Object> errorResponse = createErrorResponse("Erro interno", 
                "Falha ao obter estatísticas");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

    @Operation(
        summary = "Buscar relatórios por conteúdo",
        description = "Busca relatórios que contenham uma palavra-chave específica"
    )
    @ApiResponse(responseCode = "200", description = "Busca realizada com sucesso")
    @GetMapping("/buscar-conteudo")
    public ResponseEntity<Map<String, Object>> buscarPorConteudo(
            @Parameter(description = "Palavra-chave para busca", required = true)
            @RequestParam String palavraChave) {

        logger.info("Buscando relatórios por palavra-chave: {}", palavraChave);

        try {
            List<RelatorioDTO> relatorios = relatorioService.buscarRelatoriosPorConteudo(palavraChave);

            Map<String, Object> response = new HashMap<>();
            response.put("palavraChave", palavraChave);
            response.put("total", relatorios.size());
            response.put("relatorios", relatorios);

            logger.info("Encontrados {} relatórios para palavra-chave: {}", relatorios.size(), palavraChave);
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            logger.error("Erro na busca por conteúdo: {}", palavraChave, e);
            Map<String, Object> errorResponse = createErrorResponse("Erro na busca", 
                "Falha na busca por conteúdo");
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
