package com.anunextgen.anusheets;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;

@SpringBootApplication
@EnableJpaAuditing
public class AnuSheetsApplication {

    public static void main(String[] args) {
        SpringApplication.run(AnuSheetsApplication.class, args);
    }
}
