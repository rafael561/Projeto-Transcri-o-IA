package com.enterprise.transcricao.service;

import com.enterprise.transcricao.dto.AnaliseDTO;
import com.enterprise.transcricao.dto.RelatorioDTO;
import com.enterprise.transcricao.dto.TranscricaoDTO;
import com.enterprise.transcricao.model.entity.Reuniao;
import com.enterprise.transcricao.model.entity.RelatorioFURPS;
import com.enterprise.transcricao.model.entity.Participante;
import com.enterprise.transcricao.repository.ReuniaoRepository;
import com.enterprise.transcricao.repository.RelatorioRepository;
import com.enterprise.transcricao.util.PdfGenerator;
import com.enterprise.transcricao.util.JsonExporter;
import com.enterprise.transcricao.util.FurpsAnalyzer;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class RelatorioService {

    private static final Logger logger = LoggerFactory.getLogger(RelatorioService.class);

    @Autowired
    private ReuniaoRepository reuniaoRepository;

    @Autowired
    private RelatorioRepository relatorioRepository;

    @Autowired
    private PdfGenerator pdfGenerator;

    @Autowired
    private JsonExporter jsonExporter;

    @Autowired
    private FurpsAnalyzer furpsAnalyzer;

    /**
     * Gera relatório completo FURPS para uma reunião
     */
    @Transactional
    public RelatorioDTO gerarRelatorioCompleto(Long reuniaoId, TranscricaoDTO transcricaoDTO, AnaliseDTO analiseDTO) {
        logger.info("Gerando relatório completo para reunião ID: {}", reuniaoId);

        try {
            // Buscar dados da reunião
            Reuniao reuniao = reuniaoRepository.findByIdWithAssociations(reuniaoId)
                    .orElseThrow(() -> new IllegalArgumentException("Reunião não encontrada: " + reuniaoId));

            // Criar DTO do relatório
            RelatorioDTO relatorioDTO = new RelatorioDTO();
            relatorioDTO.setReuniaoId(reuniaoId);
            relatorioDTO.setTituloReuniao(reuniao.getTitulo());
            relatorioDTO.setDataReuniao(reuniao.getDataReuniao());
            relatorioDTO.setDuracao(reuniao.getDuracao());

            // Processar análise FURPS
            RelatorioDTO.FurpsAnalise furpsAnalise = processarAnaliseFURPS(reuniao, analiseDTO);
            relatorioDTO.setFurpsAnalise(furpsAnalise);

            // Processar participantes
            List<RelatorioDTO.ParticipanteResumo> participantes = processarParticipantes(reuniao.getParticipantes());
            relatorioDTO.setParticipantes(participantes);

            // Gerar resumo executivo
            String resumoExecutivo = gerarResumoExecutivo(analiseDTO, furpsAnalise);
            relatorioDTO.setResumoExecutivo(resumoExecutivo);

            // Gerar conclusões
            String conclusoes = gerarConclusoes(analiseDTO);
            relatorioDTO.setConclusoes(conclusoes);

            // Definir próximos passos
            List<String> proximosPassos = definirProximosPassos(analiseDTO);
            relatorioDTO.setProximosPassos(proximosPassos);

            // Criar metadados
            RelatorioDTO.MetadatosRelatorio metadados = criarMetadados(transcricaoDTO, analiseDTO);
            relatorioDTO.setMetadados(metadados);

            logger.info("Relatório completo gerado para reunião ID: {}", reuniaoId);
            return relatorioDTO;

        } catch (Exception e) {
            logger.error("Erro ao gerar relatório completo para reunião ID: {}", reuniaoId, e);
            throw new RuntimeException("Falha na geração do relatório", e);
        }
    }

    /**
     * Exporta relatório para PDF
     */
    public String exportarParaPDF(Long reuniaoId, RelatorioDTO relatorioDTO) throws IOException {
        logger.info("Exportando relatório para PDF - Reunião ID: {}", reuniaoId);

        try {
            String pdfPath = pdfGenerator.generateFurpsReportPdf(relatorioDTO);
            
            logger.info("PDF gerado com sucesso: {}", pdfPath);
            return pdfPath;

        } catch (Exception e) {
            logger.error("Erro ao exportar relatório para PDF - Reunião ID: {}", reuniaoId, e);
            throw new IOException("Falha na exportação para PDF", e);
        }
    }

    /**
     * Exporta relatório para JSON
     */
    public String exportarParaJSON(Long reuniaoId, RelatorioDTO relatorioDTO, 
                                  TranscricaoDTO transcricaoDTO, AnaliseDTO analiseDTO) throws IOException {
        logger.info("Exportando relatório para JSON - Reunião ID: {}", reuniaoId);

        try {
            String jsonPath = jsonExporter.exportRelatorioCompleto(relatorioDTO, transcricaoDTO, analiseDTO);
            
            logger.info("JSON gerado com sucesso: {}", jsonPath);
            return jsonPath;

        } catch (Exception e) {
            logger.error("Erro ao exportar relatório para JSON - Reunião ID: {}", reuniaoId, e);
            throw new IOException("Falha na exportação para JSON", e);
        }
    }

    /**
     * Busca relatório existente por ID da reunião
     */
    public Optional<RelatorioDTO> buscarRelatorioPorReuniao(Long reuniaoId) {
        logger.info("Buscando relatório para reunião ID: {}", reuniaoId);

        Optional<RelatorioFURPS> relatorioOpt = relatorioRepository.findByReuniaoId(reuniaoId);
        
        if (relatorioOpt.isEmpty()) {
            logger.info("Relatório não encontrado para reunião ID: {}", reuniaoId);
            return Optional.empty();
        }

        try {
            RelatorioFURPS relatorioEntity = relatorioOpt.get();
            RelatorioDTO relatorioDTO = convertEntityToDTO(relatorioEntity);
            
            logger.info("Relatório encontrado para reunião ID: {}", reuniaoId);
            return Optional.of(relatorioDTO);

        } catch (Exception e) {
            logger.error("Erro ao converter relatório da entidade para DTO - Reunião ID: {}", reuniaoId, e);
            return Optional.empty();
        }
    }

    /**
     * Lista todos os relatórios disponíveis
     */
    public List<RelatorioDTO> listarTodosRelatorios() {
        logger.info("Listando todos os relatórios disponíveis");

        List<RelatorioFURPS> relatorios = relatorioRepository.findRelatoriosRecentes(null).getContent();
        List<RelatorioDTO> dtos = new ArrayList<>();

        for (RelatorioFURPS relatorio : relatorios) {
            try {
                RelatorioDTO dto = convertEntityToDTO(relatorio);
                dtos.add(dto);
            } catch (Exception e) {
                logger.warn("Erro ao converter relatório ID {}: {}", relatorio.getId(), e.getMessage());
            }
        }

        logger.info("Encontrados {} relatórios", dtos.size());
        return dtos;
    }

    /**
     * Gera relatório de estatísticas de reuniões
     */
    public Map<String, Object> gerarEstatisticasGerais() {
        logger.info("Gerando estatísticas gerais de reuniões");

        Map<String, Object> estatisticas = new HashMap<>();

        try {
            // Estatísticas de reuniões
            List<Object[]> statusTranscricao = reuniaoRepository.countByStatusTranscricao();
            List<Object[]> statusAnalise = reuniaoRepository.countByStatusAnalise();
            
            estatisticas.put("reunioes_por_status_transcricao", processarContadores(statusTranscricao));
            estatisticas.put("reunioes_por_status_analise", processarContadores(statusAnalise));

            // Estatísticas de transcrições
            Object[] statsTranscricao = transcricaoRepository.findEstatisticasGerais();
            if (statsTranscricao != null && statsTranscricao.length >= 5) {
                Map<String, Object> transcricaoStats = new HashMap<>();
                transcricaoStats.put("total_transcricoes", statsTranscricao[0]);
                transcricaoStats.put("precisao_media", statsTranscricao[1]);
                transcricaoStats.put("tempo_processamento_medio", statsTranscricao[2]);
                transcricaoStats.put("duracao_media_audio", statsTranscricao[2]);
                transcricaoStats.put("palavras_media", statsTranscricao[3]);
                estatisticas.put("estatisticas_transcricao", transcricaoStats);
            }

            // Estatísticas de relatórios
            Object[] statsRelatorio = relatorioRepository.findEstatisticasGerais();
            if (statsRelatorio != null && statsRelatorio.length >= 2) {
                Map<String, Object> relatorioStats = new HashMap<>();
                relatorioStats.put("total_relatorios", statsRelatorio[0]);
                relatorioStats.put("tempo_processamento_medio", statsRelatorio[1]);
                estatisticas.put("estatisticas_relatorio", relatorioStats);
            }

            // Contagem por mês
            List<Object[]> relatoriosPorMes = relatorioRepository.countRelatoriosPorMes();
            estatisticas.put("relatorios_por_mes", processarContadoresMes(relatoriosPorMes));

            logger.info("Estatísticas gerais geradas com sucesso");
            return estatisticas;

        } catch (Exception e) {
            logger.error("Erro ao gerar estatísticas gerais", e);
            throw new RuntimeException("Falha na geração de estatísticas", e);
        }
    }

    /**
     * Busca relatórios por palavra-chave no conteúdo
     */
    public List<RelatorioDTO> buscarRelatoriosPorConteudo(String palavraChave) {
        logger.info("Buscando relatórios por palavra-chave: {}", palavraChave);

        try {
            List<RelatorioFURPS> relatorios = relatorioRepository.findByConteudoFurps(palavraChave, null).getContent();
            List<RelatorioDTO> dtos = new ArrayList<>();

            for (RelatorioFURPS relatorio : relatorios) {
                try {
                    RelatorioDTO dto = convertEntityToDTO(relatorio);
                    dtos.add(dto);
                } catch (Exception e) {
                    logger.warn("Erro ao converter relatório ID {}: {}", relatorio.getId(), e.getMessage());
                }
            }

            logger.info("Encontrados {} relatórios para palavra-chave: {}", dtos.size(), palavraChave);
            return dtos;

        } catch (Exception e) {
            logger.error("Erro na busca por palavra-chave: {}", palavraChave, e);
            return new ArrayList<>();
        }
    }

    // Métodos privados auxiliares

    private RelatorioDTO.FurpsAnalise processarAnaliseFURPS(Reuniao reuniao, AnaliseDTO analiseDTO) {
        RelatorioDTO.FurpsAnalise furps = new RelatorioDTO.FurpsAnalise();

        // Buscar relatório FURPS existente
        Optional<RelatorioFURPS> relatorioOpt = relatorioRepository.findByReuniaoId(reuniao.getId());
        
        if (relatorioOpt.isPresent()) {
            RelatorioFURPS relatorio = relatorioOpt.get();
            
            // Converter dados do banco para DTO
            furps.setFuncionalidade(criarSecaoFURPS(relatorio.getFuncionalidadeResumo(), relatorio.getFuncionalidadePontos()));
            furps.setUsabilidade(criarSecaoFURPS(relatorio.getUsabilidadeResumo(), relatorio.getUsabilidadePontos()));
            furps.setConfiabilidade(criarSecaoFURPS(relatorio.getConfiabilidadeResumo(), relatorio.getConfiabilidadePontos()));
            furps.setPerformance(criarSecaoFURPS(relatorio.getPerformanceResumo(), relatorio.getPerformancePontos()));
            furps.setSuportabilidade(criarSecaoFURPS(relatorio.getSuportabilidadeResumo(), relatorio.getSuportabilidadePontos()));
        } else {
            // Gerar análise FURPS básica se não existe
            String textoTranscricao = reuniao.getTranscricao() != null ? 
                                    reuniao.getTranscricao().getTextoCompleto() : "";
            furps = furpsAnalyzer.classifyFurpsFromText(textoTranscricao);
        }

        return furps;
    }

    private RelatorioDTO.FurpsSecao criarSecaoFURPS(String resumo, String pontosString) {
        RelatorioDTO.FurpsSecao secao = new RelatorioDTO.FurpsSecao();
        secao.setResumo(resumo != null ? resumo : "Não analisado");
        
        if (pontosString != null && !pontosString.trim().isEmpty()) {
            List<String> pontos = Arrays.asList(pontosString.split(";"));
            secao.setPontosPrincipais(pontos.stream().map(String::trim).collect(Collectors.toList()));
        } else {
            secao.setPontosPrincipais(new ArrayList<>());
        }
        
        secao.setNivelPrioridade("MEDIA");
        secao.setRecomendacoes(new ArrayList<>());
        
        return secao;
    }

    private List<RelatorioDTO.ParticipanteResumo> processarParticipantes(List<Participante> participantes) {
        List<RelatorioDTO.ParticipanteResumo> resumos = new ArrayList<>();

        if (participantes != null) {
            for (Participante participante : participantes) {
                RelatorioDTO.ParticipanteResumo resumo = new RelatorioDTO.ParticipanteResumo();
                resumo.setNome(participante.getNome());
                resumo.setTempoFala(participante.getTempoFala());
                resumo.setPercentualParticipacao(participante.getPercentualParticipacao());
                resumo.setTotalContribuicoes(participante.getTotalPalavras());
                resumo.setCargo(participante.getCargo());
                resumos.add(resumo);
            }
        }

        return resumos;
    }

    private String gerarResumoExecutivo(AnaliseDTO analiseDTO, RelatorioDTO.FurpsAnalise furps) {
        StringBuilder resumo = new StringBuilder();
        
        resumo.append("Esta reunião abordou aspectos importantes relacionados ao desenvolvimento e gestão do projeto. ");
        
        if (analiseDTO != null) {
            if (analiseDTO.getPrincipaisDecisoes() != null && !analiseDTO.getPrincipaisDecisoes().isEmpty()) {
                resumo.append("Foram tomadas ").append(analiseDTO.getPrincipaisDecisoes().size())
                      .append(" decisões principais durante a discussão. ");
            }
            
            if (analiseDTO.getRiscosIdentificados() != null && !analiseDTO.getRiscosIdentificados().isEmpty()) {
                long riscosAltos = analiseDTO.getRiscosIdentificados().stream()
                                  .filter(r -> "ALTO".equals(r.getNivelRisco()))
                                  .count();
                resumo.append("Foram identificados ").append(analiseDTO.getRiscosIdentificados().size())
                      .append(" riscos, sendo ").append(riscosAltos).append(" de alto impacto. ");
            }
        }
        
        resumo.append("A análise FURPS revelou pontos importantes em todas as categorias avaliadas, ");
        resumo.append("fornecendo uma visão abrangente dos aspectos técnicos e de negócio discutidos.");
        
        return resumo.toString();
    }

    private String gerarConclusoes(AnaliseDTO analiseDTO) {
        StringBuilder conclusoes = new StringBuilder();
        
        conclusoes.append("Com base na análise realizada, observamos que a reunião foi produtiva e ");
        conclusoes.append("resultou em direcionamentos claros para o projeto. ");
        
        if (analiseDTO != null && analiseDTO.getAnaliseEmocional() != null) {
            String sentimento = analiseDTO.getAnaliseEmocional().getSentimentoGeral();
            if ("POSITIVO".equals(sentimento)) {
                conclusoes.append("O clima geral da reunião foi positivo, indicando boa colaboração entre os participantes. ");
            } else if ("NEGATIVO".equals(sentimento)) {
                conclusoes.append("Foram identificados momentos de tensão que podem requerer atenção especial. ");
            }
        }
        
        conclusoes.append("É recomendado acompanhar a implementação das decisões tomadas e ");
        conclusoes.append("monitorar os riscos identificados para garantir o sucesso do projeto.");
        
        return conclusoes.toString();
    }

    private List<String> definirProximosPassos(AnaliseDTO analiseDTO) {
        List<String> passos = new ArrayList<>();
        
        passos.add("Documentar e comunicar as decisões tomadas para toda a equipe");
        passos.add("Implementar plano de mitigação para os riscos identificados");
        passos.add("Agendar reunião de acompanhamento para revisão do progresso");
        
        if (analiseDTO != null && analiseDTO.getOportunidadesIdentificadas() != null && 
            !analiseDTO.getOportunidadesIdentificadas().isEmpty()) {
            passos.add("Desenvolver plano de ação para aproveitar as oportunidades identificadas");
        }
        
        passos.add("Preparar relatório de status para stakeholders");
        
        return passos;
    }

    private RelatorioDTO.MetadatosRelatorio criarMetadados(TranscricaoDTO transcricaoDTO, AnaliseDTO analiseDTO) {
        RelatorioDTO.MetadatosRelatorio metadados = new RelatorioDTO.MetadatosRelatorio();
        
        if (transcricaoDTO != null && transcricaoDTO.getMetadados() != null) {
            metadados.setApiTranscricao(transcricaoDTO.getMetadados().getApiUtilizada());
            Long tempoTranscricao = transcricaoDTO.getMetadados().getTempoProcessamento();
            
            if (analiseDTO != null && analiseDTO.getMetricas() != null) {
                metadados.setApiAnalise("DeepSeek");
                Long tempoAnalise = analiseDTO.getMetricas().getTempoProcessamento();
                metadados.setTempoProcessamentoTotal((tempoTranscricao != null ? tempoTranscricao : 0) + 
                                                   (tempoAnalise != null ? tempoAnalise : 0));
            }
        }
        
        return metadados;
    }

    private RelatorioDTO convertEntityToDTO(RelatorioFURPS relatorioEntity) {
        RelatorioDTO dto = new RelatorioDTO();
        
        Reuniao reuniao = relatorioEntity.getReuniao();
        dto.setReuniaoId(reuniao.getId());
        dto.setTituloReuniao(reuniao.getTitulo());
        dto.setDataReuniao(reuniao.getDataReuniao());
        dto.setDuracao(reuniao.getDuracao());
        
        // Converter análise FURPS
        RelatorioDTO.FurpsAnalise furps = new RelatorioDTO.FurpsAnalise();
        furps.setFuncionalidade(criarSecaoFURPS(relatorioEntity.getFuncionalidadeResumo(), relatorioEntity.getFuncionalidadePontos()));
        furps.setUsabilidade(criarSecaoFURPS(relatorioEntity.getUsabilidadeResumo(), relatorioEntity.getUsabilidadePontos()));
        furps.setConfiabilidade(criarSecaoFURPS(relatorioEntity.getConfiabilidadeResumo(), relatorioEntity.getConfiabilidadePontos()));
        furps.setPerformance(criarSecaoFURPS(relatorioEntity.getPerformanceResumo(), relatorioEntity.getPerformancePontos()));
        furps.setSuportabilidade(criarSecaoFURPS(relatorioEntity.getSuportabilidadeResumo(), relatorioEntity.getSuportabilidadePontos()));
        dto.setFurpsAnalise(furps);
        
        // Converter participantes
        dto.setParticipantes(processarParticipantes(reuniao.getParticipantes()));
        
        // Outros campos
        dto.setResumoExecutivo(relatorioEntity.getResumoGeral());
        dto.setConclusoes("Conclusões baseadas na análise FURPS realizada");
        dto.setProximosPassos(Arrays.asList("Implementar recomendações", "Acompanhar progresso"));
        
        // Metadados
        RelatorioDTO.MetadatosRelatorio metadados = new RelatorioDTO.MetadatosRelatorio();
        metadados.setDataGeracao(relatorioEntity.getDataGeracao());
        metadados.setApiAnalise(relatorioEntity.getApiUtilizada());
        metadados.setTempoProcessamentoTotal(relatorioEntity.getTempoProcessamento());
        dto.setMetadados(metadados);
        
        return dto;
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

    private List<Map<String, Object>> processarContadoresMes(List<Object[]> contadores) {
        List<Map<String, Object>> resultado = new ArrayList<>();
        for (Object[] contador : contadores) {
            Map<String, Object> item = new HashMap<>();
            item.put("ano", contador[0]);
            item.put("mes", contador[1]);
            item.put("total", contador[4]);
            resultado.add(item);
        }
        return resultado;
    }
}
