package com.enterprise.transcricao.repository;

import com.enterprise.transcricao.model.entity.Transcricao;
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
public interface TranscricaoRepository extends JpaRepository<Transcricao, Long> {

    // Busca transcrição por ID da reunião
    Optional<Transcricao> findByReuniaoId(Long reuniaoId);

    // Busca transcrições por API utilizada
    List<Transcricao> findByApiUtilizada(String apiUtilizada);

    // Busca transcrições por idioma detectado
    List<Transcricao> findByIdiomaDetectado(String idioma);

    // Busca transcrições com precisão acima de um valor
    List<Transcricao> findByPrecisaoTranscricaoGreaterThanEqual(Double precisaoMinima);

    // Busca transcrições por período de processamento
    Page<Transcricao> findByDataProcessamentoBetween(
        LocalDateTime dataInicio, 
        LocalDateTime dataFim, 
        Pageable pageable
    );

    // Busca transcrições por duração de áudio
    List<Transcricao> findByDuracaoAudioBetween(Integer duracaoMin, Integer duracaoMax);

    // Busca transcrições por total de palavras
    List<Transcricao> findByTotalPalavrasBetween(Integer palavrasMin, Integer palavrasMax);

    // Busca por conteúdo de texto
    @Query("SELECT t FROM Transcricao t WHERE LOWER(t.textoCompleto) LIKE LOWER(CONCAT('%', :texto, '%'))")
    Page<Transcricao> findByTextoContaining(@Param("texto") String texto, Pageable pageable);

    // Busca transcrições com tempo de processamento alto
    @Query("SELECT t FROM Transcricao t WHERE t.tempoProcessamento > :tempoLimite ORDER BY t.tempoProcessamento DESC")
    List<Transcricao> findByTempoProcessamentoAlto(@Param("tempoLimite") Long tempoLimite);

    // Estatísticas de precisão média por API
    @Query("SELECT t.apiUtilizada, AVG(t.precisaoTranscricao) FROM Transcricao t " +
           "WHERE t.precisaoTranscricao IS NOT NULL GROUP BY t.apiUtilizada")
    List<Object[]> findPrecisaoMediaPorApi();

    // Estatísticas de tempo médio de processamento por API
    @Query("SELECT t.apiUtilizada, AVG(t.tempoProcessamento) FROM Transcricao t " +
           "WHERE t.tempoProcessamento IS NOT NULL GROUP BY t.apiUtilizada")
    List<Object[]> findTempoMedioProcessamentoPorApi();

    // Busca transcrições mais recentes
    @Query("SELECT t FROM Transcricao t ORDER BY t.dataProcessamento DESC")
    Page<Transcricao> findTranscricoesRecentes(Pageable pageable);

    // Busca transcrições por idioma com contagem
    @Query("SELECT t.idiomaDetectado, COUNT(t) FROM Transcricao t " +
           "WHERE t.idiomaDetectado IS NOT NULL GROUP BY t.idiomaDetectado")
    List<Object[]> countByIdioma();

    // Busca transcrições com dados JSON não nulos
    @Query("SELECT t FROM Transcricao t WHERE t.dadosJson IS NOT NULL")
    List<Transcricao> findWithDadosJson();

    // Busca transcrições por reunião com título específico
    @Query("SELECT t FROM Transcricao t JOIN t.reuniao r WHERE LOWER(r.titulo) LIKE LOWER(CONCAT('%', :titulo, '%'))")
    List<Transcricao> findByReuniaoTituloContaining(@Param("titulo") String titulo);

    // Busca transcrições eficientes (boa precisão e tempo baixo)
    @Query("SELECT t FROM Transcricao t WHERE t.precisaoTranscricao >= :precisaoMin " +
           "AND t.tempoProcessamento <= :tempoMax ORDER BY t.precisaoTranscricao DESC")
    List<Transcricao> findTranscricoesEficientes(
        @Param("precisaoMin") Double precisaoMin, 
        @Param("tempoMax") Long tempoMax
    );

    // Estatísticas gerais
    @Query("SELECT COUNT(t), AVG(t.precisaoTranscricao), AVG(t.tempoProcessamento), " +
           "AVG(t.duracaoAudio), AVG(t.totalPalavras) FROM Transcricao t")
    Object[] findEstatisticasGerais();

    // Busca transcrições com timestamp estruturado
    @Query("SELECT t FROM Transcricao t WHERE t.textoComTimestamps IS NOT NULL AND LENGTH(t.textoComTimestamps) > 0")
    List<Transcricao> findWithTimestamps();
}
