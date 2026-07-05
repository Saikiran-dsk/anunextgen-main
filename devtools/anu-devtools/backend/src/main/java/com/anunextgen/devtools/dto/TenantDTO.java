package com.anunextgen.devtools.dto;

import com.anunextgen.devtools.entity.Tenant;
import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

/**
 * Tenant Data Transfer Object
 * 
 * Represents tenant data for API responses and requests.
 */
@JsonIgnoreProperties(ignoreUnknown = true)
public class TenantDTO {
    
    private UUID id;
    
    @NotBlank
    @Size(max = 100)
    private String name;
    
    @NotBlank
    @Size(max = 200)
    private String domain;
    
    @NotBlank
    @Size(max = 50)
    private String plan;
    
    private List<String> features;
    
    private String status;
    
    private int userCount;
    
    private long storageQuota;
    
    private long storageUsed;
    
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createdAt;
    
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime updatedAt;
    
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime expiresAt;
    
    @Size(max = 100)
    private String billingEmail;
    
    @Size(max = 100)
    private String contactName;
    
    @Size(max = 200)
    private String companyName;
    
    @Size(max = 500)
    private String address;
    
    @Size(max = 100)
    private String country;
    
    @Size(max = 20)
    private String phone;
    
    private String metadata;
    
    // Constructors
    public TenantDTO() {}
    
    public TenantDTO(Tenant tenant) {
        this.id = tenant.getId();
        this.name = tenant.getName();
        this.domain = tenant.getDomain();
        this.plan = tenant.getPlan();
        this.features = tenant.getFeatures();
        this.status = tenant.getStatus().toString();
        this.userCount = tenant.getUserCount();
        this.storageQuota = tenant.getStorageQuota();
        this.storageUsed = tenant.getStorageUsed();
        this.createdAt = tenant.getCreatedAt();
        this.updatedAt = tenant.getUpdatedAt();
        this.expiresAt = tenant.getExpiresAt();
        this.billingEmail = tenant.getBillingEmail();
        this.contactName = tenant.getContactName();
        this.companyName = tenant.getCompanyName();
        this.address = tenant.getAddress();
        this.country = tenant.getCountry();
        this.phone = tenant.getPhone();
        this.metadata = tenant.getMetadata();
    }
    
    // Getters and Setters
    public UUID getId() {
        return id;
    }
    
    public void setId(UUID id) {
        this.id = id;
    }
    
    public String getName() {
        return name;
    }
    
    public void setName(String name) {
        this.name = name;
    }
    
    public String getDomain() {
        return domain;
    }
    
    public void setDomain(String domain) {
        this.domain = domain;
    }
    
    public String getPlan() {
        return plan;
    }
    
    public void setPlan(String plan) {
        this.plan = plan;
    }
    
    public List<String> getFeatures() {
        return features;
    }
    
    public void setFeatures(List<String> features) {
        this.features = features;
    }
    
    public String getStatus() {
        return status;
    }
    
    public void setStatus(String status) {
        this.status = status;
    }
    
    public int getUserCount() {
        return userCount;
    }
    
    public void setUserCount(int userCount) {
        this.userCount = userCount;
    }
    
    public long getStorageQuota() {
        return storageQuota;
    }
    
    public void setStorageQuota(long storageQuota) {
        this.storageQuota = storageQuota;
    }
    
    public long getStorageUsed() {
        return storageUsed;
    }
    
    public void setStorageUsed(long storageUsed) {
        this.storageUsed = storageUsed;
    }
    
    public double getStorageUsagePercentage() {
        if (storageQuota == 0) return 0.0;
        return (double) storageUsed / storageQuota * 100.0;
    }
    
    public boolean isStorageQuotaExceeded() {
        return storageUsed > storageQuota;
    }
    
    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
    
    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
    
    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }
    
    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
    
    public LocalDateTime getExpiresAt() {
        return expiresAt;
    }
    
    public void setExpiresAt(LocalDateTime expiresAt) {
        this.expiresAt = expiresAt;
    }
    
    public String getBillingEmail() {
        return billingEmail;
    }
    
    public void setBillingEmail(String billingEmail) {
        this.billingEmail = billingEmail;
    }
    
    public String getContactName() {
        return contactName;
    }
    
    public void setContactName(String contactName) {
        this.contactName = contactName;
    }
    
    public String getCompanyName() {
        return companyName;
    }
    
    public void setCompanyName(String companyName) {
        this.companyName = companyName;
    }
    
    public String getAddress() {
        return address;
    }
    
    public void setAddress(String address) {
        this.address = address;
    }
    
    public String getCountry() {
        return country;
    }
    
    public void setCountry(String country) {
        this.country = country;
    }
    
    public String getPhone() {
        return phone;
    }
    
    public void setPhone(String phone) {
        this.phone = phone;
    }
    
    public String getMetadata() {
        return metadata;
    }
    
    public void setMetadata(String metadata) {
        this.metadata = metadata;
    }
    
    // Utility methods
    public boolean isActive() {
        return "ACTIVE".equals(status);
    }
    
    public boolean isSuspended() {
        return "SUSPENDED".equals(status);
    }
    
    public boolean isExpired() {
        return expiresAt != null && expiresAt.isBefore(LocalDateTime.now());
    }
    
    public boolean hasFeature(String feature) {
        return features != null && features.contains(feature);
    }
    
    @Override
    public String toString() {
        return "TenantDTO{" +
                "id=" + id +
                ", name='" + name + '\'' +
                ", domain='" + domain + '\'' +
                ", plan='" + plan + '\'' +
                ", status='" + status + '\'' +
                ", userCount=" + userCount +
                ", storageUsed=" + storageUsed +
                ", storageQuota=" + storageQuota +
                '}';
    }
}