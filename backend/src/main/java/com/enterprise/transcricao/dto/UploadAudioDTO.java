package com.enterprise.transcricao.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDateTime;

public class UploadAudioDTO {

    @NotBlank(message = "Título da reunião é obrigatório")
    @Size(max = 500, message = "Título deve ter no máximo 500 caracteres")
    private String titulo;

    @NotNull(message = "Data da reunião é obrigatória")
    private LocalDateTime dataReuniao;

    private Integer duracao; // será calculado automaticamente se não fornecido

    @NotBlank(message = "Nome do arquivo é obrigatório")
    private String nomeArquivo;

    private String tipoArquivo;

    private Long tamanhoArquivo;

    // Metadados opcionais
    private String descricao;
    private String[] participantesEsperados;
    private String idioma; // código do idioma (pt-BR, en-US, etc.)

    // Construtores
    public UploadAudioDTO() {}

    public UploadAudioDTO(String titulo, LocalDateTime dataReuniao, String nomeArquivo) {
        this.titulo = titulo;
        this.dataReuniao = dataReuniao;
        this.nomeArquivo = nomeArquivo;
    }

    // Getters e Setters
    public String getTitulo() {
        return titulo;
    }

    public void setTitulo(String titulo) {
        this.titulo = titulo;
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

    public String getNomeArquivo() {
        return nomeArquivo;
    }

    public void setNomeArquivo(String nomeArquivo) {
        this.nomeArquivo = nomeArquivo;
    }

    public String getTipoArquivo() {
        return tipoArquivo;
    }

    public void setTipoArquivo(String tipoArquivo) {
        this.tipoArquivo = tipoArquivo;
    }

    public Long getTamanhoArquivo() {
        return tamanhoArquivo;
    }

    public void setTamanhoArquivo(Long tamanhoArquivo) {
        this.tamanhoArquivo = tamanhoArquivo;
    }

    public String getDescricao() {
        return descricao;
    }

    public void setDescricao(String descricao) {
        this.descricao = descricao;
    }

    public String[] getParticipantesEsperados() {
        return participantesEsperados;
    }

    public void setParticipantesEsperados(String[] participantesEsperados) {
        this.participantesEsperados = participantesEsperados;
    }

    public String getIdioma() {
        return idioma;
    }

    public void setIdioma(String idioma) {
        this.idioma = idioma;
    }
}
