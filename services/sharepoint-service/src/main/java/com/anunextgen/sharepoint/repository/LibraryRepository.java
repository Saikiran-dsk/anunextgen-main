package com.anunextgen.sharepoint.repository;

import com.anunextgen.sharepoint.entity.Library;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface LibraryRepository extends JpaRepository<Library, Long> {
    List<Library> findAllByWorkspaceId(Long workspaceId);
}
