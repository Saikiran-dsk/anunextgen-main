# ANU DevTools Backend

Enterprise-grade backend service for the ANU DevTools platform, built with Spring Boot 21 and PostgreSQL.

## Features

- **Multi-tenant Architecture**: Full tenant isolation with data separation
- **RESTful API**: Comprehensive API endpoints for all DevTools functionality
- **Security**: OAuth2/JWT authentication with role-based access control
- **Caching**: Redis-based caching for improved performance
- **Monitoring**: Spring Boot Actuator for health checks and metrics
- **Data Validation**: Comprehensive input validation and sanitization
- **Logging**: Structured logging with configurable levels
- **File Upload**: Secure file upload with size limits and virus scanning
- **Database**: PostgreSQL with connection pooling and migrations

## Technology Stack

- **Java 17+**: Modern Java with LTS support
- **Spring Boot 21**: Enterprise application framework
- **Spring Security**: Authentication and authorization
- **Spring Data JPA**: Database abstraction layer
- **PostgreSQL**: Primary database
- **Redis**: Caching and session storage
- **HikariCP**: Database connection pooling
- **Flyway**: Database migrations
- **Lombok**: Code generation for boilerplate reduction

## Project Structure

```
src/main/java/com/anunextgen/devtools/
├── ANUDevToolsApplication.java          # Main application class
├── config/                              # Configuration classes
│   ├── SecurityConfig.java              # Security configuration
│   ├── DatabaseConfig.java              # Database configuration
│   ├── CacheConfig.java                 # Caching configuration
│   └── CorsConfig.java                  # CORS configuration
├── controller/                          # REST controllers
│   ├── UserController.java              # User management endpoints
│   ├── TenantController.java            # Tenant management endpoints
│   ├── FavoriteController.java          # Favorite management endpoints
│   ├── SnippetController.java           # Code snippet management endpoints
│   ├── UserPreferencesController.java   # User preferences endpoints
│   └── ToolExecutionLogController.java  # Tool execution logging endpoints
├── service/                             # Business logic layer
│   ├── UserService.java                 # User service interface
│   ├── TenantService.java               # Tenant service interface
│   ├── FavoriteService.java             # Favorite service interface
│   ├── SnippetService.java              # Snippet service interface
│   ├── UserPreferencesService.java      # Preferences service interface
│   └── ToolExecutionLogService.java     # Logging service interface
├── service/impl/                        # Service implementations
├── repository/                          # Data access layer
│   ├── UserRepository.java              # User repository
│   ├── TenantRepository.java            # Tenant repository
│   ├── FavoriteRepository.java          # Favorite repository
│   ├── SnippetRepository.java           # Snippet repository
│   ├── UserPreferencesRepository.java   # Preferences repository
│   └── ToolExecutionLogRepository.java  # Logging repository
├── entity/                              # JPA entities
│   ├── User.java                        # User entity
│   ├── Tenant.java                      # Tenant entity
│   ├── Favorite.java                    # Favorite entity
│   ├── Snippet.java                     # Snippet entity
│   ├── UserPreferences.java             # Preferences entity
│   └── ToolExecutionLog.java            # Logging entity
├── dto/                                 # Data Transfer Objects
│   ├── UserDTO.java                     # User DTO
│   ├── TenantDTO.java                   # Tenant DTO
│   ├── FavoriteDTO.java                 # Favorite DTO
│   ├── SnippetDTO.java                  # Snippet DTO
│   ├── UserPreferencesDTO.java          # Preferences DTO
│   └── ToolExecutionLogDTO.java         # Logging DTO
├── dto/request/                         # Request DTOs
├── dto/response/                        # Response DTOs
└── exception/                           # Custom exceptions
    ├── UserNotFoundException.java
    ├── TenantNotFoundException.java
    ├── FavoriteNotFoundException.java
    ├── SnippetNotFoundException.java
    └── ValidationException.java
```

## Configuration

### Environment Variables

Create a `.env` file or set these environment variables:

```bash
# Database
DB_USERNAME=anu_devtools_user
DB_PASSWORD=anu_devtools_pass

# Redis
REDIS_PASSWORD=your_redis_password

# Security
OAUTH2_ISSUER_URI=http://localhost:8080/auth/realms/anu-devtools
JWT_SECRET=your_jwt_secret_key

# CORS
CORS_ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001

# Server
SERVER_PORT=8080

# Mail (optional)
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=your_email@gmail.com
MAIL_PASSWORD=your_app_password
```

### Application Properties

The main configuration is in `src/main/resources/application.yml`. Key sections:

