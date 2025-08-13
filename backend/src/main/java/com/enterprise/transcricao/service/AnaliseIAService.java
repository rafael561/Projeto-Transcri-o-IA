package com.enterprise.transcricao.service;

import com.enterprise.transcricao.config.DeepSeekConfig;
import com.enterprise.transcricao.dto.AnaliseDTO;
import com.enterprise.transcricao.dto.TranscricaoDTO;
import com.enterprise.transcricao.model.entity.Reuniao;
import com.enterprise.transcricao.model.entity.RelatorioFURPS;
import com.enterprise.transcricao.repository.ReuniaoRepository;
import com.enterprise.transcricao.repository.RelatorioRepository;
import com.enterprise.transcricao.util.FurpsAnalyzer;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.reactive.function.BodyInserters;
import org.springframework.web.reactive.function.client.WebClient;

import java.time.LocalDateTime;
import java.util.*;

@Service
public class AnaliseIAService {

    private static final Logger logger = LoggerFactory.getLogger(AnaliseIAService.class);

    @Autowired
    @Qualifier("deepSeekWebClient")
    private WebClient deepSeekWebClient;

    @Autowired
    private DeepSeekConfig deepSeekConfig;

    @Autowired
    private ReuniaoRepository reuniaoRepository;

    @Autowired
    private RelatorioRepository relatorioRepository;

    @Autowired
    private FurpsAnalyzer furpsAnalyzer;

    private final ObjectMapper objectMapper = new ObjectMapper();

    /**
     * Realiza análise completa da transcrição usando IA
     */
    @Transactional
    public AnaliseDTO analisarTranscricao(Long reuniaoId, String textoTranscricao) {
        logger.info("Iniciando análise IA para reunião ID: {}", reuniaoId);

        if (textoTranscricao == null || textoTranscricao.trim().isEmpty()) {
            throw new IllegalArgumentException("Texto da transcrição não pode estar vazio");
        }

        try {
            // Atualizar status da reunião
            Reuniao reuniao = reuniaoRepository.findById(reuniaoId)
                    .orElseThrow(() -> new IllegalArgumentException("Reunião não encontrada"));
            
            reuniao.setStatusAnalise(Reuniao.StatusAnalise.EM_PROCESSAMENTO);
            reuniaoRepository.save(reuniao);

            long startTime = System.currentTimeMillis();

            // Realizar análises em paralelo
            AnaliseDTO analiseDTO = new AnaliseDTO();
            analiseDTO.setReuniaoId(reuniaoId);

            // 1. Análise de sentimentos
            AnaliseDTO.AnaliseEmocional analiseEmocional = analisarSentimentos(textoTranscricao);
            analiseDTO.setAnaliseEmocional(analiseEmocional);

            // 2. Identificação de riscos e oportunidades
            List<AnaliseDTO.RiscoIdentificado> riscos = identificarRiscos(textoTranscricao);
            analiseDTO.setRiscosIdentificados(riscos);

            List<AnaliseDTO.OportunidadeIdentificada> oportunidades = identificarOportunidades(textoTranscricao);
            analiseDTO.setOportunidadesIdentificadas(oportunidades);

            // 3. Extração de decisões e tópicos
            List<String> decisoes = extrairDecisoes(textoTranscricao);
            analiseDTO.setPrincipaisDecisoes(decisoes);

            List<String> topicos = extrairTopicos(textoTranscricao);
            analiseDTO.setTopicosAbordados(topicos);

            // 4. Resumo geral
            String resumo = gerarResumoGeral(textoTranscricao);
            analiseDTO.setResumoGeral(resumo);

            // 5. Métricas da reunião
            AnaliseDTO.MetricasReuniao metricas = calcularMetricas(textoTranscricao, reuniao);
            metricas.setDataAnalise(LocalDateTime.now());
            metricas.setTempoProcessamento(System.currentTimeMillis() - startTime);
            analiseDTO.setMetricas(metricas);

            // Atualizar status da reunião
            reuniao.setStatusAnalise(Reuniao.StatusAnalise.CONCLUIDA);
            reuniaoRepository.save(reuniao);

            logger.info("Análise IA concluída para reunião ID: {} em {}ms", 
                       reuniaoId, metricas.getTempoProcessamento());
            
            return analiseDTO;

        } catch (Exception e) {
            logger.error("Erro na análise IA para reunião ID: {}", reuniaoId, e);
            
            // Marcar como erro
            reuniaoRepository.findById(reuniaoId).ifPresent(reuniao -> {
                reuniao.setStatusAnalise(Reuniao.StatusAnalise.ERRO);
                reuniaoRepository.save(reuniao);
            });
            
            throw new RuntimeException("Falha na análise IA", e);
        }
    }

