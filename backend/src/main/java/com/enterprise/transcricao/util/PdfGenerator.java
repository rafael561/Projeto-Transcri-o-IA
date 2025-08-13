package com.enterprise.transcricao.util;

import com.itextpdf.html2pdf.HtmlConverter;
import com.itextpdf.kernel.pdf.PdfDocument;
import com.itextpdf.kernel.pdf.PdfWriter;
import com.itextpdf.kernel.pdf.PdfDocumentInfo;
import com.itextpdf.layout.Document;
import com.itextpdf.layout.element.Paragraph;
import com.itextpdf.layout.property.TextAlignment;
import com.enterprise.transcricao.config.PdfConfig;
import com.enterprise.transcricao.dto.RelatorioDTO;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.io.*;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.Map;

@Component
public class PdfGenerator {

    private static final Logger logger = LoggerFactory.getLogger(PdfGenerator.class);

    @Autowired
    private PdfConfig pdfConfig;

    /**
     * Gera PDF do relatório FURPS completo
     */
    public String generateFurpsReportPdf(RelatorioDTO relatorioDTO) throws IOException {
        logger.info("Iniciando geração de PDF para reunião ID: {}", relatorioDTO.getReuniaoId());

        // Preparar dados para o template
        Map<String, Object> templateData = prepareTemplateData(relatorioDTO);
        
        // Carregar e processar template HTML
        String htmlContent = loadAndProcessTemplate(PdfConfig.Templates.FURPS_REPORT, templateData);
        
        // Gerar nome único do arquivo
        String fileName = pdfConfig.generateFileName(
            PdfConfig.ExportSettings.DEFAULT_PDF_NAME_PATTERN, 
            relatorioDTO.getReuniaoId()
        ) + PdfConfig.ExportSettings.PDF_EXTENSION;
        
        Path outputPath = pdfConfig.getOutputPath().resolve(fileName);
        
        // Criar diretório se não existir
        Files.createDirectories(outputPath.getParent());
        
        // Gerar PDF
        try (FileOutputStream fos = new FileOutputStream(outputPath.toFile())) {
            PdfWriter writer = new PdfWriter(fos);
            PdfDocument pdfDoc = new PdfDocument(writer);
            
            // Configurar metadados do PDF
            configurePdfMetadata(pdfDoc, relatorioDTO);
            
            // Converter HTML para PDF
            HtmlConverter.convertToPdf(htmlContent, pdfDoc);
            
            logger.info("PDF gerado com sucesso: {}", outputPath.toString());
            return outputPath.toString();
            
        } catch (Exception e) {
            logger.error("Erro ao gerar PDF para reunião ID: {}", relatorioDTO.getReuniaoId(), e);
            throw new IOException("Falha na geração do PDF", e);
        }
    }

    /**
     * Gera PDF simples apenas com transcrição
     */
    public String generateTranscriptionPdf(String transcricaoTexto, String tituloReuniao, Long reuniaoId) throws IOException {
        logger.info("Gerando PDF de transcrição para reunião ID: {}", reuniaoId);

        String fileName = "transcricao-" + reuniaoId + "-" + System.currentTimeMillis() + ".pdf";
        Path outputPath = pdfConfig.getOutputPath().resolve(fileName);
        
        Files.createDirectories(outputPath.getParent());
        
        try (FileOutputStream fos = new FileOutputStream(outputPath.toFile())) {
            PdfWriter writer = new PdfWriter(fos);
            PdfDocument pdfDoc = new PdfDocument(writer);
            Document document = new Document(pdfDoc);
            
            // Configurar metadados
            PdfDocumentInfo info = pdfDoc.getDocumentInfo();
            info.setTitle("Transcrição: " + tituloReuniao);
            info.setCreator(PdfConfig.PdfMetadata.CREATOR);
            info.setProducer(PdfConfig.PdfMetadata.PRODUCER);
            
            // Adicionar título
            Paragraph titulo = new Paragraph("TRANSCRIÇÃO DA REUNIÃO")
                    .setFontSize(PdfConfig.PdfSettings.TITLE_FONT_SIZE)
                    .setBold()
                    .setTextAlignment(TextAlignment.CENTER);
            document.add(titulo);
            
            // Adicionar subtítulo
            Paragraph subtitulo = new Paragraph(tituloReuniao)
                    .setFontSize(PdfConfig.PdfSettings.HEADER_FONT_SIZE)
                    .setTextAlignment(TextAlignment.CENTER)
                    .setMarginBottom(20);
            document.add(subtitulo);
            
            // Adicionar transcrição
            Paragraph conteudo = new Paragraph(transcricaoTexto)
                    .setFontSize(PdfConfig.PdfSettings.DEFAULT_FONT_SIZE)
                    .setTextAlignment(TextAlignment.JUSTIFIED);
            document.add(conteudo);
            
            document.close();
            
            logger.info("PDF de transcrição gerado: {}", outputPath.toString());
            return outputPath.toString();
            
        } catch (Exception e) {
            logger.error("Erro ao gerar PDF de transcrição para reunião ID: {}", reuniaoId, e);
            throw new IOException("Falha na geração do PDF de transcrição", e);
        }
    }

    /**
     * Prepara dados para substituição no template HTML
     */
    private Map<String, Object> prepareTemplateData(RelatorioDTO relatorioDTO) {
        Map<String, Object> data = new HashMap<>();
        
        // Informações básicas
        data.put("tituloReuniao", relatorioDTO.getTituloReuniao());
        data.put("dataReuniao", formatDateTime(relatorioDTO.getDataReuniao()));
        data.put("duracao", relatorioDTO.getDuracao());
        data.put("dataGeracao", formatDateTime(LocalDateTime.now()));
        
        // Participantes
        data.put("participantes", relatorioDTO.getParticipantes());
        data.put("totalParticipantes", relatorioDTO.getParticipantes() != null ? relatorioDTO.getParticipantes().size() : 0);
        
        // Análise FURPS
        data.put("furps", relatorioDTO.getFurpsAnalise());
        
        // Resumo e conclusões
        data.put("resumoExecutivo", relatorioDTO.getResumoExecutivo());
        data.put("conclusoes", relatorioDTO.getConclusoes());
        data.put("proximosPassos", relatorioDTO.getProximosPassos());
        
        // Metadados
        data.put("metadados", relatorioDTO.getMetadados());
        
        return data;
    }

    /**
     * Carrega template HTML e processa substituições
     */
    private String loadAndProcessTemplate(String templateName, Map<String, Object> data) throws IOException {
        Path templatePath = pdfConfig.getTemplatePath().resolve(templateName);
        
        if (!Files.exists(templatePath)) {
            throw new FileNotFoundException("Template não encontrado: " + templatePath);
        }
        
        String htmlContent = Files.readString(templatePath);
        
        // Processar substituições simples ({{variavel}})
        for (Map.Entry<String, Object> entry : data.entrySet
