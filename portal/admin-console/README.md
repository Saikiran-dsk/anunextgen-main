# AnuNextGen Admin Console

The Admin Console is the Control Plane frontend for the AnuNextGen SaaS platform. It provides a comprehensive interface for managing tenants, billing, and platform analytics.

## Features

- **Authentication & Authorization**: Keycloak integration with PLATFORM_OWNER role-based access control
- **Tenant Management**: Complete lifecycle management with search, filter, and pagination
- **Real-time Dashboard**: Platform analytics with actual data (no dummy data)
- **Audit Logging**: Complete audit trail of all admin actions
- **Billing Integration**: Razorpay integration for payment processing and subscription management
- **Plan Management**: Subscription plan creation and management
- **Enhanced UX**: Loading states, error handling, and responsive design

## Architecture

This is a React microfrontend that integrates with:

- **API Gateway**: Service routing and authentication
- **Admin Service**: Backend API for admin operations
- **Tenant Service**: Tenant data management
- **Billing Service**: Billing operations
- **Keycloak**: Authentication and authorization

## Getting Started

### Prerequisites

- Node.js 18+
- Keycloak (with configured realm and clients)
- Admin Service running on port 8104
- API Gateway running on port 8080

### Configuration

1. Copy `.env.example` to `.env` and update with your configuration
2. Configure Keycloak client and user roles
3. Ensure all backend services are running
4. Set up Razorpay API keys

### Running

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

### Docker

```bash
# Build and run with Docker
docker-compose up --build
```

## Key Features

### Authentication
- Keycloak JWT token validation
- Role-based access control (PLATFORM_OWNER only)
- Automatic token refresh
- Protected routes

### Dashboard
- Real-time platform analytics
- Tenant growth charts
- Revenue stream visualization
- Global audit logs
- Loading states and error handling

### Tenant Management
- Search and filter capabilities
- Pagination support
- Status management (Active/Suspended/Trial/Deleted)
- Soft delete functionality
- Bulk operations support

### Billing
- Real-time transaction history
- Revenue analytics
- Payment status tracking
- Export functionality
- Search and filter

### Plan Management
- Subscription plan CRUD operations
- Feature management
- Pricing configuration
- Active/inactive status
- User limits

## API Integration

The console communicates with the backend through the API Gateway:

- `GET /api/admin/dashboard` - Platform analytics
- `GET /api/admin/audits` - Audit logs
- `GET /api/admin/tenants` - Tenant listing
- `PATCH /api/admin/tenants/{id}/status` - Update tenant status
- `DELETE /api/admin/tenants/{id}` - Delete tenant
- `GET /api/admin/billing-history` - Billing history
- `GET /api/admin/plans` - Plan management

## Security

- JWT token validation
- Role-based access control
- Protected API endpoints
- Secure authentication flow
- CSRF protection

## Environment Variables

```
VITE_API_URL=http://localhost:8080
VITE_KEYCLOAK_URL=http://localhost:8080/auth
```

## Testing

The console includes comprehensive unit and integration tests. Run tests with:

```bash
npm run test
npm run test:ui
```

## Development

### Project Structure

```
src/
├── components/     # Reusable UI components
├── pages/         # Page components
├── hooks/         # Custom React hooks
├── services/      # API integration
├── types/         # TypeScript definitions
└── utils/         # Utility functions
```

### Styling

The console uses Tailwind CSS for styling with a dark theme:

- Responsive design
- Custom components
- Dark/light theme support
- Accessibility features

## Deployment

### Build Process

```bash
npm run build
```

### Docker Deployment

```bash
docker-compose up --build
```

## Monitoring

The console includes error tracking and performance monitoring:

- Error boundaries
- Network error handling
- Loading states
- Performance optimization

## License

This project is licensed under the MIT License.