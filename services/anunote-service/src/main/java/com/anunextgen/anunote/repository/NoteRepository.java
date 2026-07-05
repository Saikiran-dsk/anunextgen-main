package com.anunextgen.anunote.repository;

import com.anunextgen.anunote.entity.Note;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface NoteRepository extends JpaRepository<Note, UUID> {

    List<Note> findByUserIdAndIsDeletedFalseOrderByIsStarredDescUpdatedAtDesc(String userId);

    List<Note> findByUserIdAndIsStarredTrueAndIsDeletedFalseOrderByUpdatedAtDesc(String userId);

    List<Note> findByUserIdAndIsSharedTrueAndIsDeletedFalseOrderByUpdatedAtDesc(String userId);

    Optional<Note> findByIdAndUserIdAndIsDeletedFalse(UUID id, String userId);

    @Query(value = """
        SELECT * FROM notes 
        WHERE user_id = :userId 
        AND is_deleted = false
        AND (
            to_tsvector('english', COALESCE(title, '') || ' ' || COALESCE(content, '')) 
            @@ plainto_tsquery('english', :query)
            OR LOWER(title) LIKE LOWER(CONCAT('%', :query, '%'))
        )
        ORDER BY updated_at DESC
    """, nativeQuery = true)
    List<Note> searchNotes(@Param("userId") String userId, @Param("query") String query);

    @Query("""
        SELECT n FROM Note n 
        WHERE n.userId = :userId 
        AND n.isDeleted = false
        ORDER BY n.lastOpenedAt DESC
        LIMIT 5
    """)
    List<Note> findRecentNotes(@Param("userId") String userId);

    @Modifying
    @Query("UPDATE Note n SET n.lastOpenedAt = CURRENT_TIMESTAMP WHERE n.id = :id")
    void updateLastOpenedAt(@Param("id") UUID id);

    @Modifying
    @Query("UPDATE Note n SET n.isDeleted = true WHERE n.id = :id AND n.userId = :userId")
    void softDelete(@Param("id") UUID id, @Param("userId") String userId);

    @Modifying
    @Query("UPDATE Note n SET n.isStarred = :isStarred WHERE n.id = :id AND n.userId = :userId")
    void updateStarStatus(@Param("id") UUID id, @Param("userId") String userId, @Param("isStarred") Boolean isStarred);

    @Modifying
    @Query("DELETE FROM Note n WHERE n.isDeleted = true AND n.updatedAt < :cutoffDate")
    void hardDeleteOldNotes(@Param("cutoffDate") OffsetDateTime cutoffDate);

    @Query("SELECT SUM(n.contentSize) FROM Note n WHERE n.userId = :userId AND n.isDeleted = false")
    Long calculateStorageUsage(@Param("userId") String userId);
}