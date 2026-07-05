# AnuNextGen Admin Service

The Admin Service is the Control Plane for the AnuNextGen SaaS platform. It provides a comprehensive admin console for managing tenants, billing, and platform analytics.

## Features

- **Authentication & Authorization**: Keycloak integration with PLATFORM_OWNER role-based access control
- **Tenant Management**: Complete lifecycle management (Create, Read, Update, Suspend, Activate, Delete)
- **Real-time Dashboard**: Platform analytics with actual data (no dummy data)
- **Audit Logging**: Complete audit trail of all admin actions
- **Billing Integration**: Razorpay integration for payment processing and subscription management
- **Plan Management**: Subscription plan creation and management

## Architecture

This is a Spring Boot microservice that follows the modular monolith pattern, designed to be microservices-ready. It integrates with:

- **Keycloak**: Authentication and authorization
- **PostgreSQL**: Data persistence
- **Razorpay**: Payment processing
- **Tenant Service**: Tenant data management
- **Billing Service**: Billing operations

## Getting Started

### Prerequisites

- Java 21
- PostgreSQL
- Keycloak (with configured realm and clients)
- Razorpay account (for payment processing)

### Configuration

1. Copy `.env.example` to `.env` and update with your configuration
2. Configure Keycloak client and user roles
3. Set up PostgreSQL database
4. Configure Razorpay API keys

### Running

```bash
# Build the application
./mvnw clean package

# Run the application
java -jar target/admin-service-1.0.0.jar
```

### Docker

```bash
# Build and run with Docker
docker-compose up --build
```

## API Endpoints

All endpoints are protected and require `PLATFORM_OWNER` role:

- `GET /api/admin/dashboard` - Platform analytics
- `GET /api/admin/audits` - Audit logs
- `GET /api/admin/tenants` - Tenant listing
- `GET /api/admin/billing-history` - Billing history
- `GET /api/admin/plans` - Plan management
- `POST /api/admin/log` - Create audit log

## Security

- JWT token validation using Keycloak
- Role-based access control with `@PreAuthorize`
- CSRF protection disabled (stateless API)
- CORS configured for development

## Database Schema

The service uses Flyway for database migrations. The schema includes:

- `audit_logs` - Audit trail of admin actions
- `plans` - Subscription plans
- `plan_features` - Plan features (join table)

## Keycloak Setup

See `KEYCLOAK_SETUP.md` for detailed Keycloak configuration instructions.

## Environment Variables

```
SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/anunextgen
SPRING_DATASOURCE_USERNAME=anunextgen
SPRING_DATASOURCE_PASSWORD=anunextgen
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
```

## Testing

The service includes comprehensive unit and integration tests. Run tests with:

```bash
./mvnw test
```

## Monitoring

The service includes Actuator endpoints for monitoring:
- `/actuator/health` - Health check
- `/actuator/metrics` - Metrics
- `/actuator/info` - Application info

## License

This project is licensed under the MIT License.