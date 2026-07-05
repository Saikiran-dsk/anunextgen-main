package com.anuverse.platform.service;

import com.anuverse.platform.dto.TenantDTO;
import com.anuverse.platform.entity.Tenant;
import com.anuverse.platform.entity.User;
import com.anuverse.platform.mapper.TenantMapper;
import com.anuverse.platform.repository.TenantRepository;
import com.anuverse.platform.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TenantService {
    private final TenantRepository tenantRepository;
    private final UserRepository userRepository;
    private final TenantMapper tenantMapper;

    public List<TenantDTO> getAllTenants() {
        return tenantRepository.findAll().stream()
                .map(this::enrichWithActiveUsers)
                .collect(Collectors.toList());
    }

    public TenantDTO getTenantById(UUID id) {
        Tenant tenant = tenantRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Tenant not found"));
        return enrichWithActiveUsers(tenant);
    }

    @Transactional
    public TenantDTO createTenant(TenantDTO dto) {
        Tenant tenant = tenantMapper.toEntity(dto);
        tenant = tenantRepository.save(tenant);
        return tenantMapper.toDTO(tenant);
    }

    @Transactional
    public TenantDTO updateTenant(UUID id, TenantDTO dto) {
        Tenant tenant = tenantRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Tenant not found"));
        tenant.setCompanyName(dto.getCompanyName());
        tenant.setDomain(dto.getDomain());
        tenant.setPlanId(dto.getPlanId());
        tenant.setLicenseLimit(dto.getLicenseLimit());
        tenant.setStatus(Tenant.TenantStatus.valueOf(dto.getStatus()));
        tenant.setTrialEndDate(dto.getTrialEndDate());
        tenant = tenantRepository.save(tenant);
        return enrichWithActiveUsers(tenant);
    }

    @Transactional
    public void deleteTenant(UUID id) {
        Tenant tenant = tenantRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Tenant not found"));
        tenant.setStatus(Tenant.TenantStatus.DELETED);
        tenantRepository.save(tenant);
    }

    @Transactional
    public void suspendTenant(UUID id) {
        Tenant tenant = tenantRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Tenant not found"));
        tenant.setStatus(Tenant.TenantStatus.SUSPENDED);
        tenantRepository.save(tenant);
    }

    @Transactional
    public void activateTenant(UUID id) {
        Tenant tenant = tenantRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Tenant not found"));
        tenant.setStatus(Tenant.TenantStatus.ACTIVE);
        tenantRepository.save(tenant);
    }

    private TenantDTO enrichWithActiveUsers(Tenant tenant) {
        TenantDTO dto = tenantMapper.toDTO(tenant);
        long activeUsers = userRepository.countByTenantIdAndStatus(tenant.getId(), User.UserStatus.ACTIVE);
        dto.setActiveUsers(activeUsers);
        return dto;
    }

    public long getTotalTenants() {
        return tenantRepository.count();
    }

    public long getActiveTenants() {
        return tenantRepository.countByStatus(Tenant.TenantStatus.ACTIVE);
    }

    public long getSuspendedTenants() {
        return tenantRepository.countByStatus(Tenant.TenantStatus.SUSPENDED);
    }

    public long getTrialTenants() {
        return tenantRepository.countByStatus(Tenant.TenantStatus.TRIAL);
    }
}