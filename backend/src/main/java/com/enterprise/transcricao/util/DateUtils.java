package com.enterprise.transcricao.util;

import org.springframework.stereotype.Component;

import java.time.*;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Locale;

@Component
public class DateUtils {

    // Formatadores comuns
    public static final DateTimeFormatter FORMATTER_BR = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm:ss");
    public static final DateTimeFormatter FORMATTER_BR_SHORT = DateTimeFormatter.ofPattern("dd/MM/yyyy");
    public static final DateTimeFormatter FORMATTER_ISO = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");
    public static final DateTimeFormatter FORMATTER_ISO_SHORT = DateTimeFormatter.ofPattern("yyyy-MM-dd");
    public static final DateTimeFormatter FORMATTER_TIMESTAMP = DateTimeFormatter.ofPattern("yyyyMMddHHmmss");
    public static final DateTimeFormatter FORMATTER_FILENAME = DateTimeFormatter.ofPattern("yyyy-MM-dd_HHmm");

    // Formatadores para exibição amigável
    public static final DateTimeFormatter FORMATTER_FRIENDLY = DateTimeFormatter.ofPattern("EEEE, dd 'de' MMMM 'de' yyyy 'às' HH:mm", new Locale("pt", "BR"));
    public static final DateTimeFormatter FORMATTER_TIME_ONLY = DateTimeFormatter.ofPattern("HH:mm:ss");

    /**
     * Converte LocalDateTime para string no formato brasileiro
     */
    public String formatToBrazilian(LocalDateTime dateTime) {
        if (dateTime == null) return "";
        return dateTime.format(FORMATTER_BR);
    }

    /**
     * Converte LocalDateTime para string no formato ISO
     */
    public String formatToISO(LocalDateTime dateTime) {
        if (dateTime == null) return "";
        return dateTime.format(FORMATTER_ISO);
    }

    /**
     * Converte LocalDateTime para formato amigável em português
     */
    public String formatToFriendly(LocalDateTime dateTime) {
        if (dateTime == null) return "";
        return dateTime.format(FORMATTER_FRIENDLY);
    }

    /**
     * Converte LocalDateTime para timestamp usado em nomes de arquivo
     */
    public String formatForFilename(LocalDateTime dateTime) {
        if (dateTime == null) dateTime = LocalDateTime.now();
        return dateTime.format(FORMATTER_FILENAME);
    }

    /**
     * Converte string para LocalDateTime tentando diferentes formatos
     */
    public LocalDateTime parseFlexible(String dateString) {
        if (dateString == null || dateString.trim().isEmpty()) {
            return null;
        }

        String cleaned = dateString.trim();

        // Lista de formatadores para tentar
        List<DateTimeFormatter> formatters = List.of(
            FORMATTER_BR,
            FORMATTER_ISO,
            DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm"),
            DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm"),
            DateTimeFormatter.ofPattern("dd-MM-yyyy HH:mm:ss"),
            DateTimeFormatter.ofPattern("yyyy/MM/dd HH:mm:ss"),
            DateTimeFormatter.ISO_LOCAL_DATE_TIME,
            DateTimeFormatter.ofPattern("dd/MM/yyyy"),
            DateTimeFormatter.ofPattern("yyyy-MM-dd")
        );

        for (DateTimeFormatter formatter : formatters) {
            try {
                // Tentar parsing completo
                return LocalDateTime.parse(cleaned, formatter);
            } catch (DateTimeParseException e) {
                // Tentar parsing apenas de data (adicionar horário padrão)
                try {
                    LocalDate date = LocalDate.parse(cleaned, formatter);
                    return date.atStartOfDay();
                } catch (DateTimeParseException ignored) {
                    // Continuar tentando outros formatos
                }
            }
        }

        throw new IllegalArgumentException("Não foi possível converter a data: " + dateString);
    }

    /**
     * Calcula diferença em minutos entre duas datas
     */
    public long differenceInMinutes(LocalDateTime start, LocalDateTime end) {
        if (start == null || end == null) return 0;
        return ChronoUnit.MINUTES.between(start, end);
    }

    /**
     * Calcula diferença em horas entre duas datas
     */
    public long differenceInHours(LocalDateTime start, LocalDateTime end) {
        if (start == null || end == null) return 0;
        return ChronoUnit.HOURS.between(start, end);
    }

    /**
     * Calcula diferença em dias entre duas datas
     */
    public long differenceInDays(LocalDateTime start, LocalDateTime end) {
        if (start == null || end == null) return 0;
        return ChronoUnit.DAYS.between(start.toLocalDate(), end.toLocalDate());
    }

    /**
     * Formata duração em minutos para string legível
     */
    public String formatDuration(Integer minutes) {
        if (minutes == null || minutes <= 0) return "0 minutos";

        int hours = minutes / 60;
        int remainingMinutes = minutes % 60;

        if (hours == 0) {
            return remainingMinutes + " minuto" + (remainingMinutes != 1 ? "s" : "");
        } else if (remainingMinutes == 0) {
            return hours + " hora" + (hours != 1 ? "s" : "");
        } else {
            return hours + "h" + String.format("%02d", remainingMinutes) + "min";
        }
    }

