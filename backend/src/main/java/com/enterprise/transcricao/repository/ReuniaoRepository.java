package com.enterprise.transcricao.repository;

import com.enterprise.transcricao.model.entity.Reuniao;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface ReuniaoRepository extends JpaRepository<Reuniao, Long> {

    // Busca por título contendo texto
    Page<Reuniao> findByTituloContainingIgnoreCase(String titulo, Pageable pageable);

    // Busca por período de data
    Page<Reuniao> findByDataReuniaoBetween(LocalDateTime dataInicio, LocalDateTime dataFim, Pageable pageable);

    // Busca por status de transcrição
    Page<Reuniao> findByStatusTranscricao(Reuniao.StatusTranscricao status, Pageable pageable);

    // Busca por status de análise
    Page<Reuniao> findByStatusAnalise(Reuniao.StatusAnalise status, Pageable pageable);

    // Busca por duração entre valores
    Page<Reuniao> findByDuracaoBetween(Integer duracaoMin, Integer duracaoMax, Pageable pageable);

    // Busca reuniões por participante
    @Query("SELECT DISTINCT r FROM Reuniao r JOIN r.participantes p WHERE LOWER(p.nome) LIKE LOWER(CONCAT('%', :nomeParticipante, '%'))")
    Page<Reuniao> findByParticipanteNomeContaining(@Param("nomeParticipante") String nomeParticipante, Pageable pageable);

    // Busca complexa com múltiplos filtros
    @Query("SELECT DISTINCT r FROM Reuniao r LEFT JOIN r.participantes p WHERE " +
           "(:titulo IS NULL OR LOWER(r.titulo) LIKE LOWER(CONCAT('%', :titulo, '%'))) AND " +
           "(:dataInicio IS NULL OR r.dataReuniao >= :dataInicio) AND " +
           "(:dataFim IS NULL OR r.dataReuniao <= :dataFim) AND " +
           "(:statusTranscricao IS NULL OR r.statusTranscricao = :statusTranscricao) AND " +
           "(:statusAnalise IS NULL OR r.statusAnalise = :statusAnalise) AND " +
           "(:duracaoMin IS NULL OR r.duracao >= :duracaoMin) AND " +
           "(:duracaoMax IS NULL OR r.duracao <= :duracaoMax) AND " +
           "(:participante IS NULL OR LOWER(p.nome) LIKE LOWER(CONCAT('%', :participante, '%')))")
    Page<Reuniao> findByFiltrosCustomizados(
        @Param("titulo") String titulo,
        @Param("dataInicio") LocalDateTime dataInicio,
        @Param("dataFim") LocalDateTime dataFim,
        @Param("statusTranscricao") Reuniao.StatusTranscricao statusTranscricao,
        @Param("statusAnalise") Reuniao.StatusAnalise statusAnalise,
        @Param("duracaoMin") Integer duracaoMin,
        @Param("duracaoMax") Integer duracaoMax,
        @Param("participante") String participante,
        Pageable pageable
    );

    // Busca reuniões recentes (últimos 7 dias)
    @Query("SELECT r FROM Reuniao r WHERE r.dataReuniao >= :dataLimite ORDER BY r.dataReuniao DESC")
    List<Reuniao> findReuniaoesRecentes(@Param("dataLimite") LocalDateTime dataLimite);

    // Busca reuniões com transcrição concluída mas análise pendente
    List<Reuniao> findByStatusTranscricaoAndStatusAnalise(
        Reuniao.StatusTranscricao statusTranscricao, 
        Reuniao.StatusAnalise statusAnalise
    );

    // Estatísticas: contagem por status
    @Query("SELECT r.statusTranscricao, COUNT(r) FROM Reuniao r GROUP BY r.statusTranscricao")
    List<Object[]> countByStatusTranscricao();

    @Query("SELECT r.statusAnalise, COUNT(r) FROM Reuniao r GROUP BY r.statusAnalise")
    List<Object[]> countByStatusAnalise();

    // Busca por palavra-chave na transcrição
    @Query("SELECT DISTINCT r FROM Reuniao r JOIN r.transcricao t WHERE " +
           "LOWER(t.textoCompleto) LIKE LOWER(CONCAT('%', :palavraChave, '%'))")
    Page<Reuniao> findByPalavraChaveNaTranscricao(@Param("palavraChave") String palavraChave, Pageable pageable);

    // Reuniões ordenadas por data de criação
    Page<Reuniao> findAllByOrderByDataCriacaoDesc(Pageable pageable);

    // Reuniões ordenadas por data da reunião
    Page<Reuniao> findAllByOrderByDataReuniaoDesc(Pageable pageable);

    // Busca reunião com todas as associações carregadas
    @Query("SELECT r FROM Reuniao r " +
           "LEFT JOIN FETCH r.transcricao " +
           "LEFT JOIN FETCH r.relatorioFURPS " +
           "LEFT JOIN FETCH r.participantes " +
           "WHERE r.id = :id")
    Optional<Reuniao> findByIdWithAssociations(@Param("id") Long id);
}
