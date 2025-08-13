package com.enterprise.transcricao.dto;

import java.time.LocalDateTime;
import java.util.List;

public class AnaliseDTO {

    private Long reuniaoId;
    private String resumoGeral;
    private List<String> principaisDecisoes;
    private List<String> topicosAbordados;
    private List<RiscoIdentificado> riscosIdentificados;
    private List<OportunidadeIdentificada> oportunidadesIdentificadas;
    private AnaliseEmocional analiseEmocional;
    private MetricasReuniao metricas;

    // Classes internas para estruturação dos dados de análise
    public static class RiscoIdentificado {
        private String descricao;
        private String categoria;
        private String nivelRisco; // BAIXO, MEDIO, ALTO
        private String contexto;

        // Construtores
        public RiscoIdentificado() {}

        public RiscoIdentificado(String descricao, String nivelRisco) {
            this.descricao = descricao;
            this.nivelRisco = nivelRisco;
        }

        // Getters e Setters
        public String getDescricao() {
            return descricao;
        }

        public void setDescricao(String descricao) {
            this.descricao = descricao;
        }

        public String getCategoria() {
            return categoria;
        }

        public void setCategoria(String categoria) {
            this.categoria = categoria;
        }

        public String getNivelRisco() {
            return nivelRisco;
        }

        public void setNivelRisco(String nivelRisco) {
            this.nivelRisco = nivelRisco;
        }

        public String getContexto() {
            return contexto;
        }

        public void setContexto(String contexto) {
            this.contexto = contexto;
        }
    }

    public static class OportunidadeIdentificada {
        private String descricao;
        private String categoria;
        private String potencial; // BAIXO, MEDIO, ALTO
        private String contexto;

        // Construtores
        public OportunidadeIdentificada() {}

        public OportunidadeIdentificada(String descricao, String potencial) {
            this.descricao = descricao;
            this.potencial = potencial;
        }

        // Getters e Setters
        public String getDescricao() {
            return descricao;
        }

        public void setDescricao(String descricao) {
            this.descricao = descricao;
        }

        public String getCategoria() {
            return categoria;
        }

        public void setCategoria(String categoria) {
            this.categoria = categoria;
        }

        public String getPotencial() {
            return potencial;
        }

        public void setPotencial(String potencial) {
            this.potencial = potencial;
        }

        public String getContexto() {
            return contexto;
        }

        public void setContexto(String contexto) {
            this.contexto = contexto;
        }
    }

    public static class AnaliseEmocional {
        private String sentimentoGeral; // POSITIVO, NEUTRO, NEGATIVO
        private Double scorePositividade; // 0.0 a 1.0
        private List<String> momentosTensao;
        private List<String> momentosPositivos;

        // Construtores
        public AnaliseEmocional() {}

        // Getters e Setters
        public String getSentimentoGeral() {
            return sentimentoGeral;
        }

        public void setSentimentoGeral(String sentimentoGeral) {
            this.sentimentoGeral = sentimentoGeral;
        }

        public Double getScorePositividade() {
            return scorePositividade;
        }

        public void setScorePositividade(Double scorePositividade) {
            this.scorePositividade = scorePositividade;
        }

        public List<String> getMomentosTensao() {
            return momentosTensao;
        }

        public void setMomentosTensao(List<String> momentosTensao) {
            this.momentosTensao = momentosTensao;
        }

        public List<String> getMomentosPositivos() {
            return momentosPositivos;
        }

        public void setMomentosPositivos(List<String> momentosPositivos) {
            this.momentosPositivos = momentosPositivos;
        }
    }

    public static class MetricasReuniao {
        private Integer totalInterrupcoes;
        private Double tempoMedioFala;
        private String participanteMaisAtivo;
        private String participanteMenosAtivo;
        private Integer totalPerguntas;
        private Integer totalDecisoes;
        private LocalDateTime dataAnalise;
        private Long tempoProcessamento;

