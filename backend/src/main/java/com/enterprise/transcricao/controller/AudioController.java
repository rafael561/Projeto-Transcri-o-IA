package com.enterprise.transcricao.controller;

import com.enterprise.transcricao.dto.UploadAudioDTO;
import com.enterprise.transcricao.model.entity.Reuniao;
import com.enterprise.transcricao.service.AudioService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/audio")
@Tag(name = "Áudio", description = "Operações de upload e gerenciamento de arquivos de áudio")
@CrossOrigin(origins = "*")
public class AudioController {

    private static final Logger logger = LoggerFactory.getLogger(AudioController.class);

    @Autowired
    private AudioService audioService;

    @Operation(
        summary = "Upload de arquivo de áudio/vídeo",
        description = "Faz upload de arquivo de áudio ou vídeo para posterior transcrição"
    )
    @ApiResponses(value = {
        @ApiResponse(responseCode = "201", description = "Arquivo enviado com sucesso"),
        @ApiResponse(responseCode = "400", description = "Arquivo inválido ou dados incorretos"),
        @ApiResponse(responseCode = "413", description = "Arquivo muito grande"),
        @ApiResponse(responseCode = "500", description = "Erro interno do servidor")
    })
    @PostMapping(value = "/upload", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Map<String, Object>> uploadAudio(
            @Parameter(description = "Arquivo de áudio ou vídeo", required = true)
            @RequestParam("file") MultipartFile file,
            
            @Parameter(description = "Título da reunião", required = true)
            @RequestParam("titulo") String titulo,
            
            @Parameter(description = "Data da reunião no formato ISO (yyyy-MM-ddTHH:mm:ss)", required = true)
            @RequestParam("dataReuniao") String dataReuniao,
            
            @Parameter(description = "Duração em minutos (opcional)")
            @RequestParam(required = false) Integer duracao,
            
            @Parameter(description = "Descrição adicional (opcional)")
            @RequestParam(required = false) String descricao) {

        logger.info("Iniciando upload de arquivo: {}", file.getOriginalFilename());

        try {
            // Criar DTO de upload
            UploadAudioDTO uploadDTO = new UploadAudioDTO();
            uploadDTO.setTitulo(titulo);
            uploadDTO.setDataReuniao(java.time.LocalDateTime.parse(dataReuniao));
            uploadDTO.setDuracao(duracao);
            uploadDTO.setNomeArquivo(file.getOriginalFilename());
            uploadDTO.setTipoArquivo(file.getContentType());
            uploadDTO.setTamanhoArquivo(file.getSize());
            uploadDTO.setDescricao(descricao);

            // Fazer upload
            Reuniao reuniao = audioService.uploadAudioFile(file, uploadDTO);

            // Preparar resposta
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Arquivo enviado com sucesso");
            response.put("reuniaoId", reuniao.getId());
            response.put("titulo", reuniao.getTitulo());
            response.put("dataReuniao", reuniao.getDataReuniao());
            response.put("duracao", reuniao.getDuracao());
            response.put("statusTranscricao", reuniao.getStatusTranscricao());
            response.put("arquivo", reuniao.getArquivoAudio());

            logger.info("Upload concluído com sucesso. Reunião ID: {}", reuniao.getId());
            return ResponseEntity.status(HttpStatus.CREATED).body(response);

        } catch (IllegalArgumentException e) {
            logger.error("Erro de validação no upload: {}", e.getMessage());
            Map<String, Object> errorResponse = createErrorResponse("Dados inválidos", e.getMessage());
            return ResponseEntity.badRequest().body(errorResponse);

        } catch (Exception e) {
            logger.error("Erro interno no upload", e);
            Map<String, Object> errorResponse = createErrorResponse("Erro interno", "Falha no processamento do arquivo");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

    @Operation(
        summary = "Análise de arquivo de áudio",
        description = "Obtém informações detalhadas sobre o arquivo de áudio (duração, formato, etc.)"
    )
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Informações obtidas com sucesso"),
        @ApiResponse(responseCode = "404", description = "Arquivo não encontrado"),
        @ApiResponse(responseCode = "500", description = "Erro na análise do arquivo")
    })
    @GetMapping("/analisar/{reuniaoId}")
    public ResponseEntity<Map<String, Object>> analisarArquivoAudio(
            @Parameter(description = "ID da reunião", required = true)
            @PathVariable Long reuniaoId) {

        logger.info("Analisando arquivo de áudio para reunião ID: {}", reuniaoId);

        try {
            // Em produção, buscar o caminho do arquivo pela reunião
            // Por simplicidade, simulando análise
            Map<String, Object> analise = new HashMap<>();
            analise.put("reuniaoId", reuniaoId);
            analise.put("status", "Análise em desenvolvimento");
            analise.put("message", "Funcionalidade de análise detalhada será implementada em breve");

            return ResponseEntity.ok(analise);

        } catch (Exception e) {
            logger.error("Erro na análise do arquivo para reunião ID: {}", reuniaoId, e);
            Map<String, Object> errorResponse = createErrorResponse("Erro na análise", "Não foi possível analisar o arquivo");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

    @Operation(
        summary = "Listar formatos suportados",
        description = "Retorna lista de formatos de áudio e vídeo suportados pelo sistema"
    )
    @ApiResponse(responseCode = "200", description = "Lista de formatos obtida com sucesso")
    @GetMapping("/formatos-suportados")
    public ResponseEntity<Map<String, Object>> listarFormatosSuportados() {
        logger.info("Listando formatos de arquivo suportados");

        List<String> formatosSuportados = audioService.getSupportedFormats();

        Map<String, Object> response = new HashMap<>();
        response.put("formatosSuportados", formatosSuportados);
        response.put("tamanhoMaximo", "100 MB");
        response.put("observacoes", "Arquivos de vídeo terão apenas o áudio extraído para transcrição");

        return ResponseEntity.ok(response);
    }

    @Operation(
        summary = "Verificar espaço disponível",
        description = "Retorna informações sobre espaço disponível no servidor"
    )
    @ApiResponse(responseCode = "200", description = "Informações de espaço obtidas com sucesso")
    @GetMapping("/espaco-disponivel")
    public ResponseEntity<Map<String, Object>> verificarEspacoDisponivel() {
        logger.info("Verificando espaço disponível no servidor");

        long espacoDisponivel = audioService.getAvailableDiskSpace();

        Map<String, Object> response = new HashMap<>();
        response.put("espacoDisponivelBytes", espacoDisponivel);
        response.put("espacoDisponivelMB", espacoDisponivel / (1024 * 1024));
        response.put("espacoDisponivelGB", espacoDisponivel / (1024 * 1024 * 1024));

        return ResponseEntity.ok(response);
    }

    @Operation(
        summary = "Limpeza de arquivos antigos",
        description = "Remove arquivos antigos para liberar espaço (apenas administradores)"
    )
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Limpeza executada com sucesso"),
        @ApiResponse(responseCode = "400", description = "Parâmetros inválidos")
    })
    @DeleteMapping("/limpeza")
    public ResponseEntity<Map<String, Object>> limparArquivosAntigos(
            @Parameter(description = "Dias de antiguidade para remoção (padrão: 30)")
            @RequestParam(defaultValue = "30") int diasAntigos) {

        logger.info("Iniciando limpeza de arquivos com mais de {} dias", diasAntigos);

        if (diasAntigos < 1 || diasAntigos > 365) {
            Map<String, Object> errorResponse = createErrorResponse("Parâmetro inválido", "Dias deve estar entre 1 e 365");
            return ResponseEntity.badRequest().body(errorResponse);
        }

        try {
            audioService.cleanupOldFiles(diasAntigos);

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "Limpeza executada com sucesso");
            response.put("diasAntigos", diasAntigos);

            logger.info("Limpeza de arquivos concluída");
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            logger.error("Erro na limpeza de arquivos", e);
            Map<String, Object> errorResponse = createErrorResponse("Erro na limpeza", "Falha durante a remoção de arquivos");
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(errorResponse);
        }
    }

