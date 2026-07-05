package com.anuverse.platform.mapper;

import com.anuverse.platform.dto.TenantDTO;
import com.anuverse.platform.entity.Tenant;
import org.springframework.stereotype.Component;

@Component
public class TenantMapper {
    public TenantDTO toDTO(Tenant tenant) {
        TenantDTO dto = new TenantDTO();
        dto.setId(tenant.getId());
        dto.setCompanyName(tenant.getCompanyName());
        dto.setWorkspaceSlug(tenant.getWorkspaceSlug());
        dto.setDomain(tenant.getDomain());
        dto.setPlanId(tenant.getPlanId());
        dto.setLicenseLimit(tenant.getLicenseLimit());
        dto.setStatus(tenant.getStatus().name());
        dto.setTrialEndDate(tenant.getTrialEndDate());
        dto.setCreatedAt(tenant.getCreatedAt());
        return dto;
    }

    public Tenant toEntity(TenantDTO dto) {
        Tenant tenant = new Tenant();
        tenant.setId(dto.getId());
        tenant.setCompanyName(dto.getCompanyName());
        tenant.setWorkspaceSlug(dto.getWorkspaceSlug());
        tenant.setDomain(dto.getDomain());
        tenant.setPlanId(dto.getPlanId());
        tenant.setLicenseLimit(dto.getLicenseLimit());
        tenant.setStatus(Tenant.TenantStatus.valueOf(dto.getStatus()));
        tenant.setTrialEndDate(dto.getTrialEndDate());
        tenant.setCreatedAt(dto.getCreatedAt());
        return tenant;
    }
}