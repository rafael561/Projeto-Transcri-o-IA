package com.enterprise.transcricao;

import com.enterprise.transcricao.entity.Analise;
import com.enterprise.transcricao.entity.Relatorio;
import com.enterprise.transcricao.entity.Reuniao;
import com.enterprise.transcricao.entity.Transcricao;
import com.enterprise.transcricao.repository.RelatorioRepository;
import com.enterprise.transcricao.service.AnaliseService;
import com.enterprise.transcricao.service.RelatorioService;
import com.enterprise.transcricao.service.ReuniaoService;
import com.enterprise.transcricao.service.TranscricaoService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class RelatorioServiceTest {

    @Mock
    private RelatorioRepository relatorioRepository;

    @Mock
    private ReuniaoService reuniaoService;

    @Mock
    private TranscricaoService transcricaoService;

    @Mock
    private AnaliseService analiseService;

    @InjectMocks
    private RelatorioService relatorioService;

    private Reuniao reuniao;
    private Transcricao transcricao;
    private Analise analise;
    private Relatorio relatorio;

    @BeforeEach
    void setUp() {
        reuniao = new Reuniao();
        reuniao.setId(1L);
        reuniao.setTitulo("Reunião de Teste");
        reuniao.setDataReuniao(LocalDateTime.now().minusDays(1));
        reuniao.setDuracao(60);

        transcricao = new Transcricao();
        transcricao.setId(1L);
        transcricao.setReuniaoId(1L);
        transcricao.setTextoCompleto("Transcrição de teste");

        analise = new Analise();
        analise.setId(1L);
        analise.setReuniaoId(1L);
        analise.setResumoGeral("Resumo da análise");
        analise.setRiscosIdentificados(Arrays.asList("Risco 1", "Risco 2"));
        analise.setOportunidadesIdentificadas(Arrays.asList("Oportunidade 1"));
        analise.setPrincipaisDecisoes(Arrays.asList("Decisão 1", "Decisão 2"));

        relatorio = new Relatorio();
        relatorio.setId(1L);
        relatorio.setReuniaoId(1L);
        relatorio.setResumoExecutivo("Resumo executivo");
        relatorio.setConclusoes("Conclusões principais");
        relatorio.setProximosPassos(Arrays.asList("Passo 1", "Passo 2"));
    }

    @Test
    void deveGerarRelatorioComSucesso() {
        // Given
        when(reuniaoService.buscarPorId(1L)).thenReturn(reuniao);
        when(transcricaoService.buscarPorReuniaoId(1L)).thenReturn(transcricao);
        when(analiseService.buscarPorReuniaoId(1L)).thenReturn(analise);
        when(relatorioRepository.save(any(Relatorio.class))).thenReturn(relatorio);

        // When
        Relatorio resultado = relatorioService.gerarRelatorio(1L);

        // Then
        assertNotNull(resultado);
        assertEquals(1L, resultado.getReuniaoId());
        verify(relatorioRepository, times(1)).save(any(Relatorio.class));
    }

    @Test
    void deveLancarExcecaoQuandoReuniaoNaoExiste() {
        // Given
        when(reuniaoService.buscarPorId(1L)).thenReturn(null);

        // When & Then
        assertThrows(IllegalArgumentException.class, 
                () -> relatorioService.gerarRelatorio(1L));
        verify(relatorioRepository, never()).save(any());
    }

    @Test
    void deveLancarExcecaoQuandoTranscricaoNaoExiste() {
        // Given
        when(reuniaoService.buscarPorId(1L)).thenReturn(reuniao);
        when(transcricaoService.buscarPorReuniaoId(1L)).thenReturn(null);

        // When & Then
        assertThrows(IllegalArgumentException.class, 
                () -> relatorioService.gerarRelatorio(1L));
        verify(relatorioRepository, never()).save(any());
    }

    @Test
    void deveLancarExcecaoQuandoAnaliseNaoExiste() {
        // Given
        when(reuniaoService.buscarPorId(1L)).thenReturn(reuniao);
        when(transcricaoService.buscarPorReuniaoId(1L)).thenReturn(transcricao);
        when(analiseService.buscarPorReuniaoId(1L)).thenReturn(null);

        // When & Then
        assertThrows(IllegalArgumentException.class, 
                () -> relatorioService.gerarRelatorio(1L));
        verify(relatorioRepository, never()).save(any());
    }

    @Test
    void deveBuscarRelatorioPorReuniaoId() {
        // Given
        when(relatorioRepository.findByReuniaoId(1L)).thenReturn(Optional.of(relatorio));

        // When
        Relatorio resultado = relatorioService.buscarPorReuniaoId(1L);

        // Then
        assertNotNull(resultado);
        assertEquals(1L, resultado.getReuniaoId());
        verify(relatorioRepository, times(1)).findByReuniaoId(1L);
    }

    @Test
    void deveRetornarNullQuandoRelatorioNaoExiste() {
        // Given
        when(relatorioRepository.findByReuniaoId(1L)).thenReturn(Optional.empty());

        // When
        Relatorio resultado = relatorioService.buscarPorReuniaoId(1L);

        // Then
        assertNull(resultado);
    }

    @Test
    void deveAtualizarRelatorioExistente() {
        // Given
        when(relatorioRepository.findByReuniaoId(1L)).thenReturn(Optional.of(relatorio));
        when(reuniaoService.buscarPorId(1L)).thenReturn(reuniao);
        when(transcricaoService.buscarPorReuniaoId(1L)).thenReturn(transcricao);
        when(analiseService.buscarPorReuniaoId(1L)).thenReturn(analise);
        when(relatorioRepository.save(any(Relatorio.class))).thenReturn(relatorio);

        // When
        Relatorio resultado = relatorioService.gerarRelatorio(1L);

        // Then
        assertNotNull(resultado);
        verify(relatorioRepository, times(1)).save(any(Relatorio.class));
    }

    @Test
    void deveGerarFurpsAnaliseCorretamente() {
        // Given
        when(reuniaoService.buscarPorId(1L)).thenReturn(reuniao);
        when(transcricaoService.buscarPorReuniaoId(1L)).thenReturn(transcricao);
        when(analiseService.buscarPorReuniaoId(1L)).thenReturn(analise);
        when(relatorioRepository.save(any(Relatorio.class))).thenAnswer(invocation -> {
            Relatorio rel = invocation.getArgument(0);
            rel.setId(1L);
            return rel;
        });

        // When
        Relatorio resultado = relatorioService.gerarRelatorio(1L);

        // Then
        assertNotNull(resultado);
        assertNotNull(resultado.getFurpsAnalise());
        assertTrue(resultado.getFurpsAnalise().containsKey("funcionalidade"));
        assertTrue(resultado.getFurpsAnalise().containsKey("usabilidade"));
        assertTrue(resultado.getFurpsAnalise().containsKey("confiabilidade"));
        assertTrue(resultado.getFurpsAnalise().containsKey("performance"));
        assertTrue(resultado.getFurpsAnalise().containsKey("suportabilidade"));
    }

    @Test
    void devePreencherMetadadosCorretamente() {
        // Given
        when(reuniaoService.buscarPorId(1L)).thenReturn(reuniao);
        when(transcricaoService.buscarPorReuniaoId(1L)).thenReturn(transcricao);
        when(analiseService.buscarPorReuniaoId(1L)).thenReturn(analise);
        when(relatorioRepository.save(any(Relatorio.class))).thenAnswer(invocation -> {
            Relatorio rel = invocation.getArgument(0);
            rel.setId(1L);
            return rel;
        });

        // When
        Relatorio resultado = relatorioService.gerarRelatorio(1L);

        // Then
        assertNotNull(resultado);
        assertNotNull(resultado.getMetadados());
        assertTrue(resultado.getMetadados().containsKey("versao"));
        assertTrue(resultado.getMetadados().containsKey("dataGeracao"));
        assertTrue(resultado.getMetadados().containsKey("tempoProcessamentoTotal"));
    }

    @Test
    void deveExcluirRelatorio() {
        // Given
        when(relatorioRepository.findByReuniaoId(1L)).thenReturn(Optional.of(relatorio));

        // When
        relatorioService.excluir(1L);

        // Then
        verify(relatorioRepository, times(1)).delete(relatorio);
    }

    @Test
    void naoDeveExcluirRelatorioInexistente() {
        // Given
        when(relatorioRepository.findByReuniaoId(1L)).thenReturn(Optional.empty());

        // When
        relatorioService.excluir(1L);

        // Then
        verify(relatorioRepository, never()).delete(any());
    }

    @Test
    void deveVerificarSeRelatorioExiste() {
        // Given
        when(relatorioRepository.findByReuniaoId(1L)).thenReturn(Optional.of(relatorio));

        // When
        boolean existe = relatorioService.existePorReuniaoId(1L);

        // Then
        assertTrue(existe);
        verify(relatorioRepository, times(1)).findByReuniaoId(1L);
    }

    @Test
    void deveRetornarFalsoQuandoRelatorioNaoExiste() {
        // Given
        when(relatorioRepository.findByReuniaoId(1L)).thenReturn(Optional.empty());

        // When
        boolean existe = relatorioService.existePorReuniaoId(1L);

        // Then
        assertFalse(existe);
    }

    @Test
    void deveGerarResumoExecutivoCorreto() {
        // Given
        when(reuniaoService.buscarPorId(1L)).thenReturn(reuniao);
        when(transcricaoService.buscarPorReuniaoId(1L)).thenReturn(transcricao);
        when(analiseService.buscarPorReuniaoId(1L)).thenReturn(analise);
        when(relatorioRepository.save(any(Relatorio.class))).thenAnswer(invocation -> {
            Relatorio rel = invocation.getArgument(0);
            rel.setId(1L);
            return rel;
        });

        // When
        Relatorio resultado = relatorioService.gerarRelatorio(1L);

        // Then
        assertNotNull(resultado);
        assertNotNull(resultado.getResumoExecutivo());
        assertFalse(resultado.getResumoExecutivo().isEmpty());
    }

    @Test
    void deveGerarProximosPassosCorretos() {
        // Given
        when(reuniaoService.buscarPorId(1L)).thenReturn(reuniao);
        when(transcricaoService.buscarPorReuniaoId(1L)).thenReturn(transcricao);
        when(analiseService.buscarPorReuniaoId(1L)).thenReturn(analise);
        when(relatorioRepository.save(any(Relatorio.class))).thenAnswer(invocation -> {
            Relatorio rel = invocation.getArgument(0);
            rel.setId(1L);
            return rel;
        });

        // When
        Relatorio resultado = relatorioService.gerarRelatorio(1L);

        // Then
        assertNotNull(resultado);
        assertNotNull(resultado.getProximosPassos());
        assertFalse(resultado.getProximosPassos().isEmpty());
    }
}