    @Operation(
        summary = "Validar arquivo sem upload",
        description = "Valida se um arquivo pode ser aceito pelo sistema sem fazer upload"
    )
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Arquivo válido"),
        @ApiResponse(responseCode = "400", description = "Arquivo inválido")
    })
    @PostMapping(value = "/validar", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Map<String, Object>> validarArquivo(
            @Parameter(description = "Arquivo para validação", required = true)
            @RequestParam("file") MultipartFile file) {

        logger.info("Validando arquivo: {}", file.getOriginalFilename());

        try {
            audioService.validateFile(file);

            Map<String, Object> response = new HashMap<>();
            response.put("valido", true);
            response.put("message", "Arquivo válido e pode ser enviado");
            response.put("nomeArquivo", file.getOriginalFilename());
            response.put("tamanho", file.getSize());
            response.put("tipoMIME", file.getContentType());

            return ResponseEntity.ok(response);

        } catch (IllegalArgumentException e) {
            logger.warn("Arquivo inválido: {}", e.getMessage());
            Map<String, Object> response = new HashMap<>();
            response.put("valido", false);
            response.put("erro", e.getMessage());
            response.put("nomeArquivo", file.getOriginalFilename());

            return ResponseEntity.badRequest().body(response);
        } catch (Exception e) {
            logger.error("Erro na validação do arquivo", e);
            Map<String, Object> errorResponse = createErrorResponse("Erro na validação", "Falha durante a validação");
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
