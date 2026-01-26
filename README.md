# Multi-Tenant Payroll System

A comprehensive cloud-based SaaS payroll solution for India, UAE (Dubai), and Singapore with multi-tenant architecture, multi-language support, and country-specific compliance.

## Overview

This is a production-ready architecture design for an enterprise-grade payroll management system that supports:

- **Multi-Tenant SaaS**: Complete data isolation using Row-Level Security (RLS)
- **Multi-Country**: India, UAE (Dubai), and Singapore with localized payroll rules
- **Multi-Currency**: INR, AED, SGD with proper formatting and calculations
- **Multi-Language**: English and Arabic with RTL support
- **Microservices Architecture**: 13 specialized services for scalability and maintainability
- **Cloud-Native**: Containerized deployment with auto-scaling capabilities

## Technology Stack

### Frontend
- React 18+ with TypeScript
- Redux Toolkit for state management
- Material-UI for components
- i18next for internationalization
- React Hook Form for form handling

### Backend
- Node.js 20+ LTS
- Express.js microservices
- TypeScript
- Supabase (PostgreSQL) for database
- Redis for caching and queues
- Bull for background jobs

### Infrastructure
- Docker & Docker Compose
- Supabase Cloud or AWS
- Redis for caching
- GitHub Actions for CI/CD

## Documentation

This repository contains complete architecture documentation:

### 1. [ARCHITECTURE.md](./ARCHITECTURE.md)
Comprehensive system architecture including:
- High-level architecture diagrams
- Multi-tenant architecture strategy
- Country-specific payroll engines
- Data flow diagrams
- Database schema design
- Security architecture
- Technology stack details
- Deployment options
- Development roadmap

### 2. [COMPONENT_BREAKDOWN.md](./COMPONENT_BREAKDOWN.md)
Detailed component breakdown including:
- Frontend components (9 major modules)
- Backend microservices (13 services)
- Complete database schema with RLS
- API endpoint specifications
- Integration points
- Implementation patterns

### 3. [IMPLEMENTATION_GUIDE.md](./IMPLEMENTATION_GUIDE.md)
Step-by-step implementation guide covering:
- Prerequisites and setup
- Project structure
- Microservices implementation
- Frontend implementation
- Testing strategy
- Deployment instructions
- CI/CD setup
- Monitoring and maintenance

### 4. [architecture-viewer.html](./architecture-viewer.html)
Interactive visual documentation with:
- Rendered Mermaid diagrams
- Architecture visualizations
- Component relationships
- Technology stack overview
- Open in browser for best experience

## Quick Start

### View Documentation

1. **Read Architecture Overview**
   ```bash
   # View main architecture document
   cat ARCHITECTURE.md
   ```

2. **Open Visual Architecture**
   ```bash
   # Open in browser to see interactive diagrams
   open architecture-viewer.html
   ```

3. **Review Component Details**
   ```bash
   # Detailed component breakdown
   cat COMPONENT_BREAKDOWN.md
   ```

4. **Follow Implementation Guide**
   ```bash
   # Step-by-step implementation
   cat IMPLEMENTATION_GUIDE.md
   ```

## System Architecture

### High-Level Overview

```
┌─────────────────────────────────────────────────────────────┐
│                      Client Layer                           │
│              (React Web App + Mobile Future)                │
└────────────────────┬────────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────────┐
│              API Gateway & Load Balancer                    │
│            (Rate Limiting, Auth, Routing)                   │
└────────────────────┬────────────────────────────────────────┘
                     │
        ┌────────────┴────────────┐
        │                         │
┌───────▼──────┐         ┌───────▼────────┐
│ Core Services│         │Payroll Engines │
├──────────────┤         ├────────────────┤
│ Tenant Mgmt  │         │ India Engine   │
│ User Mgmt    │         │ UAE Engine     │
│ Employee     │         │ Singapore Eng  │
│ Attendance   │         └────────────────┘
│ Leave        │
│ Reporting    │
│ Notification │
│ Audit        │
└──────┬───────┘
       │
┌──────▼──────────────────────────────────────────────────┐
│              Data Layer                                 │
│  ┌──────────────┐  ┌────────┐  ┌──────────────┐      │
│  │  Supabase    │  │ Redis  │  │    File      │      │
│  │  PostgreSQL  │  │ Cache  │  │   Storage    │      │
│  │   (RLS)      │  │        │  │              │      │
│  └──────────────┘  └────────┘  └──────────────┘      │
└─────────────────────────────────────────────────────────┘
```

