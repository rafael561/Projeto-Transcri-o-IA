package com.enterprise.transcricao.util;

import com.enterprise.transcricao.dto.AnaliseDTO;
import com.enterprise.transcricao.dto.RelatorioDTO;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

import java.util.*;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@Component
public class FurpsAnalyzer {

    private static final Logger logger = LoggerFactory.getLogger(FurpsAnalyzer.class);

    // Palavras-chave para cada categoria FURPS
    private static final Map<String, Set<String>> FURPS_KEYWORDS = Map.of(
        "FUNCIONALIDADE", Set.of(
            "funcionalidade", "requisito", "função", "feature", "implementar", "desenvolver", 
            "recurso", "capacidade", "comportamento", "operação", "processo", "tarefa",
            "módulo", "componente", "sistema", "integração", "api", "interface"
        ),
        "USABILIDADE", Set.of(
            "usabilidade", "interface", "ux", "ui", "experiência", "usuário", "navegação",
            "design", "layout", "intuitivo", "fácil", "simples", "acessibilidade",
            "ergonomia", "interação", "visual", "tela", "menu", "botão"
        ),
        "CONFIABILIDADE", Set.of(
            "confiabilidade", "erro", "falha", "bug", "defeito", "estabilidade", 
            "robustez", "tolerância", "recuperação", "backup", "segurança", "validação",
            "teste", "qualidade", "integridade", "consistência", "disponibilidade"
        ),
        "PERFORMANCE", Set.of(
            "performance", "desempenho", "velocidade", "rapidez", "lentidão", "otimização",
            "eficiência", "latência", "throughput", "carga", "escalabilidade", "memória",
            "processamento", "cpu", "recursos", "tempo", "resposta", "benchmark"
        ),
        "SUPORTABILIDADE", Set.of(
            "suporte", "manutenção", "suportabilidade", "documentação", "manual", "help",
            "treinamento", "capacitação", "deploy", "instalação", "configuração",
            "monitoramento", "log", "debug", "versionamento", "atualização", "migração"
        )
    );

    // Padrões para identificação de riscos
    private static final List<Pattern> RISK_PATTERNS = List.of(
        Pattern.compile("(?i)\\b(risco|problema|dificuldade|bloqueio|impedimento)\\b"),
        Pattern.compile("(?i)\\b(não conseguimos|impossível|difícil|complicado)\\b"),
        Pattern.compile("(?i)\\b(prazo apertado|deadline|urgente|crítico)\\b"),
        Pattern.compile("(?i)\\b(orçamento|custo|caro|recurso limitado)\\b")
    );

    // Padrões para identificação de oportunidades
    private static final List<Pattern> OPPORTUNITY_PATTERNS = List.of(
        Pattern.compile("(?i)\\b(oportunidade|melhoria|otimização|benefício)\\b"),
        Pattern.compile("(?i)\\b(podemos|vamos|devemos|seria bom)\\b"),
        Pattern.compile("(?i)\\b(novo|inovação|modernizar|atualizar)\\b"),
        Pattern.compile("(?i)\\b(economia|redução|eficiente|automação)\\b")
    );

    // Padrões para identificação de decisões
    private static final List<Pattern> DECISION_PATTERNS = List.of(
        Pattern.compile("(?i)\\b(decidimos|definimos|aprovado|acordado)\\b"),
        Pattern.compile("(?i)\\b(vamos fazer|faremos|implementaremos)\\b"),
        Pattern.compile("(?i)\\b(escolhemos|optamos|selecionamos)\\b")
    );

    /**
     * Classifica texto da transcrição segundo o método FURPS
     */
    public RelatorioDTO.FurpsAnalise classifyFurpsFromText(String transcricaoTexto) {
        logger.info("Iniciando classificação FURPS do texto da transcrição");

        if (transcricaoTexto == null || transcricaoTexto.trim().isEmpty()) {
            logger.warn("Texto da transcrição está vazio");
            return createEmptyFurpsAnalise();
        }

        String textoLimpo = transcricaoTexto.toLowerCase();
        RelatorioDTO.FurpsAnalise furps = new RelatorioDTO.FurpsAnalise();

        // Analisar cada categoria FURPS
        furps.setFuncionalidade(analyzeCategory(textoLimpo, "FUNCIONALIDADE"));
        furps.setUsabilidade(analyzeCategory(textoLimpo, "USABILIDADE"));
        furps.setConfiabilidade(analyzeCategory(textoLimpo, "CONFIABILIDADE"));
        furps.setPerformance(analyzeCategory(textoLimpo, "PERFORMANCE"));
        furps.setSuportabilidade(analyzeCategory(textoLimpo, "SUPORTABILIDADE"));

        logger.info("Classificação FURPS concluída");
        return furps;
    }

