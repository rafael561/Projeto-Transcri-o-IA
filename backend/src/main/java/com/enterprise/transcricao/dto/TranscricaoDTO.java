package com.enterprise.transcricao.dto;

import java.time.LocalDateTime;
import java.util.List;

public class TranscricaoDTO {

    private Long reuniaoId;
    private String textoCompleto;
    private List<SegmentoTranscricao> segmentos;
    private List<ParticipanteInfo> participantesDetectados;
    private MetadatosTranscricao metadatos;

    // Classes internas para estruturação dos dados
    public static class SegmentoTranscricao {
        private String timestamp;
        private String speaker;
        private String texto;
        private Double confianca;
        private Integer inicio; // em segundos
        private Integer fim; // em segundos

        // Construtores
        public SegmentoTranscricao() {}

        public SegmentoTranscricao(String timestamp, String speaker, String texto) {
            this.timestamp = timestamp;
            this.speaker = speaker;
            this.texto = texto;
        }

        // Getters e Setters
        public String getTimestamp() {
            return timestamp;
        }

        public void setTimestamp(String timestamp) {
            this.timestamp = timestamp;
        }

        public String getSpeaker() {
            return speaker;
        }

        public void setSpeaker(String speaker) {
            this.speaker = speaker;
        }

        public String getTexto() {
            return texto;
        }

        public void setTexto(String texto) {
            this.texto = texto;
        }

        public Double getConfianca() {
            return confianca;
        }

        public void setConfianca(Double confianca) {
            this.confianca = confianca;
        }

        public Integer getInicio() {
            return inicio;
        }

        public void setInicio(Integer inicio) {
            this.inicio = inicio;
        }

        public Integer getFim() {
            return fim;
        }

        public void setFim(Integer fim) {
            this.fim = fim;
        }
    }

    public static class ParticipanteInfo {
        private String nome;
        private Integer tempoFala;
        private Integer totalPalavras;
        private Double percentualParticipacao;

        // Construtores
        public ParticipanteInfo() {}

        public ParticipanteInfo(String nome, Integer tempoFala) {
            this.nome = nome;
            this.tempoFala = tempoFala;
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

        public Integer getTotalPalavras() {
            return totalPalavras;
        }

        public void setTotalPalavras(Integer totalPalavras) {
            this.totalPalavras = totalPalavras;
        }

        public Double getPercentualParticipacao() {
            return percentualParticipacao;
        }

        public void setPercentualParticipacao(Double percentualParticipacao) {
            this.percentualParticipacao = percentualParticipacao;
        }
    }

    public static class MetadatosTranscricao {
        private Double precisaoGeral;
        private String idiomaDetectado;
        private Integer totalPalavras;
        private Integer duracaoAudio;
        private String apiUtilizada;
        private LocalDateTime dataProcessamento;
        private Long tempoProcessamento;

        // Construtores
        public MetadatosTranscricao() {}

        // Getters e Setters
        public Double getPrecisaoGeral() {
            return precisaoGeral;
        }

        public void setPrecisaoGeral(Double precisaoGeral) {
            this.precisaoGeral = precisaoGeral;
        }

        public String getIdiomaDetectado() {
            return idiomaDetectado;
        }

        public void setIdiomaDetectado(String idiomaDetectado) {
            this.idiomaDetectado = idiomaDetectado;
        }

        public Integer getTotalPalavras() {
            return totalPalavras;
        }

        public void setTotalPalavras(Integer totalPalavras) {
            this.totalPalavras = totalPalavras;
        }

        public Integer getDuracaoAudio() {
            return duracaoAudio;
        }

        public void setDuracaoAudio(Integer duracaoAudio) {
            this.duracaoAudio = duracaoAudio;
        }

        public String getApiUtilizada() {
            return apiUtilizada;
        }

        public void setApiUtilizada(String apiUtilizada) {
            this.apiUtilizada = apiUtilizada;
        }

        public LocalDateTime getDataProcessamento() {
            return dataProcessamento;
        }

        public void setDataProcessamento(LocalDateTime dataProcessamento) {
            this.dataProcessamento = dataProcessamento;
        }

        public Long getTempoProcessamento() {
            return tempoProcessamento;
        }

        public void setTempoProcessamento(Long tempoProcessamento) {
            this.tempoProcessamento = tempoProcessamento;
        }
    }

    // Construtores principais
    public TranscricaoDTO() {}

    public TranscricaoDTO(Long reuniaoId, String textoCompleto) {
        this.reuniaoId = reuniaoId;
        this.textoCompleto = textoCompleto;
    }

    // Getters e Setters principais
    public Long getReuniaoId() {
        return reuniaoId;
    }

    public void setReuniaoId(Long reuniaoId) {
        this.reuniaoId = reuniaoId;
    }

    public String getTextoCompleto() {
        return textoCompleto;
    }

    public void setTextoCompleto(String textoCompleto) {
        this.textoCompleto = textoCompleto;
    }

    public List<SegmentoTranscricao> getSegmentos() {
        return segmentos;
    }

    public void setSegmentos(List<SegmentoTranscricao> segmentos) {
        this.segmentos = segmentos;
    }

    public List<ParticipanteInfo> getParticipantesDetectados() {
        return participantesDetectados;
    }

    public void setParticipantesDetectados(List<ParticipanteInfo> participantesDetectados) {
        this.participantesDetectados = participantesDetectados;
    }

    public MetadatosTranscricao getMetadatos() {
        return metadatos;
    }

    public void setMetadatos(MetadatosTranscricao metadatos) {
        this.metadatos = metadatos;
    }
}
