# Technical Decisions & Design Rationale

This document explains the key technical decisions made in the Multi-Tenant Payroll System architecture and the rationale behind them.

## Table of Contents
1. [Multi-Tenancy Strategy](#multi-tenancy-strategy)
2. [Microservices vs Monolith](#microservices-vs-monolith)
3. [Database Choices](#database-choices)
4. [Authentication & Authorization](#authentication--authorization)
5. [Country-Specific Engines](#country-specific-engines)
6. [Technology Stack Choices](#technology-stack-choices)
7. [Scalability Considerations](#scalability-considerations)
8. [Security Decisions](#security-decisions)

---

## Multi-Tenancy Strategy

### Decision: Single Database with Row-Level Security (RLS)

#### Alternatives Considered

**Option 1: Database Per Tenant**
```
Pros:
✓ Complete physical isolation
✓ Easy to backup/restore individual tenants
✓ Can scale database per tenant needs

Cons:
✗ High infrastructure cost
✗ Complex schema migrations (N databases)
✗ Difficult to do cross-tenant analytics
✗ Connection pool management complexity
```

**Option 2: Schema Per Tenant**
```
Pros:
✓ Logical isolation within single database
✓ Moderate isolation
✓ Single connection pool

Cons:
✗ Schema migration complexity
✗ PostgreSQL schema limits (~9000)
✗ Cross-schema queries complicated
✗ Still requires careful query scoping
```

**Option 3: Single Database with RLS (CHOSEN)**
```
Pros:
✓ Cost-effective at scale
✓ Simple migrations (single schema)
✓ Easy cross-tenant analytics
✓ Supabase native support
✓ Single connection pool
✓ Efficient resource utilization

Cons:
✗ Requires careful RLS policy design
✗ All data in same tables
✗ Potential for tenant_id mistakes
```

#### Why We Chose Single DB with RLS

1. **Cost Efficiency**: Running hundreds of tenants on single database vs hundreds of databases
2. **Operational Simplicity**: One migration file updates all tenants
3. **Supabase Native**: Built-in RLS with excellent performance
4. **Proven at Scale**: Used successfully by companies like Slack, GitHub
5. **Resource Optimization**: No wasted database resources

#### Implementation Details

```sql
-- Every table has tenant_id
CREATE TABLE employees (
  id UUID PRIMARY KEY,
  tenant_id UUID REFERENCES tenants(id) NOT NULL,
  -- other columns
);

-- RLS Policy ensures automatic filtering
CREATE POLICY "tenant_isolation"
  ON employees
  FOR ALL
  TO authenticated
  USING (
    tenant_id IN (
      SELECT tenant_id FROM users WHERE id = auth.uid()
    )
  );

-- Indexes for performance
CREATE INDEX idx_employees_tenant ON employees(tenant_id);
```

#### Safeguards

1. **Application-level validation**: Double-check tenant_id in code
2. **Database constraints**: Foreign keys to tenants table
3. **Audit logging**: All queries logged with tenant context
4. **Testing**: Integration tests verify isolation
5. **Code review**: Mandatory review for database queries

---

## Microservices vs Monolith

### Decision: Microservices Architecture

#### Alternatives Considered

**Option 1: Monolithic Application**
```
Pros:
✓ Simpler deployment
✓ Easier to develop initially
✓ No network latency between components
✓ Simpler testing

Cons:
✗ Tight coupling
✗ Difficult to scale specific components
✗ Longer deployment times
✗ Technology lock-in
✗ Harder to maintain as codebase grows
```

**Option 2: Modular Monolith**
```
Pros:
✓ Clear boundaries within single app
✓ Can extract microservices later
✓ Simpler deployment than full microservices

Cons:
✗ Still can't scale components independently
✗ Deployment affects entire system
✗ Shared database transactions
```

**Option 3: Microservices (CHOSEN)**
```
Pros:
✓ Independent scaling
✓ Technology flexibility per service
✓ Team autonomy
✓ Fault isolation
✓ Easier to maintain smaller codebases
✓ Can deploy services independently

Cons:
✗ More complex infrastructure
✗ Network latency
✗ Distributed tracing needed
✗ More difficult testing
```

#### Why We Chose Microservices

1. **Country-Specific Isolation**: Each payroll engine can be developed/deployed independently
2. **Scaling Requirements**: Payroll processing needs different resources than reporting
3. **Team Structure**: Different teams can own different services
4. **Technology Flexibility**: Can use best tool for each job
5. **Fault Isolation**: Bug in leave service doesn't crash payroll

#### Service Boundaries

We defined 13 services based on:
- **Business Domain**: Employee management is separate from payroll
- **Data Ownership**: Each service owns its domain data
- **Scaling Needs**: Reporting needs different scale than CRUD
- **Team Structure**: One team can own 1-2 related services

---

## Database Choices

### Decision: Supabase (PostgreSQL) as Primary Database

#### Alternatives Considered

**Option 1: MongoDB**
```
Pros:
✓ Flexible schema
✓ Good for rapid development
✓ Horizontal scaling

Cons:
✗ No native transactions (at document level)
✗ No native RLS
✗ Complex joins
✗ Payroll needs strong consistency
```

**Option 2: MySQL**
```
Pros:
✓ Popular, well-documented
✓ Good performance

Cons:
✗ Limited JSON support
✗ No native RLS
✗ Less advanced features than PostgreSQL
```

**Option 3: Supabase/PostgreSQL (CHOSEN)**
```
Pros:
✓ Native RLS support
✓ ACID transactions
✓ Excellent JSON support (JSONB)
✓ Advanced indexing
✓ Built-in authentication
✓ Real-time capabilities
✓ Automatic API generation
✓ Good documentation

Cons:
✗ Vertical scaling limits (can be mitigated)
```

#### Why We Chose Supabase

1. **RLS Native Support**: Perfect for multi-tenancy
2. **PostgreSQL Reliability**: Battle-tested for financial data
3. **ACID Guarantees**: Critical for payroll accuracy
4. **Developer Experience**: Excellent tooling and documentation
5. **Cost-Effective**: Generous free tier, reasonable pricing
6. **Supabase Auth**: Built-in authentication
7. **Real-time**: Bonus feature for future use

#### Database Design Principles

```sql
-- 1. Use appropriate data types
basic_salary DECIMAL(15, 2)  -- Not FLOAT for money
created_at TIMESTAMPTZ        -- Always use timezone

-- 2. Add constraints
CHECK (status IN ('active', 'inactive', 'terminated'))
CHECK (month BETWEEN 1 AND 12)

-- 3. Use JSONB for flexible data
country_specific_data JSONB DEFAULT '{}'

-- 4. Add indexes strategically
CREATE INDEX idx_payroll_tenant_date ON payroll_runs(tenant_id, year, month);

-- 5. Use foreign keys
employee_id UUID REFERENCES employees(id)
```

---

## Authentication & Authorization

### Decision: Supabase Auth + JWT + RBAC

#### Authentication Flow

```
1. User logs in with email/password
   ↓
2. Supabase Auth validates credentials
   ↓
3. Returns JWT token with claims:
   {
     sub: user_id,
     tenant_id: "uuid",
     role: "admin",
     country: "india"
   }
   ↓
4. Frontend stores token (httpOnly cookie)
   ↓
5. All API requests include token in header
   ↓
6. API Gateway validates token
   ↓
7. Extracts tenant context
   ↓
8. Forwards to microservices with headers:
   X-Tenant-ID: uuid
   X-User-ID: uuid
   X-User-Role: admin
```

#### Authorization Strategy

**Role-Based Access Control (RBAC)**

```typescript
enum Role {
  SUPER_ADMIN = 'super_admin',  // Platform admin
  ADMIN = 'admin',               // Tenant admin
  HR = 'hr',                     // HR manager
  MANAGER = 'manager',           // Department manager
  EMPLOYEE = 'employee'          // Regular employee
}

const permissions = {
  super_admin: ['*'],
  admin: ['tenant:*', 'user:*', 'employee:*', 'payroll:*'],
  hr: ['employee:read', 'employee:write', 'payroll:*', 'leave:approve'],
  manager: ['employee:read', 'leave:approve', 'attendance:read'],
  employee: ['profile:read', 'payslip:read', 'leave:create']
};
```

#### Why This Approach

1. **Supabase Auth**: Proven, secure, maintained
2. **JWT**: Stateless, scalable, standard
3. **RBAC**: Simple, sufficient for our needs
4. **Tenant in Token**: Eliminates database lookup on every request

---

## Country-Specific Engines

### Decision: Separate Service Per Country

#### Alternatives Considered

**Option 1: Single Payroll Service with Country Logic**
```typescript
class PayrollService {
  calculate(employee, country) {
    if (country === 'india') {
      // India logic
    } else if (country === 'uae') {
      // UAE logic
    } else if (country === 'singapore') {
      // Singapore logic
    }
  }
}

Cons:
✗ God class problem
✗ Tight coupling
✗ Hard to test country-specific logic
✗ Can't scale countries independently
✗ Can't deploy country updates independently
```

**Option 2: Plugin Architecture**
```typescript
class PayrollEngine {
  register(country, calculator) {
    this.calculators[country] = calculator;
  }
}

Pros:
✓ More flexible than Option 1
✓ Some isolation

Cons:
✗ Still single deployment
✗ Can't scale independently
✗ Shared dependencies
```

**Option 3: Separate Services (CHOSEN)**
```
india-payroll-engine:3004
uae-payroll-engine:3005
singapore-payroll-engine:3006

Pros:
✓ Complete isolation
✓ Independent scaling
✓ Independent deployment
✓ Team specialization
✓ Technology flexibility
✓ Easy to add new countries

Cons:
✗ More infrastructure
✗ More deployment complexity
```

#### Why Separate Services

1. **Domain Complexity**: Each country has complex, unique rules
2. **Independent Evolution**: Tax rules change per country
3. **Team Expertise**: Different teams can specialize
4. **Scaling**: India might have 1000x employees vs Singapore
5. **Failure Isolation**: Bug in UAE doesn't affect India
6. **Regulatory**: Easier to audit country-specific code

#### Country Engine Architecture

```
┌─────────────────────────────────────┐
│   Payroll Orchestration Service    │
│                                     │
│  - Routes to correct engine         │
│  - Aggregates results               │
│  - Handles retries                  │
└────────┬────────────────────────────┘
         │
    ┌────┴────┬────────┬─────────┐
    │         │        │         │
┌───▼───┐ ┌──▼───┐ ┌──▼────┐ ┌──▼──────┐
│ India │ │ UAE  │ │ Sing  │ │ Future  │
│Engine │ │Engine│ │Engine │ │Countries│
└───────┘ └──────┘ └───────┘ └─────────┘
```

---

## Technology Stack Choices

### Frontend: React + TypeScript

**Why React?**
1. **Component-Based**: Perfect for reusable payroll components
2. **Ecosystem**: Rich library ecosystem (forms, charts, i18n)
3. **Performance**: Virtual DOM for complex payroll tables
4. **Hiring**: Large talent pool
5. **RTL Support**: Excellent RTL support for Arabic

**Why TypeScript?**
1. **Type Safety**: Catch errors at compile time
2. **Better IDE Support**: Autocomplete, refactoring
3. **Self-Documentation**: Types serve as documentation
4. **Maintainability**: Easier to maintain large codebase

**Alternatives Considered:**
- Vue.js: Good but smaller ecosystem
- Angular: Too opinionated, steeper learning curve
- Svelte: Newer, smaller community

### Backend: Node.js + Express

**Why Node.js?**
1. **JavaScript Everywhere**: Share code between frontend/backend
2. **Async I/O**: Good for I/O-heavy payroll operations
3. **NPM Ecosystem**: Massive package ecosystem
4. **Performance**: V8 engine, fast enough for our needs
5. **Microservices**: Lightweight for multiple services

**Why Express?**
1. **Simplicity**: Minimal, unopinionated
2. **Middleware**: Rich middleware ecosystem
3. **Performance**: Fast, proven at scale
4. **Flexibility**: Can add features as needed

**Alternatives Considered:**
- NestJS: Too much boilerplate for our needs
- Fastify: Faster but less mature ecosystem
- Java/Spring: More verbose, slower development
- Python/Django: Slower execution, less typed

### State Management: Redux Toolkit

**Why Redux Toolkit?**
1. **Predictable**: Single source of truth
2. **DevTools**: Excellent debugging
3. **Middleware**: Easy to add logging, caching
4. **TypeScript**: Great TypeScript support
5. **Industry Standard**: Well-documented

**Alternatives:**
- Context API: Too verbose for large app
- Zustand: Simpler but less features
- MobX: Less predictable, harder to debug

---

## Scalability Considerations

### Horizontal Scaling Strategy

```
┌─────────────────────────────────────────────┐
│          Load Balancer (AWS ALB)            │
└────────┬────────────────────────────────────┘
         │
    ┌────┴─────────┬──────────┬──────────┐
    │              │          │          │
┌───▼────┐    ┌───▼────┐ ┌───▼────┐ ┌───▼────┐
│Gateway │    │Gateway │ │Gateway │ │Gateway │
│  Pod 1 │    │  Pod 2 │ │  Pod 3 │ │  Pod N │
└────────┘    └────────┘ └────────┘ └────────┘

All pods are stateless and can scale independently
```

### Caching Strategy

**Multi-Layer Cache**

```
Layer 1: Browser Cache
- Static assets (JS, CSS)
- API responses with Cache-Control headers

Layer 2: CDN Cache (CloudFront)
- Static files
- API responses (GET only)

Layer 3: Redis Cache
- User sessions
- Frequently accessed data (employee list)
- Calculation results (tax slabs)
- TTL-based invalidation

Layer 4: Database Query Cache
- PostgreSQL built-in caching
```

**What to Cache:**
```typescript
// Cache: 1 hour - Rarely changes
- Tax slabs by country/year
- Leave policies
- Department list

// Cache: 5 minutes - Changes occasionally
- Employee list
- Salary structures

// No Cache - Always fresh
- Payroll calculations
- Attendance records
- Leave balances
```

### Database Optimization

**Indexing Strategy:**
```sql
-- Primary indexes (automatic)
PRIMARY KEY indexes on all tables

-- Tenant isolation
CREATE INDEX idx_table_tenant ON table(tenant_id);

-- Common queries
CREATE INDEX idx_employees_status ON employees(tenant_id, status);
CREATE INDEX idx_payroll_month ON payroll_runs(tenant_id, year, month);

-- Composite indexes for complex queries
CREATE INDEX idx_attendance_lookup
ON attendance_records(tenant_id, employee_id, date);
```

**Connection Pooling:**
```typescript
// Supabase client with connection pooling
const pool = new Pool({
  max: 20,                    // Max connections
  idleTimeoutMillis: 30000,   // Close idle connections
  connectionTimeoutMillis: 2000,
});
```

**Query Optimization:**
```typescript
// ✓ Good: Use indexes
SELECT * FROM employees
WHERE tenant_id = $1 AND status = 'active';

// ✗ Bad: Full table scan
SELECT * FROM employees
WHERE LOWER(first_name) = 'john';

// ✓ Good: Pagination
SELECT * FROM employees
WHERE tenant_id = $1
LIMIT 50 OFFSET 0;

// ✗ Bad: No limit
SELECT * FROM employees WHERE tenant_id = $1;
```

---

## Security Decisions

### Defense in Depth

**Multiple Security Layers:**

```
Layer 1: Network Security
- VPC with private subnets
- Security groups
- DDoS protection (CloudFlare)

Layer 2: API Gateway
- Rate limiting
- IP whitelisting (admin endpoints)
- Request validation

Layer 3: Application Security
- JWT validation
- Role-based access control
- Input sanitization
- SQL injection prevention

Layer 4: Database Security
- Row-Level Security (RLS)
- Encrypted connections (SSL)
- Prepared statements
- Audit logging

Layer 5: Data Security
- Encryption at rest
- Encryption in transit (TLS 1.3)
- Backup encryption
```

### Secrets Management

```typescript
// ✗ Bad: Hardcoded secrets
const apiKey = 'sk_live_123456789';

// ✓ Good: Environment variables
const apiKey = process.env.STRIPE_SECRET_KEY;

// ✓ Better: Secrets manager (AWS Secrets Manager)
const apiKey = await secretsManager.getSecret('stripe-key');

// ✓ Best: Per-tenant encrypted secrets
const apiKey = await getEncryptedTenantSecret(
  tenantId,
  'payment-gateway-key'
);
```

### Audit Logging

**What to Log:**
```typescript
- All authentication attempts (success/failure)
- All CRUD operations on sensitive data
- All payroll calculations
- All approvals
- All configuration changes
- All API calls (with tenant context)
- All errors and exceptions
```

**Audit Log Schema:**
```typescript
interface AuditLog {
  id: string;
  tenantId: string;
  userId: string;
  action: string;           // 'create', 'update', 'delete', 'view'
  entityType: string;       // 'employee', 'payroll', 'salary'
  entityId: string;
  changes: {
    before: object;
    after: object;
  };
  ipAddress: string;
  userAgent: string;
  timestamp: Date;
}
```

---

## Performance Benchmarks

### Target Metrics

```
API Response Times:
- List endpoints: < 200ms
- Detail endpoints: < 100ms
- Create/Update: < 300ms
- Payroll calculation: < 2s per employee

Database Queries:
- Simple SELECT: < 50ms
- Complex JOIN: < 200ms
- Bulk INSERT: < 500ms

Payroll Processing:
- 100 employees: < 2 minutes
- 1000 employees: < 15 minutes
- 10000 employees: < 2 hours
```

### Load Testing Targets

```
Concurrent Users:
- 100 users: < 200ms avg response
- 1000 users: < 500ms avg response
- 5000 users: < 1s avg response

Throughput:
- API Gateway: 10,000 req/s
- Database: 5,000 queries/s
- Redis: 100,000 ops/s
```

---

## Cost Optimization

### Infrastructure Costs (Estimated)

**Startup (< 10 tenants, < 500 employees):**
```
Supabase: $25/month
Vercel: $20/month
Redis: $10/month
Total: ~$55/month
```

**Growth (50 tenants, 5000 employees):**
```
Supabase Pro: $75/month
AWS EC2 (3 x t3.medium): $100/month
Redis (cache.t3.small): $50/month
S3 + CloudFront: $30/month
Total: ~$255/month
```

**Enterprise (500 tenants, 50000 employees):**
```
Supabase Team: $500/month
AWS EC2 (Auto-scaling): $1000/month
RDS (Multi-AZ): $500/month
ElastiCache: $200/month
S3 + CloudFront: $200/month
Load Balancer: $100/month
Total: ~$2,500/month
```

### Cost Optimization Strategies

1. **Use Spot Instances**: 70% cost reduction for non-critical services
2. **Auto-scaling**: Scale down during off-hours
3. **Caching**: Reduce database queries
4. **CDN**: Reduce bandwidth costs
5. **Reserved Instances**: 30-40% discount for stable workloads

---

## Future Considerations

### Planned Enhancements

1. **Machine Learning**
   - Salary benchmarking
   - Attrition prediction
   - Anomaly detection in payroll

2. **Real-time Features**
   - Live attendance tracking
   - Real-time notifications
   - Collaborative payroll review

3. **Mobile Apps**
   - Native iOS/Android apps
   - Biometric attendance
   - Offline support

4. **Advanced Analytics**
   - Predictive analytics
   - Custom dashboards
   - Data warehouse integration

5. **Additional Countries**
   - Easy to add new country engines
   - Pluggable architecture ready

---

## Lessons from Similar Systems

### What We Learned from Others

**From Gusto (US Payroll):**
- Strong audit trail is critical
- Payroll errors are expensive
- Compliance is non-negotiable

**From Xero (International Accounting):**
- Multi-currency is hard
- Localization matters
- API-first approach wins

**From Zenefits (HR Platform):**
- Integration ecosystem is valuable
- Self-service reduces support
- Scalability planning is critical

---

## Decision Log

| Decision | Date | Rationale | Alternatives | Status |
|----------|------|-----------|--------------|--------|
| Supabase for database | 2024-01 | RLS support, PostgreSQL reliability | MongoDB, MySQL | ✓ Confirmed |
| Microservices architecture | 2024-01 | Independent scaling, country isolation | Monolith, Modular monolith | ✓ Confirmed |
| React for frontend | 2024-01 | Component-based, RTL support | Vue, Angular | ✓ Confirmed |
| Node.js for backend | 2024-01 | JavaScript everywhere, async I/O | Python, Java | ✓ Confirmed |
| Single DB with RLS | 2024-01 | Cost-effective, operationally simple | DB per tenant, Schema per tenant | ✓ Confirmed |
| JWT authentication | 2024-01 | Stateless, scalable | Session-based | ✓ Confirmed |

---

## Conclusion

These technical decisions form the foundation of a scalable, secure, and maintainable multi-tenant payroll system. Each decision was made considering:

1. **Scalability**: Can it handle 1000+ tenants?
2. **Security**: Is data properly isolated and protected?
3. **Maintainability**: Can we maintain this in 3 years?
4. **Cost**: Is it cost-effective at scale?
5. **Developer Experience**: Can developers be productive?
6. **Compliance**: Does it meet regulatory requirements?

The architecture is designed to be:
- **Production-ready**: Battle-tested technologies
- **Scalable**: From startup to enterprise
- **Secure**: Multiple layers of security
- **Maintainable**: Clear boundaries, good documentation
- **Flexible**: Easy to add countries and features

This document should be revisited quarterly to ensure decisions remain valid as requirements evolve.
