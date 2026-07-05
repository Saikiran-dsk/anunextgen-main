package com.anunextgen.apiclient.config;

import org.springframework.stereotype.Component;

@Component("tenantContext")
public class TenantContext {
    private static final ThreadLocal<String> currentTenant = new ThreadLocal<>();
    private static final ThreadLocal<String> currentUser = new ThreadLocal<>();

    public static void setCurrentTenant(String tenant) {
        currentTenant.set(tenant);
    }

    public static String getCurrentTenant() {
        return currentTenant.get() != null ? currentTenant.get() : "test0000";
    }

    public static void setCurrentUser(String user) {
        currentUser.set(user);
    }

    public static String getCurrentUser() {
        return currentUser.get() != null ? currentUser.get() : "test0000";
    }

    public static void clear() {
        currentTenant.remove();
        currentUser.remove();
    }
}
