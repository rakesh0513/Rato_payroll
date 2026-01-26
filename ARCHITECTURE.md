# Multi-Tenant Payroll System Architecture

## System Overview

A cloud-based SaaS payroll platform supporting India, UAE (Dubai), and Singapore with multi-tenant isolation, multi-currency, and multi-language capabilities.

## High-Level Architecture

```mermaid
graph TB
    subgraph "Client Layer"
        WEB[React Web App]
        MOBILE[Mobile App - Future]
    end

    subgraph "API Gateway Layer"
        GATEWAY[API Gateway / Load Balancer]
        AUTH[Auth Service]
    end

    subgraph "Microservices Layer"
        TENANT[Tenant Management Service]
        USER[User Management Service]
        PAYROLL[Payroll Orchestration Service]
        INDIA[India Payroll Engine]
        UAE[UAE Payroll Engine]
        SINGAPORE[Singapore Payroll Engine]
        EMPLOYEE[Employee Service]
        ATTENDANCE[Attendance Service]
        LEAVE[Leave Management Service]
        REPORT[Reporting Service]
        NOTIFY[Notification Service]
        AUDIT[Audit Service]
    end

    subgraph "Data Layer"
        DB[(Supabase PostgreSQL)]
        CACHE[(Redis Cache)]
        STORAGE[File Storage]
    end

    subgraph "Integration Layer"
        PAYMENT[Payment Gateway]
        EMAIL[Email Service]
        SMS[SMS Service]
        GOV_INDIA[India Govt APIs - EPFO/ESIC]
        GOV_UAE[UAE Govt APIs - WPS]
        GOV_SG[Singapore Govt APIs - CPF]
    end

    WEB --> GATEWAY
    MOBILE --> GATEWAY
    GATEWAY --> AUTH
    AUTH --> DB

    GATEWAY --> TENANT
    GATEWAY --> USER
    GATEWAY --> PAYROLL
    GATEWAY --> EMPLOYEE
    GATEWAY --> ATTENDANCE
    GATEWAY --> LEAVE
    GATEWAY --> REPORT

    PAYROLL --> INDIA
    PAYROLL --> UAE
    PAYROLL --> SINGAPORE

    TENANT --> DB
    USER --> DB
    PAYROLL --> DB
    INDIA --> DB
    UAE --> DB
    SINGAPORE --> DB
    EMPLOYEE --> DB
    ATTENDANCE --> DB
    LEAVE --> DB
    REPORT --> DB
    NOTIFY --> DB
    AUDIT --> DB

    PAYROLL --> CACHE
    EMPLOYEE --> CACHE

    PAYROLL --> NOTIFY
    REPORT --> STORAGE

    INDIA --> GOV_INDIA
    UAE --> GOV_UAE
    SINGAPORE --> GOV_SG

    PAYROLL --> PAYMENT
    NOTIFY --> EMAIL
    NOTIFY --> SMS

    style WEB fill:#4a90e2
    style GATEWAY fill:#e74c3c
    style AUTH fill:#e74c3c
    style PAYROLL fill:#2ecc71
    style INDIA fill:#f39c12
    style UAE fill:#f39c12
    style SINGAPORE fill:#f39c12
    style DB fill:#9b59b6
```

## Multi-Tenant Architecture

```mermaid
graph LR
    subgraph "Tenant A - India"
        A_USERS[Users]
        A_DATA[Tenant Data]
        A_CONFIG[Configuration]
    end

    subgraph "Tenant B - UAE"
        B_USERS[Users]
        B_DATA[Tenant Data]
        B_CONFIG[Configuration]
    end

    subgraph "Tenant C - Singapore"
        C_USERS[Users]
        C_DATA[Tenant Data]
        C_CONFIG[Configuration]
    end

    subgraph "Shared Database with Row-Level Security"
        RLS[RLS Policies]
        SCHEMA[Shared Schema]
    end

    A_USERS --> RLS
    B_USERS --> RLS
    C_USERS --> RLS

    RLS --> SCHEMA

    A_DATA --> SCHEMA
    B_DATA --> SCHEMA
    C_DATA --> SCHEMA

    style RLS fill:#e74c3c
    style SCHEMA fill:#9b59b6
```

## Country-Specific Payroll Engines

