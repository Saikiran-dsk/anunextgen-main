package com.anunextgen.billing.service;

import com.anunextgen.billing.entity.Subscription;
import com.anunextgen.billing.repository.SubscriptionRepository;
import com.razorpay.RazorpayException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class BillingService {
    private final SubscriptionRepository subscriptionRepository;
    private final RazorpayService razorpayService;

    @Transactional
    public Subscription startTrial(String tenantId) {
        LocalDateTime now = LocalDateTime.now();
        Subscription subscription = Subscription.builder()
                .tenantId(tenantId)
                .plan("FREE")
                .status("TRIALING")
                .trialStart(now)
                .trialEnd(now.plusDays(14))
                .currentPeriodEnd(now.plusDays(14))
                .build();
        
        return subscriptionRepository.save(subscription);
    }

    public Subscription getSubscription(String tenantId) {
        return subscriptionRepository.findByTenantId(tenantId)
                .orElseThrow(() -> new RuntimeException("Subscription not found"));
    }

    public boolean isSubscriptionActive(String tenantId) {
        Subscription sub = getSubscription(tenantId);
        return sub.getStatus().equals("ACTIVE") || 
               (sub.getStatus().equals("TRIALING") && sub.getTrialEnd().isAfter(LocalDateTime.now()));
    }

    public String createPaymentOrder(String tenantId, String plan) throws RazorpayException {
        double amount = plan.equals("Premium") ? 49.0 : plan.equals("Enterprise") ? 249.0 : 0.0;
        return razorpayService.createOrder(amount, "INR", "receipt_" + tenantId);
    }

    @Transactional
    public void upgradePlan(String tenantId, String plan) {
        Subscription sub = getSubscription(tenantId);
        sub.setPlan(plan);
        sub.setStatus("ACTIVE");
        sub.setCurrentPeriodEnd(LocalDateTime.now().plusMonths(1));
        subscriptionRepository.save(sub);
    }

    @org.springframework.scheduling.annotation.Scheduled(cron = "0 0 0 * * ?") // Every midnight
    @Transactional
    public void deactivateExpiredTrials() {
        subscriptionRepository.findAll().stream()
                .filter(sub -> "TRIALING".equals(sub.getStatus()) && sub.getTrialEnd().isBefore(LocalDateTime.now()))
                .forEach(sub -> {
                    sub.setStatus("CANCELED");
                    subscriptionRepository.save(sub);
                });
    }
}
