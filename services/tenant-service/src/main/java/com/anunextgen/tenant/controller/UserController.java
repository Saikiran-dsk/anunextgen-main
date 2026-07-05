package com.anunextgen.tenant.controller;

import com.anunextgen.tenant.entity.User;
import com.anunextgen.tenant.service.UserManagementService;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/tenant/{orgId}/user-management")
@RequiredArgsConstructor
public class UserController {

    private final UserManagementService userManagementService;

    @PostMapping("/users")
    public ResponseEntity<User> createUser(@PathVariable UUID orgId, @RequestBody CreateUserRequest request, Authentication auth) {
        User user = userManagementService.createUser(orgId, request.getFirstName(), request.getLastName(), request.getLoginEmail(), request.getRole(), auth);
        return ResponseEntity.ok(user);
    }

    @PostMapping("/{userId}/suspend")
    public ResponseEntity<Void> suspendUser(@PathVariable UUID orgId, @PathVariable UUID userId, Authentication auth) {
        userManagementService.suspendUser(userId);
        return ResponseEntity.ok().build();
    }

    @Data
    public static class CreateUserRequest {
        private String firstName;
        private String lastName;
        private String loginEmail;
        private String role;
    }
}