```mermaid
graph TB
    ORCHESTRATOR[Payroll Orchestration Service]

    subgraph "India Payroll Engine"
        IN_BASIC[Basic Salary Calculation]
        IN_TAX[Income Tax - TDS]
        IN_PF[Provident Fund - EPF]
        IN_ESIC[Employee State Insurance]
        IN_PT[Professional Tax]
        IN_GRATUITY[Gratuity Calculation]
        IN_BONUS[Bonus/Incentives]
    end

    subgraph "UAE Payroll Engine"
        UAE_BASIC[Basic Salary + Allowances]
        UAE_GRATUITY[End of Service Gratuity]
        UAE_WPS[WPS Integration]
        UAE_LEAVE[Leave Salary]
        UAE_NOTAT[No Tax Calculation]
    end

    subgraph "Singapore Payroll Engine"
        SG_BASIC[Basic Salary Calculation]
        SG_CPF[CPF Contributions]
        SG_SDL[Skills Development Levy]
        SG_FWL[Foreign Worker Levy]
        SG_TAX[Income Tax]
        SG_AWS[AWS/Bonus]
    end

    ORCHESTRATOR --> IN_BASIC
    ORCHESTRATOR --> UAE_BASIC
    ORCHESTRATOR --> SG_BASIC

    IN_BASIC --> IN_TAX
    IN_TAX --> IN_PF
    IN_PF --> IN_ESIC
    IN_ESIC --> IN_PT

    UAE_BASIC --> UAE_GRATUITY
    UAE_GRATUITY --> UAE_WPS

    SG_BASIC --> SG_CPF
    SG_CPF --> SG_SDL
    SG_SDL --> SG_FWL

    style ORCHESTRATOR fill:#2ecc71
    style IN_BASIC fill:#f39c12
    style UAE_BASIC fill:#f39c12
    style SG_BASIC fill:#f39c12
```

## Data Flow - Payroll Processing

```mermaid
sequenceDiagram
    participant Admin
    participant API
    participant PayrollService
    participant CountryEngine
    participant Database
    participant NotificationService
    participant PaymentGateway

    Admin->>API: Initiate Payroll Run
    API->>PayrollService: Process Payroll Request
    PayrollService->>Database: Fetch Employee Data
    Database-->>PayrollService: Employee Details
    PayrollService->>CountryEngine: Calculate Salary (Country-Specific)
    CountryEngine->>CountryEngine: Apply Tax Rules
    CountryEngine->>CountryEngine: Calculate Deductions
    CountryEngine->>CountryEngine: Calculate Net Pay
    CountryEngine-->>PayrollService: Salary Breakdown
    PayrollService->>Database: Save Payroll Records
    PayrollService->>NotificationService: Send Payslips
    NotificationService->>Admin: Email/SMS Notifications
    PayrollService->>PaymentGateway: Initiate Payments
    PaymentGateway-->>PayrollService: Payment Confirmation
    PayrollService-->>API: Payroll Completed
    API-->>Admin: Success Response
```

## Database Schema Strategy

### Multi-Tenancy Approach: Single Database with Row-Level Security (RLS)

```
Advantages:
- Cost-effective for scaling
- Easier maintenance and updates
- Centralized backup and monitoring
- Supabase native RLS support

Implementation:
- Every table has tenant_id column
- RLS policies enforce tenant isolation
- Indexes on tenant_id for performance
```

### Core Tables Structure

