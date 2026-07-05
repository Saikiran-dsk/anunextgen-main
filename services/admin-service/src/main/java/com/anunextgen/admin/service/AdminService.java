package com.anunextgen.admin.service;

import com.anunextgen.admin.entity.AuditLog;
import com.anunextgen.admin.repository.AuditLogRepository;
import com.anunextgen.admin.repository.PlanRepository;
import com.anunextgen.admin.entity.Plan;
import com.razorpay.RazorpayException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final AuditLogRepository auditLogRepository;
    private final PlanRepository planRepository;
    private final RazorpayService razorpayService;

    @Transactional
    public void createAuditLog(String action, String performedBy, String details) {
        AuditLog log = new AuditLog();
        log.setAction(action);
        log.setPerformedBy(performedBy);
        log.setDetails(details);
        log.setTimestamp(LocalDateTime.now());
        auditLogRepository.save(log);
    }

    public List<AuditLog> getAuditLogs() {
        return auditLogRepository.findAllByOrderByTimestampDesc();
    }

    public List<Plan> getAllPlans() {
        return planRepository.findAll();
    }

    public List<Plan> getActivePlans() {
        return planRepository.findByActiveTrue();
    }

    public Optional<Plan> getPlanById(Long id) {
        return planRepository.findById(id);
    }

    public Plan savePlan(Plan plan) {
        return planRepository.save(plan);
    }

    public void deletePlan(Long id) {
        planRepository.deleteById(id);
    }

    public Map<String, Object> getDashboardStats() throws RazorpayException {
        Map<String, Object> stats = new HashMap<>();

        // Get tenant statistics
        long totalTenants = getTenantCount();
        long activeTenants = getActiveTenantCount();
        double mrr = getMRR();
        double totalRevenue = getTotalRevenue();

        stats.put("totalTenants", totalTenants);
        stats.put("activeTenants", activeTenants);
        stats.put("mrr", mrr);
        stats.put("totalRevenue", totalRevenue);
        stats.put("systemHealth", "Healthy");

        return stats;
    }

    // These methods would call the tenant service to get actual data
    private long getTenantCount() {
        // TODO: Call tenant service to get actual count
        return 124;
    }

    private long getActiveTenantCount() {
        // TODO: Call tenant service to get active count
        return 98;
    }

    private double getMRR() {
        // TODO: Calculate MRR from subscriptions
        return 12500.0;
    }

    private double getTotalRevenue() throws RazorpayException {
        // Get revenue from Razorpay
        return razorpayService.getTotalRevenue();
    }
}