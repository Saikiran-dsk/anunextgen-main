package com.anunextgen.tenant.repository;

import com.anunextgen.tenant.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import java.util.UUID;

public interface UserRepository extends JpaRepository<User, UUID> {
    Optional<User> findByLoginEmail(String loginEmail);
    Optional<User> findByKeycloakId(String keycloakId);
    boolean existsByLoginEmail(String loginEmail);
}