        // Construtores
        public MetricasReuniao() {}

        // Getters e Setters
        public Integer getTotalInterrupcoes() {
            return totalInterrupcoes;
        }

        public void setTotalInterrupcoes(Integer totalInterrupcoes) {
            this.totalInterrupcoes = totalInterrupcoes;
        }

        public Double getTempoMedioFala() {
            return tempoMedioFala;
        }

        public void setTempoMedioFala(Double tempoMedioFala) {
            this.tempoMedioFala = tempoMedioFala;
        }

        public String getParticipanteMaisAtivo() {
            return participanteMaisAtivo;
        }

        public void setParticipanteMaisAtivo(String participanteMaisAtivo) {
            this.participanteMaisAtivo = participanteMaisAtivo;
        }

        public String getParticipanteMenosAtivo() {
            return participanteMenosAtivo;
        }

        public void setParticipanteMenosAtivo(String participanteMenosAtivo) {
            this.participanteMenosAtivo = participanteMenosAtivo;
        }

        public Integer getTotalPerguntas() {
            return totalPerguntas;
        }

        public void setTotalPerguntas(Integer totalPerguntas) {
            this.totalPerguntas = totalPerguntas;
        }

        public Integer getTotalDecisoes() {
            return totalDecisoes;
        }

        public void setTotalDecisoes(Integer totalDecisoes) {
            this.totalDecisoes = totalDecisoes;
        }

        public LocalDateTime getDataAnalise() {
            return dataAnalise;
        }

        public void setDataAnalise(LocalDateTime dataAnalise) {
            this.dataAnalise = dataAnalise;
        }

        public Long getTempoProcessamento() {
            return tempoProcessamento;
        }

        public void setTempoProcessamento(Long tempoProcessamento) {
            this.tempoProcessamento = tempoProcessamento;
        }
    }

    // Construtores principais
    public AnaliseDTO() {}

    public AnaliseDTO(Long reuniaoId, String resumoGeral) {
        this.reuniaoId = reuniaoId;
        this.resumoGeral = resumoGeral;
    }

    // Getters e Setters principais
    public Long getReuniaoId() {
        return reuniaoId;
    }

    public void setReuniaoId(Long reuniaoId) {
        this.reuniaoId = reuniaoId;
    }

    public String getResumoGeral() {
        return resumoGeral;
    }

    public void setResumoGeral(String resumoGeral) {
        this.resumoGeral = resumoGeral;
    }

    public List<String> getPrincipaisDecisoes() {
        return principaisDecisoes;
    }

    public void setPrincipaisDecisoes(List<String> principaisDecisoes) {
        this.principaisDecisoes = principaisDecisoes;
    }

    public List<String> getTopicosAbordados() {
        return topicosAbordados;
    }

    public void setTopicosAbordados(List<String> topicosAbordados) {
        this.topicosAbordados = topicosAbordados;
    }

    public List<RiscoIdentificado> getRiscosIdentificados() {
        return riscosIdentificados;
    }

    public void setRiscosIdentificados(List<RiscoIdentificado> riscosIdentificados) {
        this.riscosIdentificados = riscosIdentificados;
    }

    public List<OportunidadeIdentificada> getOportunidadesIdentificadas() {
        return oportunidadesIdentificadas;
    }

    public void setOportunidadesIdentificadas(List<OportunidadeIdentificada> oportunidadesIdentificadas) {
        this.oportunidadesIdentificadas = oportunidadesIdentificadas;
    }

    public AnaliseEmocional getAnaliseEmocional() {
        return analiseEmocional;
    }

    public void setAnaliseEmocional(AnaliseEmocional analiseEmocional) {
        this.analiseEmocional = analiseEmocional;
    }

    public MetricasReuniao getMetricas() {
        return metricas;
    }

    public void setMetricas(MetricasReuniao metricas) {
        this.metricas = metricas;
    }
}
