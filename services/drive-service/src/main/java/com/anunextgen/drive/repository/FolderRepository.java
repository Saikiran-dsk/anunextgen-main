package com.anunextgen.drive.repository;

import com.anunextgen.drive.entity.Folder;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface FolderRepository extends JpaRepository<Folder, Long> {
    List<Folder> findAllByUserIdAndParentId(String userId, Long parentId);
    boolean existsByUserIdAndParentIdAndName(String userId, Long parentId, String name);
}
