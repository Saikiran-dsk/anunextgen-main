package com.anunextgen.spreadsheet;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class SpreadsheetServiceApplication {
	public static void main(String[] args) {
		SpringApplication.run(SpreadsheetServiceApplication.class, args);
	}
}
