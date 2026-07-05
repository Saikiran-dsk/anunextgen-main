package com.anunextgen.editor.repository;

import com.anunextgen.editor.entity.FileNode;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface FileRepository extends JpaRepository<FileNode, String> {
    List<FileNode> findByUserId(Long userId);

    @Query("SELECT f FROM FileNode f WHERE f.userId = :userId AND (LOWER(f.name) LIKE LOWER(CONCAT('%', :query, '%')) OR LOWER(f.content) LIKE LOWER(CONCAT('%', :query, '%')))")
    List<FileNode> searchFiles(@Param("userId") Long userId, @Param("query") String query);
}
