package com.anunextgen.tenant.config;

import com.anunextgen.tenant.entity.Plan;
import com.anunextgen.tenant.repository.PlanRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;

@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final PlanRepository planRepository;

    @Override
    public void run(String... args) throws Exception {
        if (planRepository.count() == 0) {
            Plan trial = Plan.builder()
                .name("TRIAL")
                .maxAdmins(1)
                .maxUsers(5)
                .maxDomains(1)
                .mailStorageGb(2)
                .priceMonthly(BigDecimal.ZERO)
                .isTrial(true)
                .trialDays(14)
                .features("{\"mail\": true, \"drive\": true, \"docs\": false}")
                .build();

            Plan starter = Plan.builder()
                .name("STARTER")
                .maxAdmins(1)
                .maxUsers(10)
                .maxDomains(1)
                .mailStorageGb(5)
                .priceMonthly(new BigDecimal("2.00"))
                .features("{\"mail\": true, \"drive\": true, \"docs\": true}")
                .build();

            Plan business = Plan.builder()
                .name("BUSINESS")
                .maxAdmins(3)
                .maxUsers(50)
                .maxDomains(3)
                .mailStorageGb(30)
                .priceMonthly(new BigDecimal("5.00"))
                .features("{\"mail\": true, \"drive\": true, \"docs\": true, \"sheets\": true, \"pm\": true}")
                .build();

            Plan enterprise = Plan.builder()
                .name("ENTERPRISE")
                .maxAdmins(-1)
                .maxUsers(-1)
                .maxDomains(-1)
                .mailStorageGb(100)
                .priceMonthly(new BigDecimal("10.00"))
                .features("{\"mail\": true, \"drive\": true, \"docs\": true, \"sheets\": true, \"pm\": true, \"vault\": true}")
                .build();

            planRepository.saveAll(List.of(trial, starter, business, enterprise));
        }
    }
}