- **Database**: PostgreSQL connection and HikariCP settings
- **Security**: OAuth2 and JWT configuration
- **Caching**: Redis configuration
- **Logging**: Log levels and output configuration
- **Monitoring**: Actuator endpoints
- **File Upload**: Size limits and security settings

## Database Schema

The application uses PostgreSQL with the following main tables:

- `users`: User accounts with tenant isolation
- `tenants`: Tenant information and subscription details
- `favorites`: User favorite tools and configurations
- `snippets`: Code snippets and templates
- `user_preferences`: User interface and tool preferences
- `tool_execution_logs`: Audit logs for tool usage

Database migrations are handled by Flyway in `src/main/resources/db/migration/`.

## API Documentation

The API is documented using OpenAPI 3.0/Swagger. After starting the application:

1. Visit `http://localhost:8080/api/swagger-ui.html` for interactive documentation
2. API specification available at `http://localhost:8080/api/v3/api-docs`

## Running the Application

### Prerequisites

- Java 17 or higher
- PostgreSQL 12 or higher
- Redis (optional, for caching)

### Local Development

1. **Start PostgreSQL**:
   ```bash
   # Using Docker
   docker run --name anu-devtools-db -e POSTGRES_DB=anu_devtools -e POSTGRES_USER=anu_devtools_user -e POSTGRES_PASSWORD=anu_devtools_pass -p 5432:5432 -d postgres:15
   ```

2. **Start Redis** (optional):
   ```bash
   # Using Docker
   docker run --name anu-devtools-redis -p 6379:6379 -d redis:7
   ```

3. **Build and Run**:
   ```bash
   cd anu-devtools/backend
   ./mvnw clean install
   ./mvnw spring-boot:run
   ```

4. **Access the Application**:
   - API: `http://localhost:8080/api`
   - Swagger UI: `http://localhost:8080/api/swagger-ui.html`
   - Health Check: `http://localhost:8080/api/actuator/health`

### Docker

Build and run with Docker:

```bash
cd anu-devtools/backend
docker build -t anu-devtools-backend .
docker run -p 8080:8080 anu-devtools-backend
```

## Security

### Authentication

The application uses OAuth2 with JWT tokens. Integration points:

- **Keycloak**: Default OAuth2 provider
- **JWT**: Stateless authentication
- **Role-based Access Control**: Multi-level permissions

### Authorization

- **Tenant Isolation**: All data queries include tenant filters
- **Role-based Access**: Different permission levels per user role
- **Input Validation**: Comprehensive validation and sanitization

### Security Headers

The application includes security headers:
- Content Security Policy
- X-Frame-Options
- X-Content-Type-Options
- Strict-Transport-Security

## Monitoring and Observability

### Health Checks

Spring Boot Actuator provides health endpoints:
- `/actuator/health`: Application health
- `/actuator/info`: Application information
- `/actuator/metrics`: Application metrics

### Logging

Structured logging with multiple levels:
- **INFO**: General application flow
- **DEBUG**: Detailed debugging information
- **ERROR**: Error conditions and exceptions

### Metrics

Built-in metrics for:
- Request/response times
- Database connection pool status
- Cache hit/miss ratios
- Memory usage

## Development Guidelines

### Code Style

- Use Lombok for reducing boilerplate code
- Follow Spring Boot best practices
- Use proper exception handling
- Implement comprehensive logging

### Testing

- Unit tests with JUnit 5
- Integration tests with TestContainers
- Mock dependencies where appropriate
- Test security configurations

### Performance

- Use connection pooling (HikariCP)
- Implement caching strategies
- Optimize database queries
- Use pagination for large datasets

## Deployment

### Production Considerations

1. **Database**: Use managed PostgreSQL service
2. **Redis**: Use managed Redis service
3. **Security**: Configure proper OAuth2 provider
4. **Monitoring**: Set up monitoring and alerting
5. **SSL/TLS**: Enable HTTPS
6. **Backups**: Configure database backups

### Environment-Specific Config

Use Spring profiles for different environments:

```bash
# Development
./mvnw spring-boot:run -Dspring.profiles.active=dev

# Production
./mvnw spring-boot:run -Dspring.profiles.active=prod
```

## Troubleshooting

### Common Issues

1. **Database Connection**: Check PostgreSQL is running and credentials are correct
2. **Redis Connection**: Verify Redis is accessible if caching is enabled
3. **Port Conflicts**: Ensure port 8080 is available
4. **Memory Issues**: Adjust JVM heap size if needed

### Logs

Check application logs:
```bash
tail -f logs/anu-devtools.log
```

### Health Checks

Monitor application health:
```bash
curl http://localhost:8080/api/actuator/health
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make changes following the coding standards
4. Add tests for new functionality
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.