## Key Features

### Multi-Tenant Architecture
- **Data Isolation**: Row-Level Security (RLS) ensures complete tenant separation
- **Scalability**: Single database with efficient indexing and caching
- **Cost-Effective**: Shared infrastructure with isolated data
- **Security**: JWT-based authentication with tenant context

### Country-Specific Payroll

#### India
- EPF (Employee Provident Fund) - 12% + 12%
- ESIC (Employee State Insurance) - 0.75% + 3.25%
- Professional Tax (State-specific)
- TDS (Tax Deduction at Source)
- Gratuity calculations
- Form 16 generation

#### UAE (Dubai)
- No income tax calculations
- End of Service Gratuity (21/30 days formula)
- WPS (Wage Protection System) file generation
- Leave salary calculations
- Overtime handling (125%/150%)

#### Singapore
- CPF (Central Provident Fund) - Age-based rates
- SDL (Skills Development Levy)
- Foreign Worker Levy
- Income tax calculations
- IR8A form generation
- AWS (13th month) calculations

### Microservices

1. **API Gateway**: Single entry point, routing, auth validation
2. **Tenant Management**: Onboarding, subscriptions, configuration
3. **User Management**: Authentication, roles, permissions
4. **Employee Service**: CRUD, departments, documents
5. **Payroll Orchestration**: Coordinate payroll runs
6. **India Payroll Engine**: India-specific calculations
7. **UAE Payroll Engine**: UAE-specific calculations
8. **Singapore Payroll Engine**: Singapore-specific calculations
9. **Attendance Service**: Time tracking, overtime
10. **Leave Management**: Requests, approvals, balances
11. **Reporting Service**: Reports, analytics, exports
12. **Notification Service**: Email, SMS, alerts
13. **Audit Service**: Activity logs, compliance tracking

## Database Schema

### Core Tables
- `tenants` - Multi-tenant root table
- `users` - User authentication and profiles
- `employees` - Employee master data
- `departments` - Organizational structure
- `salary_structures` - Employee salary components
- `payroll_runs` - Monthly payroll batches
- `payroll_records` - Individual payroll calculations
- `attendance_records` - Daily attendance
- `leave_requests` - Leave management
- `country_tax_rules` - Tax rules by country/year
- `audit_logs` - Complete audit trail

All tables include `tenant_id` with RLS policies for automatic isolation.

## Security Features

1. **Authentication**: Supabase Auth with JWT tokens
2. **Authorization**: Role-Based Access Control (RBAC)
3. **Data Isolation**: Row-Level Security (RLS)
4. **Encryption**: TLS in transit, encryption at rest
5. **Audit Trail**: Complete activity logging
6. **Rate Limiting**: Per-tenant API rate limits
7. **Input Validation**: Zod schema validation
8. **SQL Injection Prevention**: Parameterized queries

## Internationalization

### Language Support
- **English (en)**: Default language
- **Arabic (ar)**: Full RTL support

### Currency Support
- **INR** (₹): Indian Rupee
- **AED** (د.إ): UAE Dirham
- **SGD** (S$): Singapore Dollar

### Localization
- Date/time formatting per locale
- Number formatting
- Currency display
- Country-specific terminology

## Deployment Options

### Option 1: AWS (Production)
- ECS/EC2 for services
- RDS for Supabase
- ElastiCache for Redis
- S3 for storage
- CloudFront CDN
- Route 53 DNS

### Option 2: Vercel + Supabase Cloud (MVP)
- Frontend: Vercel
- Backend: Vercel Serverless
- Database: Supabase Cloud
- Quick deployment

