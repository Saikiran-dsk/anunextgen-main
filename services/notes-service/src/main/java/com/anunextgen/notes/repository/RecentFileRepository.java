package com.anunextgen.notes.repository;

import com.anunextgen.notes.entity.RecentFile;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface RecentFileRepository extends JpaRepository<RecentFile, Long> {
    List<RecentFile> findAllByUserIdOrderByLastOpenedAtDesc(String userId);
    Optional<RecentFile> findByUserIdAndFileId(String userId, Long fileId);
}
