package com.enterprise.transcricao.model.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "reunioes")
public class Reuniao {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 500)
    private String titulo;

    @Column(name = "data_reuniao", nullable = false)
    private LocalDateTime dataReuniao;

    @Column(nullable = false)
    private Integer duracao; // em minutos

    @Column(name = "arquivo_audio", length = 1000)
    private String arquivoAudio;

    @Column(name = "status_transcricao")
    @Enumerated(EnumType.STRING)
    private StatusTranscricao statusTranscricao;

    @Column(name = "status_analise")
    @Enumerated(EnumType.STRING)
    private StatusAnalise statusAnalise;

    @Column(name = "data_criacao")
    private LocalDateTime dataCriacao;

    @Column(name = "data_atualizacao")
    private LocalDateTime dataAtualizacao;

    @OneToOne(mappedBy = "reuniao", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private Transcricao transcricao;

    @OneToOne(mappedBy = "reuniao", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private RelatorioFURPS relatorioFURPS;

    @OneToMany(mappedBy = "reuniao", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<Participante> participantes;

    public enum StatusTranscricao {
        PENDENTE, EM_PROCESSAMENTO, CONCLUIDA, ERRO
    }

    public enum StatusAnalise {
        PENDENTE, EM_PROCESSAMENTO, CONCLUIDA, ERRO
    }

    // Construtores
    public Reuniao() {
        this.dataCriacao = LocalDateTime.now();
        this.dataAtualizacao = LocalDateTime.now();
        this.statusTranscricao = StatusTranscricao.PENDENTE;
        this.statusAnalise = StatusAnalise.PENDENTE;
    }

    public Reuniao(String titulo, LocalDateTime dataReuniao, Integer duracao) {
        this();
        this.titulo = titulo;
        this.dataReuniao = dataReuniao;
        this.duracao = duracao;
    }

    @PreUpdate
    public void preUpdate() {
        this.dataAtualizacao = LocalDateTime.now();
    }

    // Getters e Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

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

    public String getArquivoAudio() {
        return arquivoAudio;
    }

    public void setArquivoAudio(String arquivoAudio) {
        this.arquivoAudio = arquivoAudio;
    }

    public StatusTranscricao getStatusTranscricao() {
        return statusTranscricao;
    }

    public void setStatusTranscricao(StatusTranscricao statusTranscricao) {
        this.statusTranscricao = statusTranscricao;
    }

    public StatusAnalise getStatusAnalise() {
        return statusAnalise;
    }

    public void setStatusAnalise(StatusAnalise statusAnalise) {
        this.statusAnalise = statusAnalise;
    }

    public LocalDateTime getDataCriacao() {
        return dataCriacao;
    }

    public void setDataCriacao(LocalDateTime dataCriacao) {
        this.dataCriacao = dataCriacao;
    }

    public LocalDateTime getDataAtualizacao() {
        return dataAtualizacao;
    }

    public void setDataAtualizacao(LocalDateTime dataAtualizacao) {
        this.dataAtualizacao = dataAtualizacao;
    }

    public Transcricao getTranscricao() {
        return transcricao;
    }

    public void setTranscricao(Transcricao transcricao) {
        this.transcricao = transcricao;
    }

    public RelatorioFURPS getRelatorioFURPS() {
        return relatorioFURPS;
    }

    public void setRelatorioFURPS(RelatorioFURPS relatorioFURPS) {
        this.relatorioFURPS = relatorioFURPS;
    }

    public List<Participante> getParticipantes() {
        return participantes;
    }

    public void setParticipantes(List<Participante> participantes) {
        this.participantes = participantes;
    }
}
