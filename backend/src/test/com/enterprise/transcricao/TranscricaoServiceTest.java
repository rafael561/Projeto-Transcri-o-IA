package com.enterprise.transcricao;

import com.enterprise.transcricao.entity.Reuniao;
import com.enterprise.transcricao.entity.Transcricao;
import com.enterprise.transcricao.enums.StatusTranscricao;
import com.enterprise.transcricao.repository.TranscricaoRepository;
import com.enterprise.transcricao.service.ReuniaoService;
import com.enterprise.transcricao.service.TranscricaoService;
import com.enterprise.transcricao.service.TranskriptorService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class TranscricaoServiceTest {

    @Mock
    private TranscricaoRepository transcricaoRepository;

    @Mock
    private ReuniaoService reuniaoService;

    @Mock
    private TranskriptorService transkriptorService;

    @InjectMocks
    private TranscricaoService transcricaoService;

    private Reuniao reuniao;
    private Transcricao transcricao;

    @BeforeEach
    void setUp() {
        reuniao = new Reuniao();
        reuniao.setId(1L);
        reuniao.setTitulo("Reunião de Teste");
        reuniao.setArquivoAudio("/path/to/audio.mp3");
        reuniao.setStatusTranscricao(StatusTranscricao.PENDENTE);

        transcricao = new Transcricao();
        transcricao.setId(1L);
        transcricao.setReuniaoId(1L);
        transcricao.setTextoCompleto("Texto da transcrição de teste");
        transcricao.setStatus(StatusTranscricao.CONCLUIDA);
        transcricao.setDataProcessamento(LocalDateTime.now());
    }

    @Test
    void deveIniciarTranscricaoComSucesso() {
        // Given
        when(reuniaoService.buscarPorId(1L)).thenReturn(reuniao);
        when(transcricaoRepository.findByReuniaoId(1L)).thenReturn(Optional.empty());
        when(transkriptorService.processarTranscricao(anyString(), anyString())).thenReturn("job-123");
        when(transcricaoRepository.save(any(Transcricao.class))).thenReturn(transcricao);

        // When
        String jobId = transcricaoService.iniciarTranscricao(1L);

        // Then
        assertNotNull(jobId);
        assertEquals("job-123", jobId);
        verify(transcricaoRepository, times(1)).save(any(Transcricao.class));
        verify(reuniaoService, times(1)).atualizarStatusTranscricao(1L, StatusTranscricao.EM_PROCESSAMENTO);
    }

    @Test
    void deveLancarExcecaoQuandoReuniaoNaoExiste() {
        // Given
        when(reuniaoService.buscarPorId(1L)).thenReturn(null);

        // When & Then
        assertThrows(IllegalArgumentException.class, 
                () -> transcricaoService.iniciarTranscricao(1L));
        verify(transcricaoRepository, never()).save(any());
    }

    @Test
    void deveLancarExcecaoQuandoTranscricaoJaExiste() {
        // Given
        when(reuniaoService.buscarPorId(1L)).thenReturn(reuniao);
        when(transcricaoRepository.findByReuniaoId(1L)).thenReturn(Optional.of(transcricao));

        // When & Then
        assertThrows(IllegalStateException.class, 
                () -> transcricaoService.iniciarTranscricao(1L));
        verify(transkriptorService, never()).processarTranscricao(anyString(), anyString());
    }

    @Test
    void deveLancarExcecaoQuandoReuniaoNaoPossuiAudio() {
        // Given
        reuniao.setArquivoAudio(null);
        when(reuniaoService.buscarPorId(1L)).thenReturn(reuniao);

        // When & Then
        assertThrows(IllegalStateException.class, 
                () -> transcricaoService.iniciarTranscricao(1L));
        verify(transkriptorService, never()).processarTranscricao(anyString(), anyString());
    }

    @Test
    void deveBuscarTranscricaoPorReuniaoId() {
        // Given
        when(transcricaoRepository.findByReuniaoId(1L)).thenReturn(Optional.of(transcricao));

        // When
        Transcricao resultado = transcricaoService.buscarPorReuniaoId(1L);

        // Then
        assertNotNull(resultado);
        assertEquals(1L, resultado.getReuniaoId());
        assertEquals("Texto da transcrição de teste", resultado.getTextoCompleto());
    }

    @Test
    void deveRetornarNullQuandoTranscricaoNaoExiste() {
        // Given
        when(transcricaoRepository.findByReuniaoId(1L)).thenReturn(Optional.empty());

        // When
        Transcricao resultado = transcricaoService.buscarPorReuniaoId(1L);

        // Then
        assertNull(resultado);
    }

    @Test
    void deveObterTextoSimplesComSucesso() {
        // Given
        when(transcricaoRepository.findByReuniaoId(1L)).thenReturn(Optional.of(transcricao));

        // When
        String resultado = transcricaoService.obterTexto(1L, false);

        // Then
        assertNotNull(resultado);
        assertEquals("Texto da transcrição de teste", resultado);
    }

    @Test
    void deveObterTextoComTimestampsComSucesso() {
        // Given
        transcricao.setTextoComTimestamps("[00:01] Texto com timestamps");
        when(transcricaoRepository.findByReuniaoId(1L)).thenReturn(Optional.of(transcricao));

        // When
        String resultado = transcricaoService.obterTexto(1L, true);

        // Then
        assertNotNull(resultado);
        assertEquals("[00:01] Texto com timestamps", resultado);
    }

    @Test
    void deveRetornarTextoSimplesQuandoTimestampsNaoDisponivel() {
        // Given
        transcricao.setTextoComTimestamps(null);
        when(transcricaoRepository.findByReuniaoId(1L)).thenReturn(Optional.of(transcricao));

        // When
        String resultado = transcricaoService.obterTexto(1L, true);

        // Then
        assertNotNull(resultado);
        assertEquals("Texto da transcrição de teste", resultado);
    }

    @Test
    void deveLancarExcecaoQuandoTextoNaoDisponivel() {
        // Given
        when(transcricaoRepository.findByReuniaoId(1L)).thenReturn(Optional.empty());

        // When & Then
        assertThrows(IllegalArgumentException.class, 
                () -> transcricaoService.obterTexto(1L, false));
    }

    @Test
    void deveVerificarStatusTranscricao() {
        // Given
        when(transcricaoRepository.findByReuniaoId(1L)).thenReturn(Optional.of(transcricao));

        // When
        StatusTranscricao status = transcricaoService.obterStatus(1L);

        // Then
        assertEquals(StatusTranscricao.CONCLUIDA, status);
    }

    @Test
    void deveRetornarPendenteQuandoTranscricaoNaoExiste() {
        // Given
        when(transcricaoRepository.findByReuniaoId(1L)).thenReturn(Optional.empty());

        // When
        StatusTranscricao status = transcricaoService.obterStatus(1L);

        // Then
        assertEquals(StatusTranscricao.PENDENTE, status);
    }

    @Test
    void deveProcessarCallbackComSucesso() {
        // Given
        transcricao.setStatus(StatusTranscricao.EM_PROCESSAMENTO);
        transcricao.setJobId("job-123");
        when(transcricaoRepository.findByJobId("job-123")).thenReturn(Optional.of(transcricao));
        when(transkriptorService.obterResultado("job-123")).thenReturn("Resultado da transcrição");
        when(transcricaoRepository.save(any(Transcricao.class))).thenReturn(transcricao);

        // When
        transcricaoService.processarCallback("job-123", "COMPLETED");

        // Then
        verify(transcricaoRepository, times(1)).save(any(Transcricao.class));
        verify(reuniaoService, times(1)).atualizarStatusTranscricao(1L, StatusTranscricao.CONCLUIDA);
    }

    @Test
    void deveProcessarCallbackComErro() {
        // Given
        transcricao.setStatus(StatusTranscricao.EM_PROCESSAMENTO);
        transcricao.setJobId("job-123");
        when(transcricaoRepository.findByJobId("job-123")).thenReturn(Optional.of(transcricao));

        // When
        transcricaoService.processarCallback("job-123", "FAILED");

        // Then
        verify(transcricaoRepository, times(1)).save(any(Transcricao.class));
        verify(reuniaoService, times(1)).atualizarStatusTranscricao(1L, StatusTranscricao.ERRO);
    }

    @Test
    void deveIgnorarCallbackParaJobInexistente() {
        // Given
        when(transcricaoRepository.findByJobId("job-123")).thenReturn(Optional.empty());

        // When
        transcricaoService.processarCallback("job-123", "COMPLETED");

        // Then
        verify(transcricaoRepository, never()).save(any());
        verify(reuniaoService, never()).atualizarStatusTranscricao(anyLong(), any());
    }

    @Test
    void deveReprocessarTranscricaoComSucesso() {
        // Given
        when(transcricaoRepository.findByReuniaoId(1L)).thenReturn(Optional.of(transcricao));
        when(reuniaoService.buscarPorId(1L)).thenReturn(reuniao);
        when(transkriptorService.processarTranscricao(anyString(), anyString())).thenReturn("job-456");
        when(transcricaoRepository.save(any(Transcricao.class))).thenReturn(transcricao);

        // When
        String jobId = transcricaoService.reprocessarTranscricao(1L);

        // Then
        assertNotNull(jobId);
        assertEquals("job-456", jobId);
        verify(transcricaoRepository, times(1)).save(any(Transcricao.class));
        verify(reuniaoService, times(1)).atualizarStatusTranscricao(1L, StatusTranscricao.EM_PROCESSAMENTO);
    }

    @Test
    void deveLancarExcecaoAoReprocessarTranscricaoInexistente() {
        // Given
        when(transcricaoRepository.findByReuniaoId(1L)).thenReturn(Optional.empty());

        // When & Then
        assertThrows(IllegalArgumentException.class, 
                () -> transcricaoService.reprocessarTranscricao(1L));
    }

    @Test
    void deveExcluirTranscricao() {
        // Given
        when(transcricaoRepository.findByReuniaoId(1L)).thenReturn(Optional.of(transcricao));

        // When
        transcricaoService.excluir(1L);

        // Then
        verify(transcricaoRepository, times(1)).delete(transcricao);
        verify(reuniaoService, times(1)).atualizarStatusTranscricao(1L, StatusTranscricao.PENDENTE);
    }

    @Test
    void naoDeveExcluirTranscricaoInexistente() {
        // Given
        when(transcricaoRepository.findByReuniaoId(1L)).thenReturn(Optional.empty());

        // When
        transcricaoService.excluir(1L);

        // Then
        verify(transcricaoRepository, never()).delete(any());
        verify(reuniaoService, never()).atualizarStatusTranscricao(anyLong(), any());
    }

    @Test
    void deveListarTranscricoesPorStatus() {
        // Given
        when(transcricaoRepository.findByStatus(StatusTranscricao.CONCLUIDA))
                .thenReturn(List.of(transcricao));

        // When
        List<Transcricao> resultado = transcricaoService.listarPorStatus(StatusTranscricao.CONCLUIDA);

        // Then
        assertNotNull(resultado);
        assertEquals(1, resultado.size());
        assertEquals(StatusTranscricao.CONCLUIDA, resultado.get(0).getStatus());
    }

    @Test
    void deveVerificarSeTranscricaoExiste() {
        // Given
        when(transcricaoRepository.findByReuniaoId(1L)).thenReturn(Optional.of(transcricao));

        // When
        boolean existe = transcricaoService.existePorReuniaoId(1L);

        // Then
        assertTrue(existe);
    }

    @Test
    void deveRetornarFalsoQuandoTranscricaoNaoExiste() {
        // Given
        when(transcricaoRepository.findByReuniaoId(1L)).thenReturn(Optional.empty());

        // When
        boolean existe = transcricaoService.existePorReuniaoId(1L);

        // Then
        assertFalse(existe);
    }
}