```
tenants
- id (uuid, pk)
- name (text)
- country (enum: 'india', 'uae', 'singapore')
- currency (enum: 'INR', 'AED', 'SGD')
- language (enum: 'en', 'ar')
- subscription_plan (text)
- status (enum: 'active', 'suspended', 'cancelled')
- created_at (timestamp)
- settings (jsonb)

users
- id (uuid, pk)
- tenant_id (uuid, fk)
- email (text, unique)
- role (enum: 'super_admin', 'admin', 'hr', 'manager', 'employee')
- language_preference (text)
- created_at (timestamp)

employees
- id (uuid, pk)
- tenant_id (uuid, fk)
- employee_code (text)
- first_name (text)
- last_name (text)
- email (text)
- country (text)
- department_id (uuid)
- designation (text)
- date_of_joining (date)
- employment_type (enum: 'full_time', 'part_time', 'contract')
- status (enum: 'active', 'inactive', 'terminated')
- created_at (timestamp)

salary_structures
- id (uuid, pk)
- tenant_id (uuid, fk)
- employee_id (uuid, fk)
- country (text)
- currency (text)
- basic_salary (decimal)
- allowances (jsonb)
- deductions (jsonb)
- effective_from (date)
- effective_to (date)
- created_at (timestamp)

payroll_runs
- id (uuid, pk)
- tenant_id (uuid, fk)
- month (integer)
- year (integer)
- country (text)
- status (enum: 'draft', 'processing', 'completed', 'failed')
- total_employees (integer)
- total_gross (decimal)
- total_deductions (decimal)
- total_net (decimal)
- processed_by (uuid)
- processed_at (timestamp)

payroll_records
- id (uuid, pk)
- tenant_id (uuid, fk)
- payroll_run_id (uuid, fk)
- employee_id (uuid, fk)
- gross_salary (decimal)
- deductions (jsonb)
- net_salary (decimal)
- currency (text)
- country_specific_data (jsonb)
- status (enum: 'pending', 'approved', 'paid', 'failed')
- payment_date (date)
- created_at (timestamp)

country_tax_rules
- id (uuid, pk)
- country (text)
- year (integer)
- rule_type (text)
- rule_config (jsonb)
- effective_from (date)
- effective_to (date)

attendance_records
- id (uuid, pk)
- tenant_id (uuid, fk)
- employee_id (uuid, fk)
- date (date)
- check_in (timestamp)
- check_out (timestamp)
- hours_worked (decimal)
- status (enum: 'present', 'absent', 'half_day', 'on_leave')

leave_requests
- id (uuid, pk)
- tenant_id (uuid, fk)
- employee_id (uuid, fk)
- leave_type (enum: 'sick', 'casual', 'earned', 'unpaid')
- from_date (date)
- to_date (date)
- days (decimal)
- status (enum: 'pending', 'approved', 'rejected')
- reason (text)
- created_at (timestamp)

audit_logs
- id (uuid, pk)
- tenant_id (uuid, fk)
- user_id (uuid, fk)
- action (text)
- entity_type (text)
- entity_id (uuid)
- changes (jsonb)
- ip_address (text)
- created_at (timestamp)
```

## Technology Stack

### Frontend (React)
```
- React 18+ with TypeScript
- State Management: Redux Toolkit / Zustand
- UI Framework: Material-UI or Ant Design
- RTL Support: react-intl or i18next
- Form Management: React Hook Form
- API Client: Axios with interceptors
- Charts: Recharts or Chart.js
- Date Handling: date-fns
- Currency Formatting: Intl.NumberFormat
```

### Backend (Node.js + Express)
```
- Node.js 20+ LTS
- Express.js
- TypeScript
- Authentication: Supabase Auth
- API Documentation: Swagger/OpenAPI
- Validation: Zod or Joi
- Job Queue: Bull with Redis
- Logging: Winston
- Testing: Jest + Supertest
- Security: Helmet, CORS, Rate Limiting
```

### Database & Cache
```
- Primary Database: Supabase (PostgreSQL)
- Caching: Redis
- File Storage: Supabase Storage
- Full-Text Search: PostgreSQL FTS
```

### DevOps & Infrastructure
```
- Container: Docker
- Orchestration: Kubernetes (optional) or Docker Compose
- CI/CD: GitHub Actions
- Monitoring: Prometheus + Grafana
- Logging: ELK Stack or CloudWatch
- API Gateway: Kong or AWS API Gateway
```

## Security Architecture

### Multi-Tenant Security
```
1. Data Isolation
   - Row-Level Security (RLS) in Supabase
   - Every query filters by tenant_id
   - Tenant context from JWT token

2. Authentication & Authorization
   - JWT-based authentication
   - Role-Based Access Control (RBAC)
   - Token contains: user_id, tenant_id, roles

3. API Security
   - Rate limiting per tenant
   - Request validation
   - SQL injection prevention
   - XSS protection
   - CSRF tokens

4. Data Encryption
   - TLS/SSL for data in transit
   - Encryption at rest (database)
   - Sensitive data encryption (salaries, PII)

5. Audit Trail
   - All actions logged
   - Immutable audit logs
   - Compliance reporting
```

