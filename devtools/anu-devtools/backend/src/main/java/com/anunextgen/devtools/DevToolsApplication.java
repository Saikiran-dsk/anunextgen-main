package com.anunextgen.devtools;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;
import org.springframework.cache.annotation.EnableCaching;
import org.springframework.scheduling.annotation.EnableAsync;

/**
 * ANU DevTools Service Application
 * 
 * Main Spring Boot application for the ANU DevTools backend service.
 * Provides REST APIs for user management, tool execution, favorites,
 * snippets, and analytics with multi-tenant support.
 */
@SpringBootApplication(
    scanBasePackages = {
        "com.anunextgen.devtools",
        "com.anunextgen.shared"
    }
)
@EntityScan("com.anunextgen.devtools.entity")
@EnableJpaRepositories("com.anunextgen.devtools.repository")
@EnableCaching
@EnableAsync
public class DevToolsApplication {

    public static void main(String[] args) {
        SpringApplication.run(DevToolsApplication.class, args);
    }
}