    /**
     * Formata duração em segundos para string legível
     */
    public String formatDurationFromSeconds(Integer seconds) {
        if (seconds == null || seconds <= 0) return "0 segundos";

        int hours = seconds / 3600;
        int minutes = (seconds % 3600) / 60;
        int remainingSeconds = seconds % 60;

        StringBuilder sb = new StringBuilder();
        
        if (hours > 0) {
            sb.append(hours).append("h");
        }
        if (minutes > 0) {
            if (sb.length() > 0) sb.append(" ");
            sb.append(minutes).append("min");
        }
        if (remainingSeconds > 0 || sb.length() == 0) {
            if (sb.length() > 0) sb.append(" ");
            sb.append(remainingSeconds).append("s");
        }

        return sb.toString();
    }

    /**
     * Verifica se data está dentro de um período
     */
    public boolean isDateInRange(LocalDateTime date, LocalDateTime start, LocalDateTime end) {
        if (date == null) return false;
        if (start == null && end == null) return true;
        if (start == null) return !date.isAfter(end);
        if (end == null) return !date.isBefore(start);
        return !date.isBefore(start) && !date.isAfter(end);
    }

    /**
     * Retorna início do dia para uma data
     */
    public LocalDateTime startOfDay(LocalDateTime dateTime) {
        if (dateTime == null) return null;
        return dateTime.toLocalDate().atStartOfDay();
    }

    /**
     * Retorna final do dia para uma data
     */
    public LocalDateTime endOfDay(LocalDateTime dateTime) {
        if (dateTime == null) return null;
        return dateTime.toLocalDate().atTime(23, 59, 59);
    }

    /**
     * Converte LocalDateTime para timestamp Unix
     */
    public long toUnixTimestamp(LocalDateTime dateTime) {
        if (dateTime == null) return 0;
        return dateTime.atZone(ZoneId.systemDefault()).toEpochSecond();
    }

    /**
     * Converte timestamp Unix para LocalDateTime
     */
    public LocalDateTime fromUnixTimestamp(long timestamp) {
        return LocalDateTime.ofInstant(Instant.ofEpochSecond(timestamp), ZoneId.systemDefault());
    }

    /**
     * Calcula idade em anos a partir de data de nascimento
     */
    public int calculateAge(LocalDate birthDate) {
        if (birthDate == null) return 0;
        return Period.between(birthDate, LocalDate.now()).getYears();
    }

    /**
     * Retorna descrição relativa do tempo (ex: "há 2 horas", "em 3 dias")
     */
    public String getRelativeTimeDescription(LocalDateTime dateTime) {
        if (dateTime == null) return "";

        LocalDateTime now = LocalDateTime.now();
        boolean isFuture = dateTime.isAfter(now);
        LocalDateTime reference = isFuture ? dateTime : now;
        LocalDateTime target = isFuture ? now : dateTime;

        long minutes = ChronoUnit.MINUTES.between(target, reference);
        long hours = ChronoUnit.HOURS.between(target, reference);
        long days = ChronoUnit.DAYS.between(target, reference);

        String prefix = isFuture ? "em " : "há ";
        String suffix = "";

        if (minutes < 1) {
            return isFuture ? "agora" : "agora mesmo";
        } else if (minutes < 60) {
            suffix = minutes + " minuto" + (minutes != 1 ? "s" : "");
        } else if (hours < 24) {
            suffix = hours + " hora" + (hours != 1 ? "s" : "");
        } else if (days < 7) {
            suffix = days + " dia" + (days != 1 ? "s" : "");
        } else if (days < 30) {
            long weeks = days / 7;
            suffix = weeks + " semana" + (weeks != 1 ? "s" : "");
        } else if (days < 365) {
            long months = days / 30;
            suffix = months + " mês" + (months != 1 ? "es" : "");
        } else {
            long years = days / 365;
            suffix = years + " ano" + (years != 1 ? "s" : "");
        }

        return prefix + suffix;
    }

    /**
     * Valida se string é uma data válida
     */
    public boolean isValidDate(String dateString) {
        try {
            parseFlexible(dateString);
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    /**
     * Retorna próximo dia útil (segunda a sexta)
     */
    public LocalDate getNextWorkday(LocalDate date) {
        if (date == null) date = LocalDate.now();
        
        LocalDate next = date.plusDays(1);
        
        // Pular fins de semana
        while (next.getDayOfWeek() == DayOfWeek.SATURDAY || 
               next.getDayOfWeek() == DayOfWeek.SUNDAY) {
            next = next.plusDays(1);
        }
        
        return next;
    }

    /**
     * Verifica se data é fim de semana
     */
    public boolean isWeekend(LocalDate date) {
        if (date == null) return false;
        DayOfWeek dayOfWeek = date.getDayOfWeek();
        return dayOfWeek == DayOfWeek.SATURDAY || dayOfWeek == DayOfWeek.SUNDAY;
    }

    /**
     * Retorna nome do mês em português
     */
    public String getMonthName(LocalDateTime dateTime) {
        if (dateTime == null) return "";
        return dateTime.format(DateTimeFormatter.ofPattern("MMMM", new Locale("pt", "BR")));
    }

    /**
     * Retorna nome do dia da semana em português
     */
    public String getDayOfWeekName(LocalDateTime dateTime) {
        if (dateTime == null) return "";
        return dateTime.format(DateTimeFormatter.ofPattern("EEEE", new Locale("pt", "BR")));
    }
}
