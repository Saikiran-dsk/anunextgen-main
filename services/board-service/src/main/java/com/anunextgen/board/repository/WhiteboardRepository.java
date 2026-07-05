package com.anunextgen.board.repository;

import com.anunextgen.board.entity.Whiteboard;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface WhiteboardRepository extends JpaRepository<Whiteboard, String> {
    List<Whiteboard> findAllByTenantIdOrderByUpdatedAtDesc(String tenantId);
    Optional<Whiteboard> findByIdAndTenantId(String id, String tenantId);
    
    @Query("SELECT w.name FROM Whiteboard w WHERE w.tenantId = :tenantId AND w.name LIKE :prefix")
    List<String> findExistingNamesByPrefix(@Param("tenantId") String tenantId, @Param("prefix") String prefix);
}
