package com.anunextgen.apiclient.repository;

import com.anunextgen.apiclient.entity.ApiRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface ApiRequestRepository extends JpaRepository<ApiRequest, UUID> {
    List<ApiRequest> findByCollectionIdAndTenantIdAndUserIdOrderBySortOrderAsc(UUID collectionId, String tenantId, String userId);
    List<ApiRequest> findByCollectionIdIsNullAndTenantIdAndUserIdOrderBySortOrderAsc(String tenantId, String userId);
    List<ApiRequest> findByFolderIdAndTenantIdAndUserIdOrderBySortOrderAsc(UUID folderId, String tenantId, String userId);
}
