package com.anunextgen.anusheets.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

@ResponseStatus(HttpStatus.NOT_FOUND)
public class SpreadsheetNotFoundException extends RuntimeException {
    public SpreadsheetNotFoundException(String message) {
        super(message);
    }
}