    /**
     * Gera relatório FURPS usando análise IA
     */
    @Transactional
    public RelatorioFURPS gerarRelatorioFURPS(Long reuniaoId, String textoTranscricao, AnaliseDTO analiseDTO) {
        logger.info("Gerando relatório FURPS para reunião ID: {}", reuniaoId);

        try {
            // Análise FURPS usando IA
            String furpsJson = analisarFURPSComIA(textoTranscricao);
            
            // Análise FURPS usando algoritmo local como backup
            var furpsLocal = furpsAnalyzer.classifyFurpsFromText(textoTranscricao);

            // Criar entidade do relatório
            RelatorioFURPS relatorio = new RelatorioFURPS();
            relatorio.setReuniaoId(reuniaoId);
            relatorio.setApiUtilizada("DeepSeek");
            relatorio.setDadosJsonCompleto(furpsJson);

            // Processar resposta JSON da IA
            processarAnaliseFURPS(furpsJson, relatorio);

            // Enriquecer com dados da análise geral
            if (analiseDTO != null) {
                relatorio.setPrincipaisDecisoes(String.join("; ", analiseDTO.getPrincipaisDecisoes()));
                relatorio.setRiscosIdentificados(formatarRiscos(analiseDTO.getRiscosIdentificados()));
                relatorio.setOportunidadesIdentificadas(formatarOportunidades(analiseDTO.getOportunidadesIdentificadas()));
                relatorio.setResumoGeral(analiseDTO.getResumoGeral());
            }

            // Salvar no banco
            relatorio = relatorioRepository.save(relatorio);

            logger.info("Relatório FURPS gerado com ID: {}", relatorio.getId());
            return relatorio;

        } catch (Exception e) {
            logger.error("Erro ao gerar relatório FURPS para reunião ID: {}", reuniaoId, e);
            throw new RuntimeException("Falha na geração do relatório FURPS", e);
        }
    }

    /**
     * Analisa sentimentos do texto usando DeepSeek
     */
    private AnaliseDTO.AnaliseEmocional analisarSentimentos(String texto) {
        logger.info("Analisando sentimentos do texto");

        try {
            String prompt = DeepSeekConfig.DeepSeekPrompts.SENTIMENT_ANALYSIS_TEMPLATE
                    .replace("{transcricao}", texto);

            String response = chamarDeepSeekAPI(prompt);
            
            // Processar resposta JSON
            return processarAnaliseEmocional(response);

        } catch (Exception e) {
            logger.error("Erro na análise de sentimentos", e);
            
            // Fallback para análise básica
            AnaliseDTO.AnaliseEmocional fallback = new AnaliseDTO.AnaliseEmocional();
            fallback.setSentimentoGeral("NEUTRO");
            fallback.setScorePositividade(0.5);
            fallback.setMomentosTensao(new ArrayList<>());
            fallback.setMomentosPositivos(new ArrayList<>());
            return fallback;
        }
    }

    /**
     * Identifica riscos usando IA e algoritmo local
     */
    private List<AnaliseDTO.RiscoIdentificado> identificarRiscos(String texto) {
        logger.info("Identificando riscos no texto");

        try {
            String prompt = DeepSeekConfig.DeepSeekPrompts.RISK_OPPORTUNITY_TEMPLATE
                    .replace("{transcricao}", texto);

            String response = chamarDeepSeekAPI(prompt);
            List<AnaliseDTO.RiscoIdentificado> riscosIA = processarRiscosFromJson(response);

            // Combinar com análise local
            List<AnaliseDTO.RiscoIdentificado> riscosLocal = furpsAnalyzer.identifyRisks(texto);
            
            // Mesclar resultados evitando duplicatas
            Set<String> riscosDescritos = new HashSet<>();
            List<AnaliseDTO.RiscoIdentificado> riscosCombinados = new ArrayList<>();

            for (AnaliseDTO.RiscoIdentificado risco : riscosIA) {
                if (riscosDescritos.add(risco.getDescricao().toLowerCase())) {
                    riscosCombinados.add(risco);
                }
            }

            for (AnaliseDTO.RiscoIdentificado risco : riscosLocal) {
                if (riscosDescritos.add(risco.getDescricao().toLowerCase())) {
                    riscosCombinados.add(risco);
                }
            }

            logger.info("Identificados {} riscos únicos", riscosCombinados.size());
            return riscosCombinados;

        } catch (Exception e) {
            logger.error("Erro na identificação de riscos", e);
            return furpsAnalyzer.identifyRisks(texto);
        }
    }

