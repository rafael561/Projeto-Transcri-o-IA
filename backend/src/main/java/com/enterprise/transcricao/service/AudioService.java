package com.enterprise.transcricao.service;

import com.enterprise.transcricao.config.TranskriptorConfig;
import com.enterprise.transcricao.dto.UploadAudioDTO;
import com.enterprise.transcricao.model.entity.Reuniao;
import com.enterprise.transcricao.repository.ReuniaoRepository;
import com.enterprise.transcricao.util.DateUtils;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;
import java.util.UUID;

@Service
public class AudioService {

    private static final Logger logger = LoggerFactory.getLogger(AudioService.class);

    @Autowired
    private ReuniaoRepository reuniaoRepository;

    @Autowired
    private DateUtils dateUtils;

    @Value("${file.upload.directory}")
    private String uploadDirectory;

    @Value("${file.upload.max-size}")
    private long maxFileSize;

    // Formatos suportados
    private static final List<String> SUPPORTED_AUDIO_FORMATS = Arrays.asList(
        "audio/mp3", "audio/mpeg", "audio/wav", "audio/wave", "audio/x-wav",
        "audio/m4a", "audio/mp4", "audio/ogg", "audio/flac", "audio/aac"
    );

    private static final List<String> SUPPORTED_VIDEO_FORMATS = Arrays.asList(
        "video/mp4", "video/avi", "video/mov", "video/quicktime", 
        "video/mkv", "video/wmv", "video/webm"
    );

    /**
     * Faz upload e salva arquivo de áudio/vídeo
     */
    public Reuniao uploadAudioFile(MultipartFile file, UploadAudioDTO uploadDTO) throws IOException {
        logger.info("Iniciando upload de arquivo: {}", file.getOriginalFilename());

        // Validações do arquivo
        validateFile(file);

        // Criar diretório se não existir
        Path uploadPath = Paths.get(uploadDirectory);
        Files.createDirectories(uploadPath);

        // Gerar nome único para o arquivo
        String fileName = generateUniqueFileName(file.getOriginalFilename());
        Path filePath = uploadPath.resolve(fileName);

        // Salvar arquivo no sistema
        Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

        logger.info("Arquivo salvo: {}", filePath.toString());

        // Criar entidade Reunião
        Reuniao reuniao = createReuniaoFromUpload(uploadDTO, filePath.toString(), file);

        // Salvar no banco de dados
        reuniao = reuniaoRepository.save(reuniao);

        logger.info("Reunião criada com ID: {}", reuniao.getId());
        return reuniao;
    }

    /**
     * Valida arquivo de upload
     */
    public void validateFile(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Arquivo não pode estar vazio");
        }

        // Validar tamanho do arquivo
        if (file.getSize() > maxFileSize) {
            throw new IllegalArgumentException(
                String.format("Arquivo muito grande. Máximo permitido: %d MB", maxFileSize / (1024 * 1024))
            );
        }

        // Validar tipo MIME
        String contentType = file.getContentType();
        if (contentType == null) {
            throw new IllegalArgumentException("Tipo de arquivo não identificado");
        }

        if (!SUPPORTED_AUDIO_FORMATS.contains(contentType) && 
            !SUPPORTED_VIDEO_FORMATS.contains(contentType)) {
            throw new IllegalArgumentException(
                "Formato de arquivo não suportado: " + contentType + 
                ". Formatos aceitos: MP3, WAV, M4A, OGG, FLAC, AAC, MP4, AVI, MOV"
            );
        }

        // Validar extensão do arquivo
        String fileName = file.getOriginalFilename();
        if (fileName == null || !hasValidExtension(fileName)) {
            throw new IllegalArgumentException("Extensão de arquivo inválida");
        }

