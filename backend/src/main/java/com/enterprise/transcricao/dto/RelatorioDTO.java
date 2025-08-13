package com.enterprise.transcricao.dto;

import java.time.LocalDateTime;
import java.util.List;

public class RelatorioDTO {

    private Long reuniaoId;
    private String tituloReuniao;
    private LocalDateTime dataReuniao;
    private Integer duracao;
    private FurpsAnalise furpsAnalise;
    private List<ParticipanteResumo> participantes;
    private String resumoExecutivo;
    private String conclusoes;
    private List<String> proximosPassos;
    private MetadatosRelatorio metadados;

    // Classe interna para análise FURPS estruturada
    public static class FurpsAnalise {
        private FurpsSecao funcionalidade;
        private FurpsSecao usabilidade;
        private FurpsSecao confiabilidade;
        private FurpsSecao performance;
        private FurpsSecao suportabilidade;

        // Getters e Setters
        public FurpsSecao getFuncionalidade() {
            return funcionalidade;
        }

        public void setFuncionalidade(FurpsSecao funcionalidade) {
            this.funcionalidade = funcionalidade;
        }

        public FurpsSecao getUsabilidade() {
            return usabilidade;
        }

        public void setUsabilidade(FurpsSecao usabilidade) {
            this.usabilidade = usabilidade;
        }

        public FurpsSecao getConfiabilidade() {
            return confiabilidade;
        }

        public void setConfiabilidade(FurpsSecao confiabilidade) {
            this.confiabilidade = confiabilidade;
        }

        public FurpsSecao getPerformance() {
            return performance;
        }

        public void setPerformance(FurpsSecao performance) {
            this.performance = performance;
        }

        public FurpsSecao getSuportabilidade() {
            return suportabilidade;
        }

        public void setSuportabilidade(FurpsSecao suportabilidade) {
            this.suportabilidade = suportabilidade;
        }
    }

    public static class FurpsSecao {
        private String resumo;
        private List<String> pontosPrincipais;
        private List<String> recomendacoes;
        private String nivelPrioridade; // BAIXA, MEDIA, ALTA

        // Construtores
        public FurpsSecao() {}

        public FurpsSecao(String resumo, List<String> pontosPrincipais) {
            this.resumo = resumo;
            this.pontosPrincipais = pontosPrincipais;
        }

        // Getters e Setters
        public String getResumo() {
            return resumo;
        }

        public void setResumo(String resumo) {
            this.resumo = resumo;
        }

        public List<String> getPontosPrincipais() {
            return pontosPrincipais;
        }

        public void setPontosPrincipais(List<String> pontosPrincipais) {
            this.pontosPrincipais = pontosPrincipais;
        }

        public List<String> getRecomendacoes() {
            return recomendacoes;
        }

        public void setRecomendacoes(List<String> recomendacoes) {
            this.recomendacoes = recomendacoes;
        }

        public String getNivelPrioridade() {
            return nivelPrioridade;
        }

        public void setNivelPrioridade(String nivelPrioridade) {
            this.nivelPrioridade = nivelPrioridade;
        }
    }

    public static class ParticipanteResumo {
        private String nome;
        private Integer tempoFala;
        private Double percentualParticipacao;
        private Integer totalContribuicoes;
        private String cargo;

        // Construtores
        public ParticipanteResumo() {}

        public ParticipanteResumo(String nome, Integer tempoFala, Double percentualParticipacao) {
            this.nome = nome;
            this.tempoFala = tempoFala;
            this.percentualParticipacao = percentualParticipacao;
        }

        // Getters e Setters
        public String getNome() {
            return nome;
        }

        public void setNome(String nome) {
            this.nome = nome;
        }

        public Integer getTempoFala() {
            return tempoFala;
        }

        public void setTempoFala(Integer tempoFala) {
            this.tempoFala = tempoFala;
        }

        public Double getPercentualParticipacao() {
            return percentualParticipacao;
        }

        public void setPercentualParticipacao(Double percentualParticipacao) {
            this.percentualParticipacao = percentualParticipacao;
        }