    /**
     * Identifica oportunidades usando IA e algoritmo local
     */
    private List<AnaliseDTO.OportunidadeIdentificada> identificarOportunidades(String texto) {
        logger.info("Identificando oportunidades no texto");

        try {
            String prompt = DeepSeekConfig.DeepSeekPrompts.RISK_OPPORTUNITY_TEMPLATE
                    .replace("{transcricao}", texto);

            String response = chamarDeepSeekAPI(prompt);
            List<AnaliseDTO.OportunidadeIdentificada> oportunidadesIA = processarOportunidadesFromJson(response);

            // Combinar com análise local
            List<AnaliseDTO.OportunidadeIdentificada> oportunidadesLocal = furpsAnalyzer.identifyOpportunities(texto);
            
            // Mesclar resultados
            Set<String> oportunidadesDescritas = new HashSet<>();
            List<AnaliseDTO.OportunidadeIdentificada> oportunidadesCombinadas = new ArrayList<>();

            for (AnaliseDTO.OportunidadeIdentificada oportunidade : oportunidadesIA) {
                if (oportunidadesDescritas.add(oportunidade.getDescricao().toLowerCase())) {
                    oportunidadesCombinadas.add(oportunidade);
                }
            }

            for (AnaliseDTO.OportunidadeIdentificada oportunidade : oportunidadesLocal) {
                if (oportunidadesDescritas.add(oportunidade.getDescricao().toLowerCase())) {
                    oportunidadesCombinadas.add(oportunidade);
                }
            }

            logger.info("Identificadas {} oportunidades únicas", oportunidadesCombinadas.size());
            return oportunidadesCombinadas;

        } catch (Exception e) {
            logger.error("Erro na identificação de oportunidades", e);
            return furpsAnalyzer.identifyOpportunities(texto);
        }
    }

    /**
     * Extrai principais decisões usando IA
     */
    private List<String> extrairDecisoes(String texto) {
        logger.info("Extraindo decisões do texto");

        try {
            String prompt = "Identifique as principais decisões tomadas na seguinte transcrição de reunião. " +
                           "Retorne uma lista em formato JSON com as decisões mais importantes:\n\n" + texto;

            String response = chamarDeepSeekAPI(prompt);
            return processarListaFromJson(response, "decisoes");

        } catch (Exception e) {
            logger.error("Erro na extração de decisões", e);
            return furpsAnalyzer.extractDecisions(texto);
        }
    }

    /**
     * Extrai tópicos principais usando IA
     */
    private List<String> extrairTopicos(String texto) {
        logger.info("Extraindo tópicos do texto");

        try {
            String prompt = "Identifique os principais tópicos discutidos na seguinte transcrição de reunião. " +
                           "Retorne uma lista em formato JSON com os tópicos mais relevantes:\n\n" + texto;

            String response = chamarDeepSeekAPI(prompt);
            return processarListaFromJson(response, "topicos");

        } catch (Exception e) {
            logger.error("Erro na extração de tópicos", e);
            
            // Fallback simples
            return Arrays.asList("Tópico não identificado automaticamente");
        }
    }

    /**
     * Gera resumo geral usando IA
     */
    private String gerarResumoGeral(String texto) {
        logger.info("Gerando resumo geral do texto");

        try {
            String prompt = DeepSeekConfig.DeepSeekPrompts.EXECUTIVE_SUMMARY_TEMPLATE
                    .replace("{transcricao}", texto);

            return chamarDeepSeekAPI(prompt);

        } catch (Exception e) {
            logger.error("Erro na geração de resumo", e);
            return "Resumo não disponível devido a erro no processamento.";
        }
    }

    /**
     * Analisa classificação FURPS usando IA
     */
    private String analisarFURPSComIA(String texto) {
        logger.info("Analisando classificação FURPS com IA");

        try {
            String prompt = DeepSeekConfig.DeepSeekPrompts.FURPS_ANALYSIS_TEMPLATE
                    .replace("{transcricao}", texto);

            return chamarDeepSeekAPI(prompt);

        } catch (Exception e) {
            logger.error("Erro na análise FURPS com IA", e);
            throw new RuntimeException("Falha na análise FURPS", e);
        }
    }

    // Métodos auxiliares privados

