package com.enterprise.transcricao.model.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "transcricoes")
public class Transcricao {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne
    @JoinColumn(name = "reuniao_id", nullable = false)
    private Reuniao reuniao;

    @Column(name = "texto_completo", columnDefinition = "TEXT")
    private String textoCompleto;

    @Column(name = "texto_com_timestamps", columnDefinition = "TEXT")
    private String textoComTimestamps;

    @Column(name = "dados_json", columnDefinition = "TEXT")
    private String dadosJson; // JSON completo retornado pela API

    @Column(name = "precisao_transcricao")
    private Double precisaoTranscricao;

    @Column(name = "idioma_detectado", length = 10)
    private String idiomaDetectado;

    @Column(name = "total_palavras")
    private Integer totalPalavras;

    @Column(name = "duracao_audio")
    private Integer duracaoAudio; // em segundos

    @Column(name = "api_utilizada", length = 50)
    private String apiUtilizada;

    @Column(name = "data_processamento")
    private LocalDateTime dataProcessamento;

    @Column(name = "tempo_processamento")
    private Long tempoProcessamento; // em millisegundos

    // Construtores
    public Transcricao() {
        this.dataProcessamento = LocalDateTime.now();
    }

    public Transcricao(Reuniao reuniao, String textoCompleto, String apiUtilizada) {
        this();
        this.reuniao = reuniao;
        this.textoCompleto = textoCompleto;
        this.apiUtilizada = apiUtilizada;
    }

    // Getters e Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Reuniao getReuniao() {
        return reuniao;
    }

    public void setReuniao(Reuniao reuniao) {
        this.reuniao = reuniao;
    }

    public String getTextoCompleto() {
        return textoCompleto;
    }

    public void setTextoCompleto(String textoCompleto) {
        this.textoCompleto = textoCompleto;
    }

    public String getTextoComTimestamps() {
        return textoComTimestamps;
    }

    public void setTextoComTimestamps(String textoComTimestamps) {
        this.textoComTimestamps = textoComTimestamps;
    }

    public String getDadosJson() {
        return dadosJson;
    }

    public void setDadosJson(String dadosJson) {
        this.dadosJson = dadosJson;
    }

    public Double getPrecisaoTranscricao() {
        return precisaoTranscricao;
    }

    public void setPrecisaoTranscricao(Double precisaoTranscricao) {
        this.precisaoTranscricao = precisaoTranscricao;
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
