package com.anunextgen.editor.repository;

import com.anunextgen.editor.entity.RecentFile;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface RecentFileRepository extends JpaRepository<RecentFile, Long> {
    List<RecentFile> findByUserIdOrderByLastOpenedAtDesc(Long userId);
    Optional<RecentFile> findByUserIdAndFileId(Long userId, String fileId);
}
