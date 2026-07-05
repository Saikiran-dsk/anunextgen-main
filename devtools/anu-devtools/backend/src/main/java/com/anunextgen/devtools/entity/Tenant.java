package com.anunextgen.devtools.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

/**
 * Tenant Entity
 * 
 * Represents a tenant in the multi-tenant ANU DevTools system.
 * Each tenant has its own isolated data and configuration.
 */
@Entity
@Table(name = "tenants", indexes = {
    @Index(name = "idx_tenant_domain", columnList = "domain"),
    @Index(name = "idx_tenant_status", columnList = "status")
})
public class Tenant {
    
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "id", updatable = false, nullable = false)
    private UUID id;
    
    @NotBlank
    @Size(max = 100)
    @Column(name = "name", nullable = false)
    private String name;
    
    @NotBlank
    @Size(max = 200)
    @Column(name = "domain", unique = true, nullable = false)
    private String domain;
    
    @NotBlank
    @Size(max = 50)
    @Column(name = "plan", nullable = false)
    private String plan; // free, pro, enterprise
    
    @ElementCollection
    @CollectionTable(name = "tenant_features", joinColumns = @JoinColumn(name = "tenant_id"))
    @Column(name = "feature")
    private List<String> features = new ArrayList<>();
    
    @Column(name = "status", nullable = false)
    @Enumerated(EnumType.STRING)
    private TenantStatus status = TenantStatus.ACTIVE;
    
    @Column(name = "user_count")
    private int userCount = 0;
    
    @Column(name = "storage_quota")
    private long storageQuota = 10000000000L; // 10GB in bytes
    
    @Column(name = "storage_used")
    private long storageUsed = 0;
    
    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;
    
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    @Column(name = "expires_at")
    private LocalDateTime expiresAt;
    
    @Column(name = "billing_email")
    @Email
    private String billingEmail;
    
    @Column(name = "contact_name")
    @Size(max = 100)
    private String contactName;
    
    @Column(name = "company_name")
    @Size(max = 200)
    private String companyName;
    
    @Column(name = "address")
    @Size(max = 500)
    private String address;
    
    @Column(name = "country")
    @Size(max = 100)
    private String country;
    
    @Column(name = "phone")
    @Size(max = 20)
    private String phone;
    
    @Column(name = "metadata")
    @Lob
    private String metadata; // JSON string for additional tenant configuration
    
    // Constructors
    public Tenant() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }
    
    public Tenant(String name, String domain, String plan) {
        this();
        this.name = name;
        this.domain = domain;
        this.plan = plan;
    }
    
    // Lifecycle callbacks
    @PreUpdate
    public void preUpdate() {
        this.updatedAt = LocalDateTime.now();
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
    
    public void addFeature(String feature) {
        if (!this.features.contains(feature)) {
            this.features.add(feature);
        }
    }
    
    public void removeFeature(String feature) {
        this.features.remove(feature);
    }
    
    public TenantStatus getStatus() {
        return status;
    }
    
    public void setStatus(TenantStatus status) {
        this.status = status;
    }
    
    public int getUserCount() {
        return userCount;
    }
    
    public void setUserCount(int userCount) {
        this.userCount = userCount;
    }
    
    public void incrementUserCount() {
        this.userCount++;
    }
    
    public void decrementUserCount() {
        if (this.userCount > 0) {
            this.userCount--;
        }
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
    
    public void addStorageUsed(long bytes) {
        this.storageUsed += bytes;
    }
    
    public void removeStorageUsed(long bytes) {
        this.storageUsed = Math.max(0, this.storageUsed - bytes);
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
        return TenantStatus.ACTIVE.equals(this.status);
    }
    
    public boolean isSuspended() {
        return TenantStatus.SUSPENDED.equals(this.status);
    }
    
    public boolean isExpired() {
        return this.expiresAt != null && this.expiresAt.isBefore(LocalDateTime.now());
    }
    
    public boolean hasFeature(String feature) {
        return this.features != null && this.features.contains(feature);
    }
    
    @Override
    public String toString() {
        return "Tenant{" +
                "id=" + id +
                ", name='" + name + '\'' +
                ", domain='" + domain + '\'' +
                ", plan='" + plan + '\'' +
                ", status=" + status +
                ", userCount=" + userCount +
                ", storageUsed=" + storageUsed +
                ", storageQuota=" + storageQuota +
                '}';
    }
}

/**
 * Tenant Status Enum
 */
enum TenantStatus {
    ACTIVE,
    SUSPENDED,
    EXPIRED,
    PENDING,
    CANCELLED
}