        logger.info("Arquivo validado com sucesso: {} ({})", fileName, contentType);
    }

    /**
     * Verifica informações do arquivo (duração, codec, etc.)
     */
    public FileInfo analyzeAudioFile(String filePath) {
        logger.info("Analisando arquivo de áudio: {}", filePath);

        FileInfo fileInfo = new FileInfo();
        File file = new File(filePath);

        if (!file.exists()) {
            throw new IllegalArgumentException("Arquivo não encontrado: " + filePath);
        }

        try {
            // Informações básicas
            fileInfo.setFilePath(filePath);
            fileInfo.setFileSize(file.length());
            fileInfo.setFileName(file.getName());

            // Tentar detectar duração e outras propriedades
            // Em ambiente real, usaria bibliotecas como Jave ou FFmpeg
            fileInfo.setDuration(estimateAudioDuration(file));
            fileInfo.setFormat(detectAudioFormat(filePath));
            fileInfo.setBitrate(estimateBitrate(file));
            fileInfo.setSampleRate(44100); // Valor padrão
            fileInfo.setChannels(2); // Estéreo padrão

            logger.info("Análise do arquivo concluída: duração ~{}min", fileInfo.getDuration());
            return fileInfo;

        } catch (Exception e) {
            logger.error("Erro na análise do arquivo: {}", filePath, e);
            throw new RuntimeException("Falha na análise do arquivo", e);
        }
    }

    /**
     * Remove arquivo de áudio do sistema
     */
    public boolean deleteAudioFile(String filePath) {
        logger.info("Removendo arquivo: {}", filePath);

        try {
            Path path = Paths.get(filePath);
            boolean deleted = Files.deleteIfExists(path);
            
            if (deleted) {
                logger.info("Arquivo removido com sucesso: {}", filePath);
            } else {
                logger.warn("Arquivo não encontrado para remoção: {}", filePath);
            }
            
            return deleted;
            
        } catch (IOException e) {
            logger.error("Erro ao remover arquivo: {}", filePath, e);
            return false;
        }
    }

    /**
     * Lista formatos suportados
     */
    public List<String> getSupportedFormats() {
        return Arrays.asList(
            "MP3", "WAV", "M4A", "OGG", "FLAC", "AAC",  // Áudio
            "MP4", "AVI", "MOV", "MKV", "WMV", "WEBM"   // Vídeo
        );
    }

    /**
     * Verifica espaço disponível em disco
     */
    public long getAvailableDiskSpace() {
        try {
            Path uploadPath = Paths.get(uploadDirectory);
            return Files.getFileStore(uploadPath).getUsableSpace();
        } catch (IOException e) {
            logger.error("Erro ao verificar espaço em disco", e);
            return 0;
        }
    }

    /**
     * Limpa arquivos antigos para liberar espaço
     */
    public void cleanupOldFiles(int daysOld) {
        logger.info("Iniciando limpeza de arquivos com mais de {} dias", daysOld);

        try {
            Path uploadPath = Paths.get(uploadDirectory);
            if (!Files.exists(uploadPath)) return;

            long cutoffTime = System.currentTimeMillis() - (daysOld * 24L * 60L * 60L * 1000L);

            Files.walk(uploadPath)
                    .filter(Files::isRegularFile)
                    .filter(path -> {
                        try {
                            return Files.getLastModifiedTime(path).toMillis() < cutoffTime;
                        } catch (IOException e) {
                            return false;
                        }
                    })
                    .forEach(path -> {
                        try {
                            Files.delete(path);
                            logger.info("Arquivo antigo removido: {}", path);
                        } catch (IOException e) {
                            logger.warn("Não foi possível remover arquivo: {}", path, e);
                        }
                    });

        } catch (Exception e) {
            logger.error("Erro na limpeza de arquivos antigos", e);
        }
    }

    // Métodos privados auxiliares

    private String generateUniqueFileName(String originalFileName) {
        String extension = getFileExtension(originalFileName);
        String timestamp = dateUtils.formatForFilename(LocalDateTime.now());
        String uuid = UUID.randomUUID().toString().substring(0, 8);
        
        return String.format("audio_%s_%s.%s", timestamp, uuid, extension);
    }

    private String getFileExtension(String fileName) {
        if (fileName == null) return "tmp";
        int lastDot = fileName.lastIndexOf('.');
        return lastDot > 0 ? fileName.substring(lastDot + 1).toLowerCase() : "tmp";
    }

    private boolean hasValidExtension(String fileName) {
        String extension = getFileExtension(fileName).toLowerCase();
        List<String> validExtensions = Arrays.asList(
            "mp3", "wav", "m4a", "ogg", "flac", "aac",
            "mp4", "avi", "mov", "mkv", "wmv", "webm"
        );
        return validExtensions.contains(extension);
    }

    private Reuniao createReuniaoFromUpload(UploadAudioDTO uploadDTO, String filePath, MultipartFile file) {
        Reuniao reuniao = new Reuniao();
        
        reuniao.setTitulo(uploadDTO.getTitulo());
        reuniao.setDataReuniao(uploadDTO.getDataReuniao());
        reuniao.setArquivoAudio(filePath);
        
        // Estimar duração se não fornecida
        if (uploadDTO.getDuracao() != null) {
            reuniao.setDuracao(uploadDTO.getDuracao());
        } else {
            // Estimar duração baseada no tamanho do arquivo
            int estimatedDuration = estimateAudioDuration(new File(filePath));
            reuniao.setDuracao(estimatedDuration);
        }

        return reuniao;
    }

    private int estimateAudioDuration(File file) {
        // Estimativa simples baseada no tamanho do arquivo
        // Em produção, usaria bibliotecas especializadas para análise de mídia
        long fileSizeInBytes = file.length();
        
        // Estimativa aproximada para MP3 128kbps: ~1MB por minuto
        long estimatedMinutes = fileSizeInBytes / (1024 * 1024);
        
        // Limitar entre 1 minuto e 240 minutos (4 horas)
        return Math.max(1, Math.min(240, (int) estimatedMinutes));
    }

    private String detectAudioFormat(String filePath) {
        String extension = getFileExtension(filePath);
        switch (extension.toLowerCase()) {
            case "mp3": return "MPEG-1 Audio Layer III";
            case "wav": return "Waveform Audio File Format";
            case "m4a": return "MPEG-4 Audio";
            case "ogg": return "Ogg Vorbis";
            case "flac": return "Free Lossless Audio Codec";
            case "aac": return "Advanced Audio Coding";
            case "mp4": return "MPEG-4 Video";
            case "avi": return "Audio Video Interleave";
            case "mov": return "QuickTime Movie";
            default: return "Unknown Format";
        }
    }

    private int estimateBitrate(File file) {
        // Estimativa simples de bitrate
        // Em produção, seria obtido através de análise real do arquivo
        long fileSizeInBytes = file.length();
        int durationMinutes = estimateAudioDuration(file);
        
        if (durationMinutes > 0) {
            long bitsPerSecond = (fileSizeInBytes * 8) / (durationMinutes * 60);
            return (int) (bitsPerSecond / 1000); // Converter para kbps
        }
        
        return 128; // Valor padrão
    }

    // Classe interna para informações do arquivo
    public static class FileInfo {
        private String filePath;
        private String fileName;
        private long fileSize;
        private int duration; // em minutos
        private String format;
        private int bitrate; // em kbps
        private int sampleRate;
        private int channels;

        // Getters e Setters
        public String getFilePath() { return filePath; }
        public void setFilePath(String filePath) { this.filePath = filePath; }

        public String getFileName() { return fileName; }
        public void setFileName(String fileName) { this.fileName = fileName; }

        public long getFileSize() { return fileSize; }
        public void setFileSize(long fileSize) { this.fileSize = fileSize; }

        public int getDuration() { return duration; }
        public void setDuration(int duration) { this.duration = duration; }

        public String getFormat() { return format; }
        public void setFormat(String format) { this.format = format; }

        public int getBitrate() { return bitrate; }
        public void setBitrate(int bitrate) { this.bitrate = bitrate; }

        public int getSampleRate() { return sampleRate; }
        public void setSampleRate(int sampleRate) { this.sampleRate = sampleRate; }

        public int getChannels() { return channels; }
        public void setChannels(int channels) { this.channels = channels; }
    }
}