### Option 3: Docker Compose (Self-Hosted)
- All services containerized
- NGINX reverse proxy
- Supabase self-hosted
- Full control

## Development Roadmap

### Phase 1: Foundation (Weeks 1-4)
- Infrastructure setup
- Database design
- Authentication
- Tenant management
- Basic employee module

### Phase 2: Core Payroll (Weeks 5-8)
- Payroll orchestration
- India payroll engine
- Salary calculations
- Payslip generation

### Phase 3: Multi-Country (Weeks 9-12)
- UAE payroll engine
- Singapore payroll engine
- Multi-currency support
- Compliance features

### Phase 4: Advanced Features (Weeks 13-16)
- Attendance integration
- Leave management
- Advanced reporting
- Analytics dashboard

### Phase 5: Integrations (Weeks 17-20)
- Payment gateways
- Government APIs
- Email/SMS services
- Third-party integrations

### Phase 6: Launch Prep (Weeks 21-24)
- Security audit
- Performance optimization
- Load testing
- Documentation
- Production deployment

## API Documentation

### Base URL
```
https://api.yourdomain.com/api/v1
```

### Authentication
All API requests require JWT token in Authorization header:
```
Authorization: Bearer <token>
```

### Sample Endpoints

#### Employees
```
GET    /api/v1/employees              - List employees
POST   /api/v1/employees              - Create employee
GET    /api/v1/employees/:id          - Get employee
PUT    /api/v1/employees/:id          - Update employee
DELETE /api/v1/employees/:id          - Delete employee
```

#### Payroll
```
GET    /api/v1/payroll/runs           - List payroll runs
POST   /api/v1/payroll/runs           - Create payroll run
POST   /api/v1/payroll/runs/:id/process - Process payroll
GET    /api/v1/payroll/records/:id    - Get payroll record
```

Full API documentation available in [COMPONENT_BREAKDOWN.md](./COMPONENT_BREAKDOWN.md)

## Testing

### Unit Tests
```bash
npm test
```

### Integration Tests
```bash
npm run test:integration
```

### E2E Tests
```bash
npm run test:e2e
```

### Load Testing
```bash
npm run test:load
```

## Monitoring

### Metrics
- API response times
- Database query performance
- Error rates
- Queue status
- User activity
- System uptime

### Tools
- Prometheus for metrics
- Grafana for dashboards
- Winston for logging
- Sentry for error tracking

## Compliance

### Data Protection
- GDPR compliant (for EU customers)
- Data retention policies
- Right to be forgotten
- Data export capabilities

### Country-Specific
- **India**: IT Act, EPF/ESIC compliance
- **UAE**: WPS compliance, Labor law
- **Singapore**: PDPA, MOM regulations

## Contributing

This is an architecture design document. For implementation:

1. Follow the [IMPLEMENTATION_GUIDE.md](./IMPLEMENTATION_GUIDE.md)
2. Maintain code quality standards
3. Write tests for all new features
4. Update documentation
5. Follow security best practices

## License

This architecture design is provided as-is for reference and implementation purposes.

## Support

For questions or clarifications about the architecture:
1. Review the documentation files
2. Check implementation examples
3. Refer to technology-specific documentation

## Acknowledgments

This architecture leverages industry best practices from:
- Multi-tenant SaaS patterns
- Microservices architecture
- Country-specific payroll standards
- Cloud-native design principles

---

## Quick Links

- [📐 System Architecture](./ARCHITECTURE.md)
- [🔧 Component Breakdown](./COMPONENT_BREAKDOWN.md)
- [📝 Implementation Guide](./IMPLEMENTATION_GUIDE.md)
- [🎨 Visual Architecture](./architecture-viewer.html)

---

**Built with**: Node.js, React, TypeScript, Supabase, Redis, Docker

**Designed for**: India, UAE, Singapore

**Architecture Pattern**: Microservices, Multi-Tenant, Cloud-Native

---

*This is a comprehensive architecture design ready for enterprise-scale deployment.*
