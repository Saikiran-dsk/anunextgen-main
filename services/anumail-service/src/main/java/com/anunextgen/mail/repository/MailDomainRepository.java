package com.anunextgen.mail.repository;

import com.anunextgen.mail.entity.MailDomain;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface MailDomainRepository extends JpaRepository<MailDomain, Long> {
    List<MailDomain> findAllByTenantId(String tenantId);
}
