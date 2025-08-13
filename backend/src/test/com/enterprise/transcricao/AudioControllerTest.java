package com.enterprise.transcricao;

import com.enterprise.transcricao.controller.AudioController;
import com.enterprise.transcricao.dto.ApiResponse;
import com.enterprise.transcricao.dto.UploadResponse;
import com.enterprise.transcricao.service.AudioService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDate;
import java.util.Arrays;
import java.util.Map;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(AudioController.class)
class AudioControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private AudioService audioService;

    @Autowired
    private ObjectMapper objectMapper;

    private UploadResponse uploadResponse;
    private Map<String, Object> formatosSuportados;

    @BeforeEach
    void setUp() {
        uploadResponse = UploadResponse.builder()
                .reuniaoId(1L)
                .status("PENDENTE")
                .arquivoId("test-file-id")
                .nomeArquivo("test-audio.mp3")
                .tamanho(1024L)
                .build();

        formatosSuportados = Map.of(
                "formatosSuportados", Arrays.asList(".mp3", ".wav", ".m4a", ".mp4"),
                "tamanhoMaximo", "100MB",
                "observacoes", "Arquivos de vídeo serão convertidos para áudio"
        );
    }

    @Test
    void deveRealizarUploadComSucesso() throws Exception {
        // Given
        MockMultipartFile arquivo = new MockMultipartFile(
                "arquivo",
                "test-audio.mp3",
                "audio/mpeg",
                "audio content".getBytes()
        );

        when(audioService.processarUpload(any(), anyString(), any(), any(), anyString(), any(), anyString()))
                .thenReturn(uploadResponse);

        // When & Then
        mockMvc.perform(multipart("/audio/upload")
                        .file(arquivo)
                        .param("titulo", "Reunião de Teste")
                        .param("dataReuniao", "2024-01-15")
                        .param("duracao", "60")
                        .param("descricao", "Descrição da reunião")
                        .param("participantesEsperados", "João,Maria")
                        .param("idioma", "pt-BR"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.sucesso").value(true))
                .andExpect(jsonPath("$.data.reuniaoId").value(1))
                .andExpect(jsonPath("$.data.status").value("PENDENTE"))
                .andExpect(jsonPath("$.data.nomeArquivo").value("test-audio.mp3"));
    }

    @Test
    void deveFalharUploadSemArquivo() throws Exception {
        mockMvc.perform(multipart("/audio/upload")
                        .param("titulo", "Reunião de Teste")
                        .param("dataReuniao", "2024-01-15"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void deveFalharUploadComTituloVazio() throws Exception {
        MockMultipartFile arquivo = new MockMultipartFile(
                "arquivo",
                "test-audio.mp3",
                "audio/mpeg",
                "audio content".getBytes()
        );

        mockMvc.perform(multipart("/audio/upload")
                        .file(arquivo)
                        .param("titulo", "")
                        .param("dataReuniao", "2024-01-15"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void deveFalharUploadComDataInvalida() throws Exception {
        MockMultipartFile arquivo = new MockMultipartFile(
                "arquivo",
                "test-audio.mp3",
                "audio/mpeg",
                "audio content".getBytes()
        );

        mockMvc.perform(multipart("/audio/upload")
                        .file(arquivo)
                        .param("titulo", "Reunião de Teste")
                        .param("dataReuniao", "data-invalida"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void deveFalharUploadComArquivoMuitoGrande() throws Exception {
        // Given
        MockMultipartFile arquivo = new MockMultipartFile(
                "arquivo",
                "huge-audio.mp3",
                "audio/mpeg",
                new byte[1024 * 1024 * 200] // 200MB
        );

        when(audioService.processarUpload(any(), anyString(), any(), any(), anyString(), any(), anyString()))
                .thenThrow(new IllegalArgumentException("Arquivo muito grande"));

        // When & Then
        mockMvc.perform(multipart("/audio/upload")
                        .file(arquivo)
                        .param("titulo", "Reunião de Teste")
                        .param("dataReuniao", "2024-01-15"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void deveFalharUploadComFormatoNaoSuportado() throws Exception {
        // Given
        MockMultipartFile arquivo = new MockMultipartFile(
                "arquivo",
                "document.txt",
                "text/plain",
                "text content".getBytes()
        );

        when(audioService.processarUpload(any(), anyString(), any(), any(), anyString(), any(), anyString()))
                .thenThrow(new IllegalArgumentException("Formato não suportado"));

        // When & Then
        mockMvc.perform(multipart("/audio/upload")
                        .file(arquivo)
                        .param("titulo", "Reunião de Teste")
                        .param("dataReuniao", "2024-01-15"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void deveRetornarFormatosSuportados() throws Exception {
        // Given
        when(audioService.obterFormatosSuportados()).thenReturn(formatosSuportados);

        // When & Then
        mockMvc.perform(get("/audio/formatos-suportados"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.formatosSuportados").isArray())
                .andExpect(jsonPath("$.formatosSuportados[0]").value(".mp3"))
                .andExpect(jsonPath("$.tamanhoMaximo").value("100MB"))
                .andExpect(jsonPath("$.observacoes").exists());
    }

    @Test
    void deveRetornarErroInternoQuandoServicoFalha() throws Exception {
        // Given
        MockMultipartFile arquivo = new MockMultipartFile(
                "arquivo",
                "test-audio.mp3",
                "audio/mpeg",
                "audio content".getBytes()
        );

        when(audioService.processarUpload(any(), anyString(), any(), any(), anyString(), any(), anyString()))
                .thenThrow(new RuntimeException("Erro interno do serviço"));

        // When & Then
        mockMvc.perform(multipart("/audio/upload")
                        .file(arquivo)
                        .param("titulo", "Reunião de Teste")
                        .param("dataReuniao", "2024-01-15"))
                .andExpect(status().isInternalServerError());
    }

    @Test
    void deveValidarParametrosObrigatorios() throws Exception {
        MockMultipartFile arquivo = new MockMultipartFile(
                "arquivo",
                "test-audio.mp3",
                "audio/mpeg",
                "audio content".getBytes()
        );

        // Teste sem título
        mockMvc.perform(multipart("/audio/upload")
                        .file(arquivo)
                        .param("dataReuniao", "2024-01-15"))
                .andExpect(status().isBadRequest());

        // Teste sem data
        mockMvc.perform(multipart("/audio/upload")
                        .file(arquivo)
                        .param("titulo", "Reunião de Teste"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void devePermitirParametrosOpcionais() throws Exception {
        // Given
        MockMultipartFile arquivo = new MockMultipartFile(
                "arquivo",
                "test-audio.mp3",
                "audio/mpeg",
                "audio content".getBytes()
        );

        when(audioService.processarUpload(any(), anyString(), any(), any(), anyString(), any(), anyString()))
                .thenReturn(uploadResponse);

        // When & Then - Apenas parâmetros obrigatórios
        mockMvc.perform(multipart("/audio/upload")
                        .file(arquivo)
                        .param("titulo", "Reunião de Teste")
                        .param("dataReuniao", "2024-01-15"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.sucesso").value(true));
    }

    @Test
    void deveProcessarListaDeParticipantes() throws Exception {
        // Given
        MockMultipartFile arquivo = new MockMultipartFile(
                "arquivo",
                "test-audio.mp3",
                "audio/mpeg",
                "audio content".getBytes()
        );

        when(audioService.processarUpload(any(), anyString(), any(), any(), anyString(), any(), anyString()))
                .thenReturn(uploadResponse);

        // When & Then
        mockMvc.perform(multipart("/audio/upload")
                        .file(arquivo)
                        .param("titulo", "Reunião de Teste")
                        .param("dataReuniao", "2024-01-15")
                        .param("participantesEsperados", "João Silva")
                        .param("participantesEsperados", "Maria Santos")
                        .param("participantesEsperados", "Pedro Costa"))
                .andExpect(status().isOk());
    }
}