    /**
     * Enriquece análise FURPS com dados da IA
     */
    public RelatorioDTO.FurpsAnalise enrichFurpsWithAiAnalysis(RelatorioDTO.FurpsAnalise furpsBase, AnaliseDTO analiseIA) {
        logger.info("Enriquecendo análise FURPS com dados da IA");

        if (analiseIA == null) {
            logger.warn("Análise da IA não fornecida");
            return furpsBase;
        }

        // Distribuir riscos e oportunidades nas categorias FURPS apropriadas
        distributeFeaturesAcrossFurps(furpsBase, analiseIA);

        // Adicionar contexto das métricas da reunião
        addMeetingMetricsContext(furpsBase, analiseIA.getMetricas());

        logger.info("Enriquecimento da análise FURPS concluído");
        return furpsBase;
    }

    /**
     * Extrai principais decisões do texto
     */
    public List<String> extractDecisions(String transcricaoTexto) {
        logger.info("Extraindo decisões do texto da transcrição");

        if (transcricaoTexto == null || transcricaoTexto.trim().isEmpty()) {
            return new ArrayList<>();
        }

        List<String> decisoes = new ArrayList<>();
        String[] sentencas = transcricaoTexto.split("[.!?]+");

        for (String sentenca : sentencas) {
            String sentencaLimpa = sentenca.trim();
            if (sentencaLimpa.length() > 10) { // Filtrar sentenças muito curtas
                for (Pattern pattern : DECISION_PATTERNS) {
                    if (pattern.matcher(sentencaLimpa).find()) {
                        decisoes.add(sentencaLimpa);
                        break;
                    }
                }
            }
        }

        logger.info("Extraídas {} decisões", decisoes.size());
        return decisoes.stream().distinct().collect(Collectors.toList());
    }

    /**
     * Identifica riscos no texto
     */
    public List<AnaliseDTO.RiscoIdentificado> identifyRisks(String transcricaoTexto) {
        logger.info("Identificando riscos no texto da transcrição");

        if (transcricaoTexto == null || transcricaoTexto.trim().isEmpty()) {
            return new ArrayList<>();
        }

        List<AnaliseDTO.RiscoIdentificado> riscos = new ArrayList<>();
        String[] sentencas = transcricaoTexto.split("[.!?]+");

        for (String sentenca : sentencas) {
            String sentencaLimpa = sentenca.trim();
            if (sentencaLimpa.length() > 15) {
                for (Pattern pattern : RISK_PATTERNS) {
                    if (pattern.matcher(sentencaLimpa).find()) {
                        AnaliseDTO.RiscoIdentificado risco = new AnaliseDTO.RiscoIdentificado();
                        risco.setDescricao(sentencaLimpa);
                        risco.setNivelRisco(classifyRiskLevel(sentencaLimpa));
                        risco.setContexto("Identificado na transcrição");
                        riscos.add(risco);
                        break;
                    }
                }
            }
        }

        logger.info("Identificados {} riscos", riscos.size());
        return riscos.stream().distinct().collect(Collectors.toList());
    }

    /**
     * Identifica oportunidades no texto
     */
    public List<AnaliseDTO.OportunidadeIdentificada> identifyOpportunities(String transcricaoTexto) {
        logger.info("Identificando oportunidades no texto da transcrição");

        if (transcricaoTexto == null || transcricaoTexto.trim().isEmpty()) {
            return new ArrayList<>();
        }

        List<AnaliseDTO.OportunidadeIdentificada> oportunidades = new ArrayList<>();
        String[] sentencas = transcricaoTexto.split("[.!?]+");

        for (String sentenca : sentencas) {
            String sentencaLimpa = sentenca.trim();
            if (sentencaLimpa.length() > 15) {
                for (Pattern pattern : OPPORTUNITY_PATTERNS) {
                    if (pattern.matcher(sentencaLimpa).find()) {
                        AnaliseDTO.OportunidadeIdentificada oportunidade = new AnaliseDTO.OportunidadeIdentificada();
                        oportunidade.setDescricao(sentencaLimpa);
                        oportunidade.setPotencial(classifyOpportunityPotential(sentencaLimpa));
                        oportunidade.setContexto("Identificado na transcrição");
                        oportunidades.add(oportunidade);
                        break;
                    }
                }
            }
        }

        logger.info("Identificadas {} oportunidades", oportunidades.size());
        return oportunidades.stream().distinct().collect(Collectors.toList());
    }

    /**
     * Gera resumo executivo baseado na análise
     */
    public String generateExecutiveSummary(RelatorioDTO.FurpsAnalise furps, List<String> decisoes, 
                                         List<AnaliseDTO.RiscoIdentificado> riscos) {
        StringBuilder summary = new StringBuilder();
        
        summary.append("RESUMO EXECUTIVO\n\n");
        
        // Principais aspectos FURPS
        summary.append("Principais Aspectos Identificados:\n");
        if (furps.getFuncionalidade() != null && !furps.getFuncionalidade().getPontosPrincipais().isEmpty()) {
            summary.append("• Funcionalidades: ").append(furps.getFuncionalidade().getPontosPrincipais().size()).append(" pontos identificados\n");
        }
        if (furps.getUsabilidade() != null && !furps.getUsabilidade().getPontosPrincipais().isEmpty()) {
            summary.append("• Usabilidade: ").append(furps.getUsabilidade().getPontosPrincipais().size()).append(" pontos identificados\n");
        }
        
        // Decisões
        if (!decisoes.isEmpty()) {
            summary.append("\nPrincipais Decisões (").append(decisoes.size()).append("):\n");
            decisoes.stream().limit(3).forEach(d -> summary.append("• ").append(d).append("\n"));
        }
        
        // Riscos
        if (!riscos.isEmpty()) {
            long riscosAltos = riscos.stream().filter(r -> "ALTO".equals(r.getNivelRisco())).count();
            summary.append("\nRiscos Identificados: ").append(riscos.size()).append(" (").append(riscosAltos).append(" de alto impacto)\n");
        }
        
        return summary.toString();
    }

