package com.enterprise.transcricao.dto;

import java.time.LocalDate;
import java.util.List;

public class HistoricoFiltroDTO {

    private String palavraChave;
    private LocalDate dataInicio;
    private LocalDate dataFim;
    private List<String> participantes;
    private String statusTranscricao; // PENDENTE, EM_PROCESSAMENTO, CONCLUIDA, ERRO
    private String statusAnalise; // PENDENTE, EM_PROCESSAMENTO, CONCLUIDA, ERRO
    private Integer duracaoMinima; // em minutos
    private Integer duracaoMaxima; // em minutos
    private String ordenarPor; // DATA_ASC, DATA_DESC, TITULO_ASC, TITULO_DESC, DURACAO_ASC, DURACAO_DESC
    private Integer pagina;
    private Integer tamanho;

    // Construtores
    public HistoricoFiltroDTO() {
        this.pagina = 0;
        this.tamanho = 20;
        this.ordenarPor = "DATA_DESC";
    }

    public HistoricoFiltroDTO(String palavraChave) {
        this();
        this.palavraChave = palavraChave;
    }

    // Getters e Setters
    public String getPalavraChave() {
        return palavraChave;
    }

    public void setPalavraChave(String palavraChave) {
        this.palavraChave = palavraChave;
    }

    public LocalDate getDataInicio() {
        return dataInicio;
    }

    public void setDataInicio(LocalDate dataInicio) {
        this.dataInicio = dataInicio;
    }

    public LocalDate getDataFim() {
        return dataFim;
    }

    public void setDataFim(LocalDate dataFim) {
        this.dataFim = dataFim;
    }

    public List<String> getParticipantes() {
        return participantes;
    }

    public void setParticipantes(List<String> participantes) {
        this.participantes = participantes;
    }

    public String getStatusTranscricao() {
        return statusTranscricao;
    }

    public void setStatusTranscricao(String statusTranscricao) {
        this.statusTranscricao = statusTranscricao;
    }

    public String getStatusAnalise() {
        return statusAnalise;
    }

    public void setStatusAnalise(String statusAnalise) {
        this.statusAnalise = statusAnalise;
    }

    public Integer getDuracaoMinima() {
        return duracaoMinima;
    }

    public void setDuracaoMinima(Integer duracaoMinima) {
        this.duracaoMinima = duracaoMinima;
    }

    public Integer getDuracaoMaxima() {
        return duracaoMaxima;
    }

    public void setDuracaoMaxima(Integer duracaoMaxima) {
        this.duracaoMaxima = duracaoMaxima;
    }

    public String getOrdenarPor() {
        return ordenarPor;
    }

    public void setOrdenarPor(String ordenarPor) {
        this.ordenarPor = ordenarPor;
    }

    public Integer getPagina() {
        return pagina;
    }

    public void setPagina(Integer pagina) {
        this.pagina = pagina;
    }

    public Integer getTamanho() {
        return tamanho;
    }

    public void setTamanho(Integer tamanho) {
        this.tamanho = tamanho;
    }
}
