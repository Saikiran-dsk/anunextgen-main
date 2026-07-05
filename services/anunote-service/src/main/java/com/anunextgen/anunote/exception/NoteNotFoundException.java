package com.anunextgen.anunote.exception;

import java.util.UUID;

public class NoteNotFoundException extends RuntimeException {
    private final UUID noteId;

    public NoteNotFoundException(UUID noteId) {
        super("Note not found with id: " + noteId);
        this.noteId = noteId;
    }

    public UUID getNoteId() {
        return noteId;
    }
}