        public Integer getTotalContribuicoes() {
            return totalContribuicoes;
        }

        public void setTotalContribuicoes(Integer totalContribuicoes) {
            this.totalContribuicoes = totalContribuicoes;
        }

        public String getCargo() {
            return cargo;
        }

        public void setCargo(String cargo) {
            this.cargo = cargo;
        }
    }

    public static class MetadatosRelatorio {
        private LocalDateTime dataGeracao;
        private String versao;
        private String formatoExportacao; // PDF, JSON
        private Long tempoProcessamentoTotal;
        private String apiTranscricao;
        private String apiAnalise;

        // Construtores
        public MetadatosRelatorio() {
            this.dataGeracao = LocalDateTime.now();
            this.versao = "1.0";
        }

        // Getters e Setters
        public LocalDateTime getDataGeracao() {
            return dataGeracao;
        }

        public void setDataGeracao(LocalDateTime dataGeracao) {
            this.dataGeracao = dataGeracao;
        }

        public String getVersao() {
            return versao;
        }

        public void setVersao(String versao) {
            this.versao = versao;
        }

        public String getFormatoExportacao() {
            return formatoExportacao;
        }

        public void setFormatoExportacao(String formatoExportacao) {
            this.formatoExportacao = formatoExportacao;
        }

        public Long getTempoProcessamentoTotal() {
            return tempoProcessamentoTotal;
        }

        public void setTempoProcessamentoTotal(Long tempoProcessamentoTotal) {
            this.tempoProcessamentoTotal = tempoProcessamentoTotal;
        }

        public String getApiTranscricao() {
            return apiTranscricao;
        }

        public void setApiTranscricao(String apiTranscricao) {
            this.apiTranscricao = apiTranscricao;
        }

        public String getApiAnalise() {
            return apiAnalise;
        }

        public void setApiAnalise(String apiAnalise) {
            this.apiAnalise = apiAnalise;
        }
    }

    // Construtores principais
    public RelatorioDTO() {}

    public RelatorioDTO(Long reuniaoId, String tituloReuniao) {
        this.reuniaoId = reuniaoId;
        this.tituloReuniao = tituloReuniao;
    }

    // Getters e Setters principais
    public Long getReuniaoId() {
        return reuniaoId;
    }

    public void setReuniaoId(Long reuniaoId) {
        this.reuniaoId = reuniaoId;
    }

    public String getTituloReuniao() {
        return tituloReuniao;
    }

    public void setTituloReuniao(String tituloReuniao) {
        this.tituloReuniao = tituloReuniao;
    }

    public LocalDateTime getDataReuniao() {
        return dataReuniao;
    }

    public void setDataReuniao(LocalDateTime dataReuniao) {
        this.dataReuniao = dataReuniao;
    }

    public Integer getDuracao() {
        return duracao;
    }

    public void setDuracao(Integer duracao) {
        this.duracao = duracao;
    }

    public FurpsAnalise getFurpsAnalise() {
        return furpsAnalise;
    }

    public void setFurpsAnalise(FurpsAnalise furpsAnalise) {
        this.furpsAnalise = furpsAnalise;
    }

    public List<ParticipanteResumo> getParticipantes() {
        return participantes;
    }

    public void setParticipantes(List<ParticipanteResumo> participantes) {
        this.participantes = participantes;
    }

    public String getResumoExecutivo() {
        return resumoExecutivo;
    }

    public void setResumoExecutivo(String resumoExecutivo) {
        this.resumoExecutivo = resumoExecutivo;
    }

    public String getConclusoes() {
        return conclusoes;
    }

    public void setConclusoes(String conclusoes) {
        this.conclusoes = conclusoes;
    }

    public List<String> getProximosPassos() {
        return proximosPassos;
    }

    public void setProximosPassos(List<String> proximosPassos) {
        this.proximosPassos = proximosPassos;
    }

    public MetadatosRelatorio getMetadados() {
        return metadados;
    }

    public void setMetadados(MetadatosRelatorio metadados) {
        this.metadados = metadados;
    }
}