## Internationalization (i18n)

### Language Support
```
English (en): Default
Arabic (ar): RTL support required

Implementation:
- i18next for translations
- RTL CSS framework
- Date/time localization
- Number/currency formatting per locale
- Country-specific terminologies
```

### Currency Handling
```
INR (India): ₹
AED (UAE): د.إ
SGD (Singapore): S$

Implementation:
- Store amounts in base currency
- Display with Intl.NumberFormat
- Exchange rate service for multi-currency reports
- Timezone-aware calculations
```

## Country-Specific Payroll Rules

### India
```
Components:
- Basic Salary (40-50% of CTC)
- House Rent Allowance (HRA)
- Dearness Allowance (DA)
- Special Allowance
- Provident Fund (EPF): 12% employee + 12% employer
- Employee State Insurance (ESIC): 0.75% employee + 3.25% employer
- Professional Tax: State-specific
- Tax Deduction at Source (TDS): Income tax slabs
- Gratuity: 4.81% of basic (after 5 years)
- Bonus: As per Payment of Bonus Act

Compliance:
- Form 16 generation
- EPF/ESIC remittance
- Professional tax filing
- TDS returns
```

### UAE (Dubai)
```
Components:
- Basic Salary (min 50% for WPS)
- Housing Allowance
- Transport Allowance
- Other Allowances
- End of Service Gratuity:
  * 21 days per year (< 5 years)
  * 30 days per year (> 5 years)
  * Based on last drawn salary

Special Considerations:
- No income tax
- No social security
- WPS (Wage Protection System) compliance mandatory
- Leave salary encashment
- Overtime: 125% (normal), 150% (night/weekend)
```

### Singapore
```
Components:
- Basic Salary
- Allowances
- CPF Contributions (age-based):
  * Employee: up to 20%
  * Employer: up to 17%
- Skills Development Levy (SDL): 0.25% or S$2 (whichever higher)
- Foreign Worker Levy (if applicable)
- Annual Wage Supplement (AWS)

Compliance:
- CPF submission
- SDL payment
- IR8A form generation
- Income tax filing support
```

## Microservices Breakdown

### 1. Tenant Management Service
```
Responsibilities:
- Tenant registration & onboarding
- Subscription management
- Tenant configuration
- Feature flags per tenant
- Usage tracking

Tech: Node.js + Express
Database: Supabase
```

### 2. User Management Service
```
Responsibilities:
- User authentication
- Role management (RBAC)
- User profiles
- Session management

Tech: Node.js + Express + Supabase Auth
```

### 3. Employee Service
```
Responsibilities:
- Employee CRUD operations
- Department management
- Designation management
- Employee documents
- Onboarding/offboarding workflows

Tech: Node.js + Express
Database: Supabase
```

### 4. Payroll Orchestration Service
```
Responsibilities:
- Coordinate payroll runs
- Route to country-specific engines
- Aggregate results
- Generate reports
- Schedule automated runs

Tech: Node.js + Express + Bull Queue
```

### 5. India Payroll Engine
```
Responsibilities:
- India-specific salary calculations
- EPF/ESIC calculations
- Professional tax
- TDS calculations
- Form 16 generation
- Statutory compliance

Tech: Node.js + Express
```

### 6. UAE Payroll Engine
```
Responsibilities:
- UAE salary calculations
- Gratuity calculations
- WPS file generation
- Leave salary calculations
- No tax processing

Tech: Node.js + Express
```

### 7. Singapore Payroll Engine
```
Responsibilities:
- Singapore salary calculations
- CPF calculations
- SDL calculations
- Foreign worker levy
- IR8A generation

Tech: Node.js + Express
```

### 8. Attendance Service
```
Responsibilities:
- Clock in/out
- Attendance tracking
- Overtime calculations
- Integration with biometric devices

Tech: Node.js + Express
Database: Supabase
```

### 9. Leave Management Service
```
Responsibilities:
- Leave requests
- Leave balance tracking
- Approval workflows
- Leave policy management

Tech: Node.js + Express
Database: Supabase
```