    // Métodos privados auxiliares

    private RelatorioDTO.FurpsSecao analyzeCategory(String texto, String categoria) {
        Set<String> keywords = FURPS_KEYWORDS.get(categoria);
        List<String> pontos = new ArrayList<>();
        
        // Buscar sentenças que contenham palavras-chave da categoria
        String[] sentencas = texto.split("[.!?]+");
        for (String sentenca : sentencas) {
            String sentencaLimpa = sentenca.trim();
            if (sentencaLimpa.length() > 20) { // Filtrar sentenças muito curtas
                for (String keyword : keywords) {
                    if (sentencaLimpa.contains(keyword.toLowerCase())) {
                        pontos.add(sentencaLimpa);
                        break;
                    }
                }
            }
        }
        
        RelatorioDTO.FurpsSecao secao = new RelatorioDTO.FurpsSecao();
        secao.setPontosPrincipais(pontos.stream().distinct().limit(5).collect(Collectors.toList()));
        secao.setResumo(generateCategorySummary(categoria, pontos.size()));
        secao.setNivelPrioridade(classifyPriority(pontos.size()));
        
        return secao;
    }

    private RelatorioDTO.FurpsAnalise createEmptyFurpsAnalise() {
        RelatorioDTO.FurpsAnalise furps = new RelatorioDTO.FurpsAnalise();
        furps.setFuncionalidade(new RelatorioDTO.FurpsSecao("Nenhum ponto identificado", new ArrayList<>()));
        furps.setUsabilidade(new RelatorioDTO.FurpsSecao("Nenhum ponto identificado", new ArrayList<>()));
        furps.setConfiabilidade(new RelatorioDTO.FurpsSecao("Nenhum ponto identificado", new ArrayList<>()));
        furps.setPerformance(new RelatorioDTO.FurpsSecao("Nenhum ponto identificado", new ArrayList<>()));
        furps.setSuportabilidade(new RelatorioDTO.FurpsSecao("Nenhum ponto identificado", new ArrayList<>()));
        return furps;
    }

    private void distributeFeaturesAcrossFurps(RelatorioDTO.FurpsAnalise furps, AnaliseDTO analiseIA) {
        // Distribuir riscos e oportunidades nas categorias FURPS apropriadas
        // Implementação simplificada - em produção seria mais sofisticada
        if (analiseIA.getRiscosIdentificados() != null) {
            // Adicionar contexto de riscos nas seções apropriadas
        }
    }

    private void addMeetingMetricsContext(RelatorioDTO.FurpsAnalise furps, AnaliseDTO.MetricasReuniao metricas) {
        if (metricas != null) {
            // Adicionar contexto das métricas da reunião às análises FURPS
            // Por exemplo, se houve muitas interrupções, pode impactar usabilidade
        }
    }

    private String generateCategorySummary(String categoria, int pontosCount) {
        if (pontosCount == 0) {
            return "Nenhum aspecto específico de " + categoria.toLowerCase() + " foi discutido na reunião.";
        } else if (pontosCount <= 2) {
            return "Poucos aspectos de " + categoria.toLowerCase() + " foram abordados na reunião.";
        } else {
            return "Diversos aspectos importantes de " + categoria.toLowerCase() + " foram discutidos na reunião.";
        }
    }

    private String classifyPriority(int pontosCount) {
        if (pontosCount == 0) return "BAIXA";
        if (pontosCount <= 2) return "MEDIA";
        return "ALTA";
    }

    private String classifyRiskLevel(String riskText) {
        String texto = riskText.toLowerCase();
        if (texto.contains("crítico") || texto.contains("urgente") || texto.contains("impossível")) {
            return "ALTO";
        } else if (texto.contains("difícil") || texto.contains("problema") || texto.contains("prazo")) {
            return "MEDIO";
        }
        return "BAIXO";
    }

    private String classifyOpportunityPotential(String opportunityText) {
        String texto = opportunityText.toLowerCase();
        if (texto.contains("grande") || texto.contains("excelente") || texto.contains("significativo")) {
            return "ALTO";
        } else if (texto.contains("boa") || texto.contains("interessante") || texto.contains("válido")) {
            return "MEDIO";
        }
        return "BAIXO";
    }
}
