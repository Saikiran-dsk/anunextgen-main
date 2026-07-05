# Keycloak Setup for Admin Service

## Client Configuration

1. **Client ID**: `admin-console`
2. **Client Protocol**: `openid-connect`
3. **Access Type**: `confidential`
4. **Standard Flow Enabled**: `true`
5. **Direct Access Grants Enabled**: `true`
6. **Valid Redirect URIs**: `http://localhost:3001/*`
7. **Web Origins**: `*`
8. **Client Authentication**: `client-secret`

## Client Secret
The client secret is: `admin-console-secret`

## Required Roles
- `PLATFORM_OWNER` (must be assigned to admin users)

## User Setup
1. Create a user with email: `admin@anunextgen.com`
2. Set password: `Admin@123`
3. Assign role: `PLATFORM_OWNER`

## API Access
The admin service will use the client credentials flow to authenticate with Keycloak and validate JWT tokens from the admin-console frontend.

## Environment Variables
Set the following in your `.env` file:
```
KEYCLOAK_AUTH_SERVER_URL=http://localhost:8080/auth
KEYCLOAK_REALM=worksuite
KEYCLOAK_RESOURCE=admin-console
KEYCLOAK_CREDENTIALS_SECRET=admin-console-secret
```

## Testing
After setup, you can test the authentication by:
1. Starting the Keycloak server
2. Starting the admin service
3. Accessing the admin console at `http://localhost:3001`
4. Logging in with `admin@anunextgen.com` / `Admin@123`