package com.enterprise.transcricao.controller;

import com.enterprise.transcricao.dto.HistoricoFiltroDTO;
import com.enterprise.transcricao.model.entity.Reuniao;
import com.enterprise.transcricao.service.HistoricoService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/historico")
@Tag(name = "Histórico", description = "Consulta e filtro do histórico de reuniões")
@CrossOrigin(origins = "*")
public class HistoricoController {

    private static final Logger logger = LoggerFactory.getLogger(HistoricoController.class);

    @Autowired
    private HistoricoService historicoService;

    @Operation(
        summary = "Buscar reuniões com filtros",
        description = "Busca reuniões aplicando diversos filtros como data, status, participantes, duração, etc."
    )
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Busca realizada com sucesso"),
        @ApiResponse(responseCode = "400", description = "Parâmetros de filtro inválidos"),
        @ApiResponse(responseCode = "500", description = "Erro interno do servidor")
    })
    @PostMapping("/buscar")
    public ResponseEntity<Map<String, Object>> buscarComFiltros(
            @Parameter(description = "Filtros para busca", required = true)
            @RequestBody HistoricoFiltroDTO filtro) {

        logger.info("Buscando reuniões com filtros aplicados");

        try {
            // Validar filtros básicos
            if (filtro.getPagina() == null || filtro.getPagina() < 0) {
                filtro.setPagina(0);
            }
            if (filtro.getTamanho() == null || filtro.getTamanho() <= 0 || filtro.getTamanho() > 100) {
                filtro.setTamanho(20);
            }

            Page<Reuniao> reunioes = historicoService.buscarReunioesFiltradas(filtro);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("filtros", filtro);
            response.put("content", reunioes.getContent());
            response.put("pageable", Map.of(
                "pageNumber", reunioes.getNumber(),
                "pageSize", reunioes.getSize(),
                "totalElements", reunioes.getTotalElements(),
                "totalPages", reunioes.getTotalPages(),
                "first", reunioes.isFirst(),
                "last", reunioes.isLast()
            ));

            logger.info("Encontradas {} reuniões com os filtros aplicados", reunioes.getTotalElements());
            return ResponseEntity.ok(response);

        } catch (IllegalArgumentException e) {
            logger.error("Erro de validação nos filtros: {}", e.getMessage());
            Map<String, Object> errorResponse = createErrorResponse("Filtros inválidos", e.getMessage());
            return ResponseEntity.badRequest().body(errorResponse);

        } catch (Exception e) {
            logger.error("Erro interno na busca com filtros", e);
            Map<String, Object> errorResponse = createErrorResponse("Erro interno", 
                "Falha na busca com filtros");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

    @Operation(
        summary = "Buscar por palavra-chave",
        description = "Busca reuniões por palavra-chave no título ou conteúdo da transcrição"
    )
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Busca realizada com sucesso"),
        @ApiResponse(responseCode = "400", description = "Palavra-chave inválida")
    })
    @GetMapping("/buscar-palavra")
    public ResponseEntity<Map<String, Object>> buscarPorPalavraChave(
            @Parameter(description = "Palavra-chave para busca", required = true)
            @RequestParam String palavraChave,
            
            @Parameter(description = "Número da página (início em 0)")
            @RequestParam(defaultValue = "0") int pagina,
            
            @Parameter(description = "Tamanho da página")
            @RequestParam(defaultValue = "20") int tamanho) {

        logger.info("Buscando reuniões por palavra-chave: {}", palavraChave);

        try {
            if (palavraChave == null || palavraChave.trim().length() < 2) {
                Map<String, Object> errorResponse = createErrorResponse("Palavra-chave inválida", 
                    "A palavra-chave deve ter pelo menos 2 caracteres");
                return ResponseEntity.badRequest().body(errorResponse);
            }

            if (tamanho <= 0 || tamanho > 100) tamanho = 20;
            if (pagina < 0) pagina = 0;

            Pageable pageable = PageRequest.of(pagina, tamanho);
            Page<Reuniao> reunioes = historicoService.buscarPorPalavraChave(palavraChave, pageable);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("palavraChave", palavraChave);
            response.put("content", reunioes.getContent());
            response.put("pageable", Map.of(
                "pageNumber", reunioes.getNumber(),
                "pageSize", reunioes.getSize(),
                "totalElements", reunioes.getTotalElements(),
                "totalPages", reunioes.getTotalPages()
            ));

            logger.info("Encontradas {} reuniões para palavra-chave: {}", reunioes.getTotalElements(), palavraChave);
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            logger.error("Erro na busca por palavra-chave: {}", palavraChave, e);
            Map<String, Object> errorResponse = createErrorResponse("Erro na busca", 
                "Falha na busca por palavra-chave");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

    @Operation(
        summary = "Listar reuniões recentes",
        description = "Retorna lista das reuniões mais recentes"
    )
    @ApiResponse(responseCode = "200", description = "Lista obtida com sucesso")
    @GetMapping("/recentes")
    public ResponseEntity<Map<String, Object>> listarReuniaoesRecentes(
            @Parameter(description = "Quantidade de dias para considerar como recente")
            @RequestParam(defaultValue = "7") int dias) {

        logger.info("Listando reuniões dos últimos {} dias", dias);

        try {
            if (dias <= 0 || dias > 365) {
                dias = 7; // Padrão de 7 dias
            }

            List<Reuniao> reunioes = historicoService.listarReuniaoesRecentes(dias);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("diasConsiderados", dias);
            response.put("total", reunioes.size());
            response.put("reunioes", reunioes);

            logger.info("Encontradas {} reuniões recentes", reunioes.size());
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            logger.error("Erro ao listar reuniões recentes", e);
            Map<String, Object> errorResponse = createErrorResponse("Erro interno", 
                "Falha ao listar reuniões recentes");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

    @Operation(
        summary = "Estatísticas do histórico",
        description = "Retorna estatísticas sobre o histórico de reuniões"
    )
    @ApiResponse(responseCode = "200", description = "Estatísticas obtidas com sucesso")
    @GetMapping("/estatisticas")
    public ResponseEntity<Map<String, Object>> obterEstatisticas() {
        logger.info("Obtendo estatísticas do histórico");

        try {
            Map<String, Object> estatisticas = historicoService.obterEstatisticasHistorico();

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("estatisticas", estatisticas);
            response.put("timestamp", java.time.LocalDateTime.now());

            logger.info("Estatísticas do histórico obtidas com sucesso");
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            logger.error("Erro ao obter estatísticas do histórico", e);
            Map<String, Object> errorResponse = createErrorResponse("Erro interno", 
                "Falha ao obter estatísticas");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

    @Operation(
        summary = "Buscar por período",
        description = "Busca reuniões em um período específico"
    )
    @ApiResponse(responseCode = "200", description = "Busca realizada com sucesso")
    @GetMapping("/periodo")
    public ResponseEntity<Map<String, Object>> buscarPorPeriodo(
            @Parameter(description = "Data de início (yyyy-MM-dd)")
            @RequestParam String dataInicio,
            
            @Parameter(description = "Data de fim (yyyy-MM-dd)")
            @RequestParam String dataFim,
            
            @Parameter(description = "Número da página")
            @RequestParam(defaultValue = "0") int pagina,
            
            @Parameter(description = "Tamanho da página")
            @RequestParam(defaultValue = "20") int tamanho) {

        logger.info("Buscando reuniões no período: {} a {}", dataInicio, dataFim);

        try {
            // Criar filtro com as datas
            HistoricoFiltroDTO filtro = new HistoricoFiltroDTO();
            filtro.setDataInicio(LocalDate.parse(dataInicio));
            filtro.setDataFim(LocalDate.parse(dataFim));
            filtro.setPagina(Math.max(0, pagina));
            filtro.setTamanho(Math.max(1, Math.min(100, tamanho)));

            Page<Reuniao> reunioes = historicoService.buscarReunioesFiltradas(filtro);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("periodo", Map.of("inicio", dataInicio, "fim", dataFim));
            response.put("content", reunioes.getContent());
            response.put("pageable", Map.of(
                "pageNumber", reunioes.getNumber(),
                "pageSize", reunioes.getSize(),
                "totalElements", reunioes.getTotalElements(),
                "totalPages", reunioes.getTotalPages()
            ));

            logger.info("Encontradas {} reuniões no período especificado", reunioes.getTotalElements());
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            logger.error("Erro na busca por período: {} a {}", dataInicio, dataFim, e);
            Map<String, Object> errorResponse = createErrorResponse("Erro na busca", 
                "Falha na busca por período. Verifique o formato das datas (yyyy-MM-dd)");
            return ResponseEntity.badRequest().body(errorResponse);
        }
    }

    @Operation(
        summary = "Buscar por status",
        description = "Busca reuniões por status de transcrição ou análise"
    )
    @ApiResponse(responseCode = "200", description = "Busca realizada com sucesso")
    @GetMapping("/status")
    public ResponseEntity<Map<String, Object>> buscarPorStatus(
            @Parameter(description = "Status da transcrição")
            @RequestParam(required = false) String statusTranscricao,
            
            @Parameter(description = "Status da análise")
            @RequestParam(required = false) String statusAnalise,
            
            @Parameter(description = "Número da página")
            @RequestParam(defaultValue = "0") int pagina,
            
            @Parameter(description = "Tamanho da página")
            @RequestParam(defaultValue = "20") int tamanho) {

        logger.info("Buscando reuniões por status - Transcrição: {}, Análise: {}", 
                   statusTranscricao, statusAnalise);

        try {
            HistoricoFiltroDTO filtro = new HistoricoFiltroDTO();
            filtro.setStatusTranscricao(statusTranscricao);
            filtro.setStatusAnalise(statusAnalise);
            filtro.setPagina(Math.max(0, pagina));
            filtro.setTamanho(Math.max(1, Math.min(100, tamanho)));

            Page<Reuniao> reunioes = historicoService.buscarReunioesFiltradas(filtro);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("filtros", Map.of(
                "statusTranscricao", statusTranscricao != null ? statusTranscricao : "todos",
                "statusAnalise", statusAnalise != null ? statusAnalise : "todos"
            ));
            response.put("content", reunioes.getContent());
            response.put("pageable", Map.of(
                "pageNumber", reunioes.getNumber(),
                "pageSize", reunioes.getSize(),
                "totalElements", reunioes.getTotalElements(),
                "totalPages", reunioes.getTotalPages()
            ));

            logger.info("Encontradas {} reuniões com os status especificados", reunioes.getTotalElements());
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            logger.error("Erro na busca por status", e);
            Map<String, Object> errorResponse = createErrorResponse("Erro na busca", 
                "Falha na busca por status");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

    @Operation(
        summary = "Status disponíveis",
        description = "Retorna lista de todos os status possíveis para filtros"
    )
    @ApiResponse(responseCode = "200", description = "Lista obtida com sucesso")
    @GetMapping("/status-disponiveis")
    public ResponseEntity<Map<String, Object>> listarStatusDisponiveis() {
        logger.info("Listando status disponíveis para filtros");

        Map<String, Object> response = new HashMap<>();
        response.put("statusTranscricao", List.of("PENDENTE", "EM_PROCESSAMENTO", "CONCLUIDA", "ERRO"));
        response.put("statusAnalise", List.of("PENDENTE", "EM_PROCESSAMENTO", "CONCLUIDA", "ERRO"));
        response.put("ordenacao", List.of("DATA_ASC", "DATA_DESC", "TITULO_ASC", "TITULO_DESC", "DURACAO_ASC", "DURACAO_DESC"));

        return ResponseEntity.ok(response);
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
