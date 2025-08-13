package com.enterprise.transcricao.service;

import com.enterprise.transcricao.dto.HistoricoFiltroDTO;
import com.enterprise.transcricao.model.entity.Reuniao;
import com.enterprise.transcricao.repository.ReuniaoRepository;
import com.enterprise.transcricao.util.DateUtils;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;

@Service
public class HistoricoService {

    private static final Logger logger = LoggerFactory.getLogger(HistoricoService.class);

    @Autowired
    private ReuniaoRepository reuniaoRepository;

    @Autowired
    private DateUtils dateUtils;

    /**
     * Busca reuniões com filtros aplicados
     */
    public Page<Reuniao> buscarReunioesFiltradas(HistoricoFiltroDTO filtro) {
        logger.info("Buscando reuniões com filtros aplicados");

        try {
            // Converter filtros
            LocalDateTime dataInicio = filtro.getDataInicio() != null ? 
                filtro.getDataInicio().atStartOfDay() : null;
            LocalDateTime dataFim = filtro.getDataFim() != null ? 
                filtro.getDataFim().atTime(23, 59, 59) : null;

            Reuniao.StatusTranscricao statusTranscricao = null;
            if (filtro.getStatusTranscricao() != null) {
                statusTranscricao = Reuniao.StatusTranscricao.valueOf(filtro.getStatusTranscricao());
            }

            Reuniao.StatusAnalise statusAnalise = null;
            if (filtro.getStatusAnalise() != null) {
                statusAnalise = Reuniao.StatusAnalise.valueOf(filtro.getStatusAnalise());
            }

            String participante = filtro.getParticipantes() != null && !filtro.getParticipantes().isEmpty() ? 
                filtro.getParticipantes().get(0) : null;

            // Criar Pageable
            Pageable pageable = criarPageable(filtro);

            // Usar query customizada para busca com múltiplos filtros
            Page<Reuniao> reunioes = reuniaoRepository.findByFiltrosCustomizados(
                filtro.getPalavraChave(),
                dataInicio,
                dataFim,
                statusTranscricao,
                statusAnalise,
                filtro.getDuracaoMinima(),
                filtro.getDuracaoMaxima(),
                participante,
                pageable
            );

            logger.info("Encontradas {} reuniões com os filtros aplicados", reunioes.getTotalElements());
            return reunioes;

        } catch (Exception e) {
            logger.error("Erro ao buscar reuniões filtradas", e);
            throw new RuntimeException("Falha na busca filtrada", e);
        }
    }

    /**
     * Busca por palavra-chave na transcrição
     */
    public Page<Reuniao> buscarPorPalavraChave(String palavraChave, Pageable pageable) {
        logger.info("Buscando reuniões por palavra-chave: {}", palavraChave);

        if (palavraChave == null || palavraChave.trim().isEmpty()) {
            return reuniaoRepository.findAllByOrderByDataReuniaoDesc(pageable);
        }

        // Buscar primeiro por título
        Page<Reuniao> reunioesPorTitulo = reuniaoRepository.findByTituloContainingIgnoreCase(palavraChave, pageable);
        
        // Se não encontrar suficientes resultados, buscar na transcrição
        if (reunioesPorTitulo.getTotalElements() < pageable.getPageSize()) {
            Page<Reuniao> reunioesPorTranscricao = reuniaoRepository.findByPalavraChaveNaTranscricao(palavraChave, pageable);
            logger.info("Encontradas {} reuniões por palavra-chave na transcrição", reunioesPorTranscricao.getTotalElements());
            return reunioesPorTranscricao;
        }

        logger.info("Encontradas {} reuniões por palavra-chave no título", reunioesPorTitulo.getTotalElements());
        return reunioesPorTitulo;
    }

    /**
     * Lista reuniões recentes
     */
    public List<Reuniao> listarReuniaoesRecentes(int quantidadeDias) {
        logger.info("Listando reuniões dos últimos {} dias", quantidadeDias);

        LocalDateTime dataLimite = LocalDateTime.now().minusDays(quantidadeDias);
        List<Reuniao> reunioes = reuniaoRepository.findReuniaoesRecentes(dataLimite);

        logger.info("Encontradas {} reuniões recentes", reunioes.size());
        return reunioes;
    }

    /**
     * Obtém estatísticas do histórico
     */
    public Map<String, Object> obterEstatisticasHistorico() {
        logger.info("Obtendo estatísticas do histórico");

        Map<String, Object> estatisticas = new HashMap<>();

        try {
            // Contadores por status
            List<Object[]> statusTranscricao = reuniaoRepository.countByStatusTranscricao();
            List<Object[]> statusAnalise = reuniaoRepository.countByStatusAnalise();

            estatisticas.put("status_transcricao", processarContadores(statusTranscricao));
            estatisticas.put("status_analise", processarContadores(statusAnalise));

            // Total de reuniões
            long totalReunioes = reuniaoRepository.count();
            estatisticas.put("total_reunioes", totalReunioes);

            // Reuniões por período
            LocalDateTime hoje = LocalDateTime.now();
            LocalDateTime ultimaSemana = hoje.minusDays(7);
            LocalDateTime ultimoMes = hoje.minusDays(30);

            long reunioesUltimaSemana = reuniaoRepository.findByDataReuniaoBetween(ultimaSemana, hoje, Pageable.unpaged()).getTotalElements();
            long reunioesUltimoMes = reuniaoRepository.findByDataReuniaoBetween(ultimoMes, hoje, Pageable.unpaged()).getTotalElements();

            estatisticas.put("reunioes_ultima_semana", reunioesUltimaSemana);
            estatisticas.put("reunioes_ultimo_mes", reunioesUltimoMes);

            logger.info("Estatísticas do histórico obtidas com sucesso");
            return estatisticas;

        } catch (Exception e) {
            logger.error("Erro ao obter estatísticas do histórico", e);
            throw new RuntimeException("Falha ao obter estatísticas", e);
        }
    }

    // Métodos auxiliares privados

    private Pageable criarPageable(HistoricoFiltroDTO filtro) {
        Sort sort = criarOrdenacao(filtro.getOrdenarPor());
        return PageRequest.of(filtro.getPagina(), filtro.getTamanho(), sort);
    }

    private Sort criarOrdenacao(String ordenarPor) {
        if (ordenarPor == null) ordenarPor = "DATA_DESC";

        switch (ordenarPor.toUpperCase()) {
            case "DATA_ASC":
                return Sort.by("dataReuniao").ascending();
            case "DATA_DESC":
                return Sort.by("dataReuniao").descending();
            case "TITULO_ASC":
                return Sort.by("titulo").ascending();
            case "TITULO_DESC":
                return Sort.by("titulo").descending();
            case "DURACAO_ASC":
                return Sort.by("duracao").ascending();
            case "DURACAO_DESC":
                return Sort.by("duracao").descending();
            default:
                return Sort.by("dataReuniao").descending();
        }
    }

    private Map<String, Integer> processarContadores(List<Object[]> contadores) {
        Map<String, Integer> resultado = new HashMap<>();
        for (Object[] contador : contadores) {
            String status = contador[0].toString();
            Integer count = ((Number) contador[1]).intValue();
            resultado.put(status, count);
        }
        return resultado;
    }
}
