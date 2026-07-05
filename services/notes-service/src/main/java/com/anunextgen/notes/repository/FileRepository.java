package com.anunextgen.notes.repository;

import com.anunextgen.notes.entity.NoteFile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;

public interface FileRepository extends JpaRepository<NoteFile, Long> {
    List<NoteFile> findAllByUserId(String userId);
    
    @Query("SELECT f FROM NoteFile f WHERE f.userId = :userId AND (LOWER(f.name) LIKE LOWER(CONCAT('%', :query, '%')) OR LOWER(f.content) LIKE LOWER(CONCAT('%', :query, '%')))")
    List<NoteFile> searchFiles(String userId, String query);
    
    boolean existsByUserIdAndName(String userId, String name);
}
