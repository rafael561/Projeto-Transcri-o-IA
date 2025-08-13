package com.enterprise.transcricao.repository;

import com.enterprise.transcricao.model.entity.RelatorioFURPS;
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
public interface RelatorioRepository extends JpaRepository<RelatorioFURPS, Long> {

    // Busca relatório por ID da reunião
    Optional<RelatorioFURPS> findByReuniaoId(Long reuniaoId);

    // Busca relatórios por API utilizada
    List<RelatorioFURPS> findByApiUtilizada(String apiUtilizada);

    // Busca relatórios por período de geração
    Page<RelatorioFURPS> findByDataGeracaoBetween(
        LocalDateTime dataInicio, 
        LocalDateTime dataFim, 
        Pageable pageable
    );

    // Busca relatórios com tempo de processamento alto
    @Query("SELECT r FROM RelatorioFURPS r WHERE r.tempoProcessamento > :tempoLimite ORDER BY r.tempoProcessamento DESC")
    List<RelatorioFURPS> findByTempoProcessamentoAlto(@Param("tempoLimite") Long tempoLimite);

    // Busca por conteúdo nas seções FURPS
    @Query("SELECT r FROM RelatorioFURPS r WHERE " +
           "LOWER(r.funcionalidadeResumo) LIKE LOWER(CONCAT('%', :termo, '%')) OR " +
           "LOWER(r.usabilidadeResumo) LIKE LOWER(CONCAT('%', :termo, '%')) OR " +
           "LOWER(r.confiabilidadeResumo) LIKE LOWER(CONCAT('%', :termo, '%')) OR " +
           "LOWER(r.performanceResumo) LIKE LOWER(CONCAT('%', :termo, '%')) OR " +
           "LOWER(r.suportabilidadeResumo) LIKE LOWER(CONCAT('%', :termo, '%'))")
    Page<RelatorioFURPS> findByConteudoFurps(@Param("termo") String termo, Pageable pageable);

    // Busca por riscos identificados
    @Query("SELECT r FROM RelatorioFURPS r WHERE LOWER(r.riscosIdentificados) LIKE LOWER(CONCAT('%', :risco, '%'))")
    List<RelatorioFURPS> findByRiscosContaining(@Param("risco") String risco);

    // Busca por oportunidades identificadas
    @Query("SELECT r FROM RelatorioFURPS r WHERE LOWER(r.oportunidadesIdentificadas) LIKE LOWER(CONCAT('%', :oportunidade, '%'))")
    List<RelatorioFURPS> findByOportunidadesContaining(@Param("oportunidade") String oportunidade);

    // Busca por decisões principais
    @Query("SELECT r FROM RelatorioFURPS r WHERE LOWER(r.principaisDecisoes) LIKE LOWER(CONCAT('%', :decisao, '%'))")
    List<RelatorioFURPS> findByDecisoesContaining(@Param("decisao") String decisao);

    // Busca relatórios por título da reunião
    @Query("SELECT r FROM RelatorioFURPS r JOIN r.reuniao re WHERE LOWER(re.titulo) LIKE LOWER(CONCAT('%', :titulo, '%'))")
    List<RelatorioFURPS> findByReuniaoTituloContaining(@Param("titulo") String titulo);

    // Estatísticas de tempo médio de processamento por API
    @Query("SELECT r.apiUtilizada, AVG(r.tempoProcessamento) FROM RelatorioFURPS r " +
           "WHERE r.tempoProcessamento IS NOT NULL GROUP BY r.apiUtilizada")
    List<Object[]> findTempoMedioProcessamentoPorApi();

    // Busca relatórios mais recentes
    @Query("SELECT r FROM RelatorioFURPS r ORDER BY r.dataGeracao DESC")
    Page<RelatorioFURPS> findRelatoriosRecentes(Pageable pageable);

    // Contagem de relatórios por mês
    @Query("SELECT YEAR(r.dataGeracao), MONTH(r.dataGeracao), COUNT(r) FROM RelatorioFURPS r " +
           "GROUP BY YEAR(r.dataGeracao), MONTH(r.dataGeracao) ORDER BY YEAR(r.dataGeracao) DESC, MONTH(r.dataGeracao) DESC")
    List<Object[]> countRelatoriosPorMes();

    // Busca relatórios com dados JSON completos
    @Query("SELECT r FROM RelatorioFURPS r WHERE r.dadosJsonCompleto IS NOT NULL AND LENGTH(r.dadosJsonCompleto) > 0")
    List<RelatorioFURPS> findWithDadosJsonCompleto();

    // Busca relatórios por seção FURPS específica com conteúdo
    @Query("SELECT r FROM RelatorioFURPS r WHERE " +
           "(:funcionalidade = true AND r.funcionalidadeResumo IS NOT NULL AND LENGTH(r.funcionalidadeResumo) > 0) OR " +
           "(:usabilidade = true AND r.usabilidadeResumo IS NOT NULL AND LENGTH(r.usabilidadeResumo) > 0) OR " +
           "(:confiabilidade = true AND r.confiabilidadeResumo IS NOT NULL AND LENGTH(r.confiabilidadeResumo) > 0) OR " +
           "(:performance = true AND r.performanceResumo IS NOT NULL AND LENGTH(r.performanceResumo) > 0) OR " +
           "(:suportabilidade = true AND r.suportabilidadeResumo IS NOT NULL AND LENGTH(r.suportabilidadeResumo) > 0)")
    List<RelatorioFURPS> findBySecoesFurpsComConteudo(
        @Param("funcionalidade") boolean funcionalidade,
        @Param("usabilidade") boolean usabilidade,
        @Param("confiabilidade") boolean confiabilidade,
        @Param("performance") boolean performance,
        @Param("suportabilidade") boolean suportabilidade
    );

    // Estatísticas gerais dos relatórios
    @Query("SELECT COUNT(r), AVG(r.tempoProcessamento) FROM RelatorioFURPS r")
    Object[] findEstatisticasGerais();

    // Busca relatórios com resumo geral
    @Query("SELECT r FROM RelatorioFURPS r WHERE r.resumoGeral IS NOT NULL AND LENGTH(r.resumoGeral) > 0")
    List<RelatorioFURPS> findWithResumoGeral();

    // Busca relatório completo com associações
    @Query("SELECT r FROM RelatorioFURPS r " +
           "JOIN FETCH r.reuniao re " +
           "LEFT JOIN FETCH re.transcricao " +
           "LEFT JOIN FETCH re.participantes " +
           "WHERE r.id = :id")
    Optional<RelatorioFURPS> findByIdWithAssociations(@Param("id") Long id);

    // Busca relatórios por data da reunião (não da geração do relatório)
    @Query("SELECT r FROM RelatorioFURPS r JOIN r.reuniao re WHERE re.dataReuniao BETWEEN :dataInicio AND :dataFim")
    Page<RelatorioFURPS> findByDataReuniaoBetween(
        @Param("dataInicio") LocalDateTime dataInicio,
        @Param("dataFim") LocalDateTime dataFim,
        Pageable pageable
    );
}
