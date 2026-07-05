package com.anunextgen.devtools;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.domain.EntityScan;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;
import org.springframework.cache.annotation.EnableCaching;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.transaction.annotation.EnableTransactionManagement;

/**
 * ANU DevTools Spring Boot Application
 * 
 * Main application class that bootstraps the ANU DevTools backend service.
 * 
 * Features enabled:
 * - JPA repositories and entity scanning
 * - Caching support
 * - Async method execution
 * - Scheduled task execution
 * - Transaction management
 */
@SpringBootApplication(scanBasePackages = "com.anunextgen.devtools")
@EntityScan("com.anunextgen.devtools.entity")
@EnableJpaRepositories("com.anunextgen.devtools.repository")
@EnableCaching
@EnableAsync
@EnableScheduling
@EnableTransactionManagement
public class ANUDevToolsApplication {
    
    public static void main(String[] args) {
        SpringApplication.run(ANUDevToolsApplication.class, args);
    }
}