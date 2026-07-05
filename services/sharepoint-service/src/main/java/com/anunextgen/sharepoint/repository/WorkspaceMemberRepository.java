package com.anunextgen.sharepoint.repository;

import com.anunextgen.sharepoint.entity.WorkspaceMember;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface WorkspaceMemberRepository extends JpaRepository<WorkspaceMember, Long> {
    List<WorkspaceMember> findAllByUserId(String userId);
    List<WorkspaceMember> findAllByWorkspaceId(Long workspaceId);
}
