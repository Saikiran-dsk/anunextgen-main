package com.anunextgen.mail.repository;

import com.anunextgen.mail.entity.MailUser;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface MailUserRepository extends JpaRepository<MailUser, Long> {
    List<MailUser> findAllByTenantId(String tenantId);
    Optional<MailUser> findByEmail(String email);
}
