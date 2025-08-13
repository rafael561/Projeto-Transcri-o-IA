package com.enterprise.transcricao.model.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "relatorios_furps")
public class RelatorioFURPS {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne
    @JoinColumn(name = "reuniao_id", nullable = false)
    private Reuniao reuniao;

    // Funcionalidade
    @Column(name = "funcionalidade_resumo", columnDefinition = "TEXT")
    private String funcionalidadeResumo;

    @Column(name = "funcionalidade_pontos", columnDefinition = "TEXT")
    private String funcionalidadePontos;

    // Usabilidade
    @Column(name = "usabilidade_resumo", columnDefinition = "TEXT")
    private String usabilidadeResumo;

    @Column(name = "usabilidade_pontos", columnDefinition = "TEXT")
    private String usabilidadePontos;

    // Confiabilidade/Reliability
    @Column(name = "confiabilidade_resumo", columnDefinition = "TEXT")
    private String confiabilidadeResumo;

    @Column(name = "confiabilidade_pontos", columnDefinition = "TEXT")
    private String confiabilidadePontos;

    // Performance
    @Column(name = "performance_resumo", columnDefinition = "TEXT")
    private String performanceResumo;

    @Column(name = "performance_pontos", columnDefinition = "TEXT")
    private String performancePontos;

    // Suportabilidade/Supportability
    @Column(name = "suportabilidade_resumo", columnDefinition = "TEXT")
    private String suportabilidadeResumo;

    @Column(name = "suportabilidade_pontos", columnDefinition = "TEXT")
    private String suportabilidadePontos;

    // Dados adicionais
    @Column(name = "principais_decisoes", columnDefinition = "TEXT")
    private String principaisDecisoes;

    @Column(name = "riscos_identificados", columnDefinition = "TEXT")
    private String riscosIdentificados;

    @Column(name = "oportunidades_identificadas", columnDefinition = "TEXT")
    private String oportunidadesIdentificadas;

    @Column(name = "resumo_geral", columnDefinition = "TEXT")
    private String resumoGeral;

    @Column(name = "dados_json_completo", columnDefinition = "TEXT")
    private String dadosJsonCompleto;

    @Column(name = "api_utilizada", length = 50)
    private String apiUtilizada;

    @Column(name = "data_geracao")
    private LocalDateTime dataGeracao;

    @Column(name = "tempo_processamento")
    private Long tempoProcessamento; // em millisegundos

    // Construtores
    public RelatorioFURPS() {
        this.dataGeracao = LocalDateTime.now();
    }

    public RelatorioFURPS(Reuniao reuniao, String apiUtilizada) {
        this();
        this.reuniao = reuniao;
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

    public String getFuncionalidadeResumo() {
        return funcionalidadeResumo;
    }

    public void setFuncionalidadeResumo(String funcionalidadeResumo) {
        this.funcionalidadeResumo = funcionalidadeResumo;
    }

    public String getFuncionalidadePontos() {
        return funcionalidadePontos;
    }

    public void setFuncionalidadePontos(String funcionalidadePontos) {
        this.funcionalidadePontos = funcionalidadePontos;
    }

    public String getUsabilidadeResumo() {
        return usabilidadeResumo;
    }

    public void setUsabilidadeResumo(String usabilidadeResumo) {
        this.usabilidadeResumo = usabilidadeResumo;
    }

    public String getUsabilidadePontos() {
        return usabilidadePontos;
    }

    public void setUsabilidadePontos(String usabilidadePontos) {
        this.usabilidadePontos = usabilidadePontos;
    }

    public String getConfiabilidadeResumo() {
        return confiabilidadeResumo;
    }

    public void setConfiabilidadeResumo(String confiabilidadeResumo) {
        this.confiabilidadeResumo = confiabilidadeResumo;
    }

    public String getConfiabilidadePontos() {
        return confiabilidadePontos;
    }

    public void setConfiabilidadePontos(String confiabilidadePontos) {
        this.confiabilidadePontos = confiabilidadePontos;
    }

    public String getPerformanceResumo() {
        return performanceResumo;
    }

    public void setPerformanceResumo(String performanceResumo) {
        this.performanceResumo = performanceResumo;
    }

    public String getPerformancePontos() {
        return performancePontos;
    }

    public void setPerformancePontos(String performancePontos) {
        this.performancePontos = performancePontos;
    }

    public String getSuportabilidadeResumo() {
        return suportabilidadeResumo;
    }

    public void setSuportabilidadeResumo(String suportabilidadeResumo) {
        this.suportabilidadeResumo = suportabilidadeResumo;
    }

    public String getSuportabilidadePontos() {
        return suportabilidadePontos;
    }

    public void setSuportabilidadePontos(String suportabilidadePontos) {
        this.suportabilidadePontos = suportabilidadePontos;
    }

    public String getPrincipaisDecisoes() {
        return principaisDecisoes;
    }

    public void setPrincipaisDecisoes(String principaisDecisoes) {
        this.principaisDecisoes = principaisDecisoes;
    }

    public String getRiscosIdentificados() {
        return riscosIdentificados;
    }

    public void setRiscosIdentificados(String riscosIdentificados) {
        this.riscosIdentificados = riscosIdentificados;
    }

    public String getOportunidadesIdentificadas() {
        return oportunidadesIdentificadas;
    }

    public void setOportunidadesIdentificadas(String oportunidadesIdentificadas) {
        this.oportunidadesIdentificadas = oportunidadesIdentificadas;
    }

    public String getResumoGeral() {
        return resumoGeral;
    }

    public void setResumoGeral(String resumoGeral) {
        this.resumoGeral = resumoGeral;
    }

    public String getDadosJsonCompleto() {
        return dadosJsonCompleto;
    }

    public void setDadosJsonCompleto(String dadosJsonCompleto) {
        this.dadosJsonCompleto = dadosJsonCompleto;
    }

    public String getApiUtilizada() {
        return apiUtilizada;
    }

    public void setApiUtilizada(String apiUtilizada) {
        this.apiUtilizada = apiUtilizada;
    }

    public LocalDateTime getDataGeracao() {
        return dataGeracao;
    }

    public void setDataGeracao(LocalDateTime dataGeracao) {
        this.dataGeracao = dataGeracao;
    }

    public Long getTempoProcessamento() {
        return tempoProcessamento;
    }

    public void setTempoProcessamento(Long tempoProcessamento) {
        this.tempoProcessamento = tempoProcessamento;
    }
}