    private String chamarDeepSeekAPI(String prompt) {
        logger.debug("Chamando API DeepSeek");

        try {
            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("model", deepSeekConfig.getModel());
            requestBody.put("temperature", DeepSeekConfig.DeepSeekParameters.DEFAULT_TEMPERATURE);
            requestBody.put("max_tokens", DeepSeekConfig.DeepSeekParameters.DEFAULT_MAX_TOKENS);
            requestBody.put("top_p", DeepSeekConfig.DeepSeekParameters.DEFAULT_TOP_P);
            
            List<Map<String, String>> messages = new ArrayList<>();
            Map<String, String> message = new HashMap<>();
            message.put("role", "user");
            message.put("content", prompt);
            messages.add(message);
            requestBody.put("messages", messages);

            ResponseEntity<String> response = deepSeekWebClient
                    .post()
                    .uri(DeepSeekConfig.DeepSeekEndpoints.CHAT_COMPLETIONS)
                    .body(BodyInserters.fromValue(requestBody))
                    .retrieve()
                    .toEntity(String.class)
                    .block(deepSeekConfig.getTimeoutDuration());

            if (response != null && response.getStatusCode().is2xxSuccessful()) {
                return extractContentFromDeepSeekResponse(response.getBody());
            } else {
                throw new RuntimeException("Erro na chamada da API DeepSeek: " + 
                                         (response != null ? response.getStatusCode() : "null"));
            }

        } catch (Exception e) {
            logger.error("Erro na chamada da API DeepSeek", e);
            throw new RuntimeException("Falha na comunicação com DeepSeek", e);
        }
    }

    private String extractContentFromDeepSeekResponse(String responseBody) {
        try {
            JsonNode rootNode = objectMapper.readTree(responseBody);
            return rootNode.get("choices").get(0).get("message").get("content").asText();
        } catch (Exception e) {
            logger.error("Erro ao extrair conteúdo da resposta DeepSeek", e);
            return responseBody;
        }
    }

    private AnaliseDTO.AnaliseEmocional processarAnaliseEmocional(String jsonResponse) {
        try {
            JsonNode rootNode = objectMapper.readTree(jsonResponse);
            AnaliseDTO.AnaliseEmocional analise = new AnaliseDTO.AnaliseEmocional();
            
            if (rootNode.has("sentimento_geral")) {
                analise.setSentimentoGeral(rootNode.get("sentimento_geral").asText());
            }
            if (rootNode.has("score_positividade")) {
                analise.setScorePositividade(rootNode.get("score_positividade").asDouble());
            }
            
            // Processar listas de momentos
            if (rootNode.has("momentos_tensao")) {
                List<String> momentos = new ArrayList<>();
                rootNode.get("momentos_tensao").forEach(node -> momentos.add(node.asText()));
                analise.setMomentosTensao(momentos);
            }
            
            if (rootNode.has("momentos_positivos")) {
                List<String> momentos = new ArrayList<>();
                rootNode.get("momentos_positivos").forEach(node -> momentos.add(node.asText()));
                analise.setMomentosPositivos(momentos);
            }
            
            return analise;
            
        } catch (Exception e) {
            logger.error("Erro ao processar análise emocional", e);
            throw new RuntimeException("Falha no processamento da análise emocional", e);
        }
    }

    private void processarAnaliseFURPS(String furpsJson, RelatorioFURPS relatorio) {
        try {
            JsonNode rootNode = objectMapper.readTree(furpsJson);
            
            // Processar cada seção FURPS
            if (rootNode.has("funcionalidade")) {
                JsonNode func = rootNode.get("funcionalidade");
                relatorio.setFuncionalidadeResumo(func.get("resumo").asText());
                relatorio.setFuncionalidadePontos(extractArrayAsString(func.get("pontosPrincipais")));
            }
            
            if (rootNode.has("usabilidade")) {
                JsonNode usa = rootNode.get("usabilidade");
                relatorio.setUsabilidadeResumo(usa.get("resumo").asText());
                relatorio.setUsabilidadePontos(extractArrayAsString(usa.get("pontosPrincipais")));
            }
            
            if (rootNode.has("confiabilidade")) {
                JsonNode conf = rootNode.get("confiabilidade");
                relatorio.setConfiabilidadeResumo(conf.get("resumo").asText());
                relatorio.setConfiabilidadePontos(extractArrayAsString(conf.get("pontosPrincipais")));
            }
            
            if (rootNode.has("performance")) {
                JsonNode perf = rootNode.get("performance");
                relatorio.setPerformanceResumo(perf.get("resumo").asText());
                relatorio.setPerformancePontos(extractArrayAsString(perf.get("pontosPrincipais")));
            }
            
            if (rootNode.has("suportabilidade")) {
                JsonNode sup = rootNode.get("suportabilidade");
                relatorio.setSuportabilidadeResumo(sup.get("resumo").asText());
                relatorio.setSuportabilidadePontos(extractArrayAsString(sup.get("pontosPrincipais")));
            }
            
        } catch (Exception e) {
            logger.error("Erro ao processar análise FURPS", e);
            throw new RuntimeException("Falha no processamento FURPS", e);
        }
    }

