package com.anunextgen.drive.repository;

import com.anunextgen.drive.entity.DriveFile;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface FileRepository extends JpaRepository<DriveFile, Long> {
    List<DriveFile> findAllByUserIdAndFolderId(String userId, Long folderId);
    List<DriveFile> findAllByUserId(String userId);
    boolean existsByUserIdAndFolderIdAndName(String userId, Long folderId, String name);
}