### 10. Reporting Service
```
Responsibilities:
- Payroll reports
- Statutory reports
- Custom reports
- Export to Excel/PDF
- Analytics dashboard data

Tech: Node.js + Express
Libraries: ExcelJS, PDFKit
```

### 11. Notification Service
```
Responsibilities:
- Email notifications
- SMS notifications
- Push notifications
- Payslip distribution
- Alert management

Tech: Node.js + Express
Integrations: SendGrid, Twilio
```

### 12. Audit Service
```
Responsibilities:
- Activity logging
- Compliance tracking
- Change history
- Security events

Tech: Node.js + Express
Database: Supabase
```

## API Structure

### REST API Design
```
/api/v1/tenants
/api/v1/users
/api/v1/employees
/api/v1/departments
/api/v1/salary-structures
/api/v1/payroll-runs
/api/v1/payroll-records
/api/v1/attendance
/api/v1/leaves
/api/v1/reports
/api/v1/notifications
/api/v1/audit-logs
/api/v1/settings
```

### Microservice Communication
```
Synchronous: REST API (service-to-service)
Asynchronous: Message Queue (Bull + Redis)
Events: Pub/Sub pattern for decoupling
```

## Deployment Architecture

### Cloud Infrastructure
```
Option 1: AWS
- EC2/ECS for services
- RDS for Supabase
- ElastiCache for Redis
- S3 for file storage
- CloudFront for CDN
- Route 53 for DNS
- Load Balancer (ALB)

Option 2: Vercel + Supabase Cloud
- Frontend: Vercel
- Backend: Vercel Serverless Functions
- Database: Supabase Cloud
- Simple, cost-effective for MVP

Option 3: Self-Hosted
- Docker Compose for services
- NGINX as reverse proxy
- Supabase self-hosted
```

### High Availability
```
- Load balancing across multiple instances
- Database replication (primary-replica)
- Redis cluster for cache
- Auto-scaling based on load
- Health checks and monitoring
- Backup and disaster recovery
```

## Development Roadmap

### Phase 1: Foundation (Weeks 1-4)
```
- Setup infrastructure
- Database schema design
- Authentication system
- Tenant management
- Basic employee management
```

### Phase 2: Core Payroll (Weeks 5-8)
```
- Payroll orchestration
- India payroll engine
- Salary calculation
- Payslip generation
- Basic reporting
```

### Phase 3: Multi-Country (Weeks 9-12)
```
- UAE payroll engine
- Singapore payroll engine
- Multi-currency support
- Country-specific compliance
```

### Phase 4: Advanced Features (Weeks 13-16)
```
- Attendance integration
- Leave management
- Advanced reporting
- Analytics dashboard
- Audit trails
```

### Phase 5: Integrations (Weeks 17-20)
```
- Payment gateway integration
- Government API integrations
- Email/SMS notifications
- Third-party integrations
```

### Phase 6: Launch Prep (Weeks 21-24)
```
- Security audit
- Performance optimization
- Load testing
- Documentation
- Training materials
- Go-live
```

## Scalability Considerations

### Horizontal Scaling
```
- Stateless services
- Containerized deployments
- Load balancing
- Database connection pooling
```

### Performance Optimization
```
- Redis caching for frequently accessed data
- Database indexing on tenant_id, employee_id
- Lazy loading in frontend
- Pagination for large datasets
- Background jobs for heavy processing
```

### Cost Optimization
```
- Auto-scaling based on demand
- Efficient database queries
- CDN for static assets
- Caching strategy
- Monitoring and alerting
```

## Compliance & Legal

### Data Protection
```
- GDPR compliance (if EU customers)
- Data retention policies
- Right to be forgotten
- Data export capabilities
```

### Country-Specific Compliance
```
India:
- IT Act compliance
- Data localization (if required)
- EPF/ESIC compliance

UAE:
- WPS compliance mandatory
- Labor law compliance
- Data protection laws

Singapore:
- PDPA compliance
- MOM regulations
- CPF compliance
```

## Monitoring & Observability

### Key Metrics
```
- API response times
- Database query performance
- Error rates
- User activity
- Payroll processing time
- System uptime
```

### Logging
```
- Application logs
- Access logs
- Error logs
- Audit logs
- Performance logs
```

### Alerting
```
- System failures
- Performance degradation
- Security incidents
- Compliance violations
- Payment failures
```
