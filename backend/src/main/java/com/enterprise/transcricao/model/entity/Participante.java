package com.enterprise.transcricao.model.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "participantes")
public class Participante {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "reuniao_id", nullable = false)
    private Reuniao reuniao;

    @Column(nullable = false, length = 200)
    private String nome;

    @Column(name = "tempo_fala")
    private Integer tempoFala; // em segundos

    @Column(name = "total_palavras")
    private Integer totalPalavras;

    @Column(name = "percentual_participacao")
    private Double percentualParticipacao;

    @Column(length = 100)
    private String cargo;

    @Column(length = 200)
    private String departamento;

    // Construtores
    public Participante() {}

    public Participante(Reuniao reuniao, String nome) {
        this.reuniao = reuniao;
        this.nome = nome;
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

    public String getCargo() {
        return cargo;
    }

    public void setCargo(String cargo) {
        this.cargo = cargo;
    }

    public String getDepartamento() {
        return departamento;
    }

    public void setDepartamento(String departamento) {
        this.departamento = departamento;
    }
}
