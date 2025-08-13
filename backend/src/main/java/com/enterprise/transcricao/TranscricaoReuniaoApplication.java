package com.enterprise.transcricao;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication
@EnableAsync
public class TranscricaoReuniaoApplication {

    public static void main(String[] args) {
        SpringApplication.run(TranscricaoReuniaoApplication.class, args);
    }
}