    private String extractArrayAsString(JsonNode arrayNode) {
        if (arrayNode == null || !arrayNode.isArray()) return "";
        
        List<String> items = new ArrayList<>();
        arrayNode.forEach(node -> items.add(node.asText()));
        return String.join("; ", items);
    }

    private List<AnaliseDTO.RiscoIdentificado> processarRiscosFromJson(String jsonResponse) {
        try {
            JsonNode rootNode = objectMapper.readTree(jsonResponse);
            List<AnaliseDTO.RiscoIdentificado> riscos = new ArrayList<>();
            
            if (rootNode.has("riscos")) {
                rootNode.get("riscos").forEach(riskNode -> {
                    AnaliseDTO.RiscoIdentificado risco = new AnaliseDTO.RiscoIdentificado();
                    risco.setDescricao(riskNode.get("descricao").asText());
                    risco.setNivelRisco(riskNode.get("nivel").asText());
                    risco.setContexto("Identificado pela IA");
                    riscos.add(risco);
                });
            }
            
            return riscos;
            
        } catch (Exception e) {
            logger.error("Erro ao processar riscos do JSON", e);
            return new ArrayList<>();
        }
    }

    private List<AnaliseDTO.OportunidadeIdentificada> processarOportunidadesFromJson(String jsonResponse) {
        try {
            JsonNode rootNode = objectMapper.readTree(jsonResponse);
            List<AnaliseDTO.OportunidadeIdentificada> oportunidades = new ArrayList<>();
            
            if (rootNode.has("oportunidades")) {
                rootNode.get("oportunidades").forEach(oppNode -> {
                    AnaliseDTO.OportunidadeIdentificada oportunidade = new AnaliseDTO.OportunidadeIdentificada();
                    oportunidade.setDescricao(oppNode.get("descricao").asText());
                    oportunidade.setPotencial(oppNode.get("potencial").asText());
                    oportunidade.setContexto("Identificado pela IA");
                    oportunidades.add(oportunidade);
                });
            }
            
            return oportunidades;
            
        } catch (Exception e) {
            logger.error("Erro ao processar oportunidades do JSON", e);
            return new ArrayList<>();
        }
    }

    private List<String> processarListaFromJson(String jsonResponse, String campo) {
        try {
            JsonNode rootNode = objectMapper.readTree(jsonResponse);
            List<String> lista = new ArrayList<>();
            
            if (rootNode.has(campo)) {
                rootNode.get(campo).forEach(node -> lista.add(node.asText()));
            }
            
            return lista;
            
        } catch (Exception e) {
            logger.error("Erro ao processar lista do JSON: {}", campo, e);
            return new ArrayList<>();
        }
    }

    private AnaliseDTO.MetricasReuniao calcularMetricas(String texto, Reuniao reuniao) {
        AnaliseDTO.MetricasReuniao metricas = new AnaliseDTO.MetricasReuniao();
        
        // Calcular métricas básicas
        String[] sentencas = texto.split("[.!?]+");
        long perguntas = Arrays.stream(sentencas).filter(s -> s.contains("?")).count();
        metricas.setTotalPerguntas((int) perguntas);
        
        // Estimar número de decisões
        long decisoes = Arrays.stream(sentencas)
                .filter(s -> s.toLowerCase().contains("decidimos") || 
                           s.toLowerCase().contains("vamos fazer") ||
                           s.toLowerCase().contains("definimos"))
                .count();
        metricas.setTotalDecisoes((int) decisoes);
        
        // Outras métricas (simplificadas)
        metricas.setTotalInterrupcoes(0); // Requereria análise mais sofisticada
        metricas.setTempoMedioFala(reuniao.getDuracao() != null ? reuniao.getDuracao() / 2.0 : 0.0);
        
        return metricas;
    }

    private String formatarRiscos(List<AnaliseDTO.RiscoIdentificado> riscos) {
        if (riscos == null || riscos.isEmpty()) return "";
        
        return riscos.stream()
                .map(r -> r.getDescricao() + " (" + r.getNivelRisco() + ")")
                .reduce((a, b) -> a + "; " + b)
                .orElse("");
    }

    private String formatarOportunidades(List<AnaliseDTO.OportunidadeIdentificada> oportunidades) {
        if (oportunidades == null || oportunidades.isEmpty()) return "";
        
        return oportunidades.stream()
                .map(o -> o.getDescricao() + " (" + o.getPotencial() + ")")
                .reduce((a, b) -> a + "; " + b)
                .orElse("");
    }
}
