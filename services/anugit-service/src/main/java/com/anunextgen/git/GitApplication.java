package com.anunextgen.git;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class GitApplication {
    public static void main(String[] args) {
        SpringApplication.run(GitApplication.class, args);
    }
}
