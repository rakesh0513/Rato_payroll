# Implementation Guide - Multi-Tenant Payroll System

This guide provides step-by-step instructions to implement the multi-tenant payroll system architecture.

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [Project Setup](#project-setup)
3. [Database Setup](#database-setup)
4. [Microservices Implementation](#microservices-implementation)
5. [Frontend Implementation](#frontend-implementation)
6. [Testing Strategy](#testing-strategy)
7. [Deployment](#deployment)

---

## Prerequisites

### Required Tools
```bash
Node.js: >= 20.x LTS
npm or yarn: Latest version
Docker: >= 24.x (for containerization)
PostgreSQL: 15+ (via Supabase)
Redis: 7+ (for caching and queues)
Git: For version control
```

### Required Accounts
- Supabase account (for database)
- SendGrid account (for emails)
- Twilio account (for SMS)
- Cloud provider account (AWS/Vercel/DigitalOcean)

---

## Project Setup

### 1. Create Project Structure

```bash
# Create main project directory
mkdir payroll-system
cd payroll-system

# Create microservices directories
mkdir -p services/{api-gateway,tenant-service,user-service,employee-service,payroll-service,india-engine,uae-engine,singapore-engine,attendance-service,leave-service,reporting-service,notification-service,audit-service}

# Create frontend directory
mkdir frontend

# Create shared utilities
mkdir shared
```

### 2. Initialize Shared Package

```bash
cd shared
npm init -y
```

Create `shared/package.json`:
```json
{
  "name": "@payroll/shared",
  "version": "1.0.0",
  "main": "dist/index.js",
  "types": "dist/index.d.ts",
  "scripts": {
    "build": "tsc",
    "watch": "tsc --watch"
  },
  "dependencies": {
    "zod": "^3.22.4"
  },
  "devDependencies": {
    "typescript": "^5.3.3"
  }
}
```

Create `shared/tsconfig.json`:
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "commonjs",
    "declaration": true,
    "outDir": "./dist",
    "strict": true,
    "esModuleInterop": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}
```

Create `shared/src/types/index.ts`:
```typescript
// Shared types across all services
export interface Tenant {
  id: string;
  name: string;
  country: 'india' | 'uae' | 'singapore';
  currency: 'INR' | 'AED' | 'SGD';
  language: 'en' | 'ar';
}

export interface Employee {
  id: string;
  tenantId: string;
  employeeCode: string;
  firstName: string;
  lastName: string;
  email: string;
  country: string;
  status: 'active' | 'inactive' | 'terminated';
}

export interface PayrollRun {
  id: string;
  tenantId: string;
  month: number;
  year: number;
  country: string;
  status: 'draft' | 'processing' | 'completed' | 'approved';
  totalEmployees: number;
  totalGross: number;
  totalNet: number;
}

export interface AuthPayload {
  userId: string;
  tenantId: string;
  role: string;
  country: string;
}
```

### 3. Create Docker Compose for Development

Create `docker-compose.yml` in root:
```yaml
version: '3.8'

services:
  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data

  api-gateway:
    build: ./services/api-gateway
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=development
      - REDIS_URL=redis://redis:6379
    depends_on:
      - redis

  tenant-service:
    build: ./services/tenant-service
    ports:
      - "3001:3001"
    environment:
      - NODE_ENV=development
      - DATABASE_URL=${SUPABASE_DB_URL}
      - REDIS_URL=redis://redis:6379

  employee-service:
    build: ./services/employee-service
    ports:
      - "3002:3002"
    environment:
      - NODE_ENV=development
      - DATABASE_URL=${SUPABASE_DB_URL}

  payroll-service:
    build: ./services/payroll-service
    ports:
      - "3003:3003"
    environment:
      - NODE_ENV=development
      - DATABASE_URL=${SUPABASE_DB_URL}
      - REDIS_URL=redis://redis:6379

  india-engine:
    build: ./services/india-engine
    ports:
      - "3004:3004"

  uae-engine:
    build: ./services/uae-engine
    ports:
      - "3005:3005"

  singapore-engine:
    build: ./services/singapore-engine
    ports:
      - "3006:3006"

volumes:
  redis_data:
```

---

## Database Setup

### 1. Supabase Configuration

Create account at [https://supabase.com](https://supabase.com) and create a new project.

### 2. Environment Variables

Create `.env` file in root:
```env
# Supabase
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
SUPABASE_DB_URL=postgresql://postgres:[password]@[host]:[port]/postgres

# JWT
JWT_SECRET=your_jwt_secret

# Redis
REDIS_URL=redis://localhost:6379

# SendGrid
SENDGRID_API_KEY=your_sendgrid_key

# Twilio
TWILIO_ACCOUNT_SID=your_twilio_sid
TWILIO_AUTH_TOKEN=your_twilio_token

# Frontend
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_anon_key
VITE_API_GATEWAY_URL=http://localhost:3000
```

### 3. Run Database Migrations

Create `supabase/migrations/001_initial_schema.sql`:
```sql
-- See COMPONENT_BREAKDOWN.md for complete schema
-- Run: supabase db push
```

---

## Microservices Implementation

### API Gateway Service

#### Initialize Project
```bash
cd services/api-gateway
npm init -y
npm install express cors helmet morgan dotenv http-proxy-middleware
npm install -D @types/express @types/cors @types/morgan typescript ts-node nodemon
```

#### Create `src/index.ts`:
```typescript
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { createProxyMiddleware } from 'http-proxy-middleware';
import { authMiddleware } from './middleware/auth.middleware';
import { rateLimitMiddleware } from './middleware/rateLimit.middleware';

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(helmet());
app.use(cors());
app.use(morgan('combined'));
app.use(express.json());
app.use(rateLimitMiddleware);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'api-gateway' });
});

// Protected routes
app.use('/api/v1/tenants', authMiddleware, createProxyMiddleware({
  target: 'http://tenant-service:3001',
  changeOrigin: true,
}));

app.use('/api/v1/employees', authMiddleware, createProxyMiddleware({
  target: 'http://employee-service:3002',
  changeOrigin: true,
}));

app.use('/api/v1/payroll', authMiddleware, createProxyMiddleware({
  target: 'http://payroll-service:3003',
  changeOrigin: true,
}));

app.listen(PORT, () => {
  console.log(`API Gateway running on port ${PORT}`);
});
```

#### Create `src/middleware/auth.middleware.ts`:
```typescript
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export interface AuthRequest extends Request {
  user?: {
    userId: string;
    tenantId: string;
    role: string;
  };
}

export const authMiddleware = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any;
    req.user = {
      userId: decoded.sub,
      tenantId: decoded.tenant_id,
      role: decoded.role,
    };

    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid token' });
  }
};
```

#### Create `Dockerfile`:
```dockerfile
FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

EXPOSE 3000

CMD ["node", "dist/index.js"]
```

### Employee Service Implementation

#### Initialize Project
```bash
cd services/employee-service
npm init -y
npm install express @supabase/supabase-js zod
npm install -D typescript @types/express ts-node nodemon
```

#### Create `src/index.ts`:
```typescript
import express from 'express';
import { employeeRoutes } from './routes/employee.routes';

const app = express();
const PORT = process.env.PORT || 3002;

app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'employee-service' });
});

app.use('/api/v1/employees', employeeRoutes);

app.listen(PORT, () => {
  console.log(`Employee service running on port ${PORT}`);
});
```

#### Create `src/routes/employee.routes.ts`:
```typescript
import { Router } from 'express';
import { EmployeeController } from '../controllers/employee.controller';

const router = Router();
const controller = new EmployeeController();

router.get('/', controller.list);
router.post('/', controller.create);
router.get('/:id', controller.getById);
router.put('/:id', controller.update);
router.delete('/:id', controller.delete);

export { router as employeeRoutes };
```

#### Create `src/controllers/employee.controller.ts`:
```typescript
import { Request, Response } from 'express';
import { EmployeeService } from '../services/employee.service';

export class EmployeeController {
  private service: EmployeeService;

  constructor() {
    this.service = new EmployeeService();
  }

  list = async (req: Request, res: Response) => {
    try {
      const tenantId = req.headers['x-tenant-id'] as string;
      const employees = await this.service.findAll(tenantId);
      res.json(employees);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch employees' });
    }
  };

  create = async (req: Request, res: Response) => {
    try {
      const tenantId = req.headers['x-tenant-id'] as string;
      const employee = await this.service.create(tenantId, req.body);
      res.status(201).json(employee);
    } catch (error) {
      res.status(500).json({ error: 'Failed to create employee' });
    }
  };

  getById = async (req: Request, res: Response) => {
    try {
      const tenantId = req.headers['x-tenant-id'] as string;
      const employee = await this.service.findById(tenantId, req.params.id);
      if (!employee) {
        return res.status(404).json({ error: 'Employee not found' });
      }
      res.json(employee);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch employee' });
    }
  };

  update = async (req: Request, res: Response) => {
    try {
      const tenantId = req.headers['x-tenant-id'] as string;
      const employee = await this.service.update(
        tenantId,
        req.params.id,
        req.body
      );
      res.json(employee);
    } catch (error) {
      res.status(500).json({ error: 'Failed to update employee' });
    }
  };

  delete = async (req: Request, res: Response) => {
    try {
      const tenantId = req.headers['x-tenant-id'] as string;
      await this.service.delete(tenantId, req.params.id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: 'Failed to delete employee' });
    }
  };
}
```

#### Create `src/services/employee.service.ts`:
```typescript
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export class EmployeeService {
  async findAll(tenantId: string) {
    const { data, error } = await supabase
      .from('employees')
      .select('*')
      .eq('tenant_id', tenantId)
      .eq('status', 'active');

    if (error) throw error;
    return data;
  }

  async findById(tenantId: string, id: string) {
    const { data, error } = await supabase
      .from('employees')
      .select('*')
      .eq('tenant_id', tenantId)
      .eq('id', id)
      .maybeSingle();

    if (error) throw error;
    return data;
  }

  async create(tenantId: string, employee: any) {
    const { data, error } = await supabase
      .from('employees')
      .insert({
        ...employee,
        tenant_id: tenantId,
      })
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async update(tenantId: string, id: string, employee: any) {
    const { data, error } = await supabase
      .from('employees')
      .update(employee)
      .eq('tenant_id', tenantId)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async delete(tenantId: string, id: string) {
    const { error } = await supabase
      .from('employees')
      .update({ status: 'inactive' })
      .eq('tenant_id', tenantId)
      .eq('id', id);

    if (error) throw error;
  }
}
```

### India Payroll Engine Implementation

#### Create `src/services/salary.service.ts`:
```typescript
interface SalaryComponents {
  basic: number;
  hra: number;
  specialAllowance: number;
  grossSalary: number;
}

interface Deductions {
  epfEmployee: number;
  epfEmployer: number;
  esicEmployee: number;
  esicEmployer: number;
  professionalTax: number;
  tds: number;
}

interface PayrollResult {
  components: SalaryComponents;
  deductions: Deductions;
  netSalary: number;
}

export class IndiaSalaryService {
  calculateSalary(ctc: number, state: string): PayrollResult {
    // Calculate basic (40% of CTC)
    const basic = ctc * 0.4;

    // Calculate HRA (50% of basic for metro, 40% for non-metro)
    const hra = basic * 0.5;

    // Special allowance (remaining)
    const specialAllowance = ctc - basic - hra;

    const grossSalary = basic + hra + specialAllowance;

    // Calculate EPF (12% of basic, capped at 15000)
    const epfWage = Math.min(basic, 15000);
    const epfEmployee = epfWage * 0.12;
    const epfEmployer = epfWage * 0.12;

    // Calculate ESIC (if gross < 21000)
    let esicEmployee = 0;
    let esicEmployer = 0;
    if (grossSalary <= 21000) {
      esicEmployee = grossSalary * 0.0075;
      esicEmployer = grossSalary * 0.0325;
    }

    // Professional Tax (state-specific, example for Maharashtra)
    const professionalTax = this.calculateProfessionalTax(grossSalary, state);

    // TDS calculation (simplified)
    const tds = this.calculateTDS(grossSalary * 12);

    const totalDeductions =
      epfEmployee + esicEmployee + professionalTax + tds;

    const netSalary = grossSalary - totalDeductions;

    return {
      components: {
        basic,
        hra,
        specialAllowance,
        grossSalary,
      },
      deductions: {
        epfEmployee,
        epfEmployer,
        esicEmployee,
        esicEmployer,
        professionalTax,
        tds,
      },
      netSalary,
    };
  }

  private calculateProfessionalTax(
    monthlySalary: number,
    state: string
  ): number {
    // Maharashtra PT slabs (example)
    if (state === 'Maharashtra') {
      if (monthlySalary <= 7500) return 0;
      if (monthlySalary <= 10000) return 175;
      return 200;
    }
    return 0;
  }

  private calculateTDS(annualIncome: number): number {
    // Income tax slabs for FY 2023-24 (Old regime)
    const standardDeduction = 50000;
    const taxableIncome = annualIncome - standardDeduction;

    let tax = 0;

    if (taxableIncome <= 250000) {
      tax = 0;
    } else if (taxableIncome <= 500000) {
      tax = (taxableIncome - 250000) * 0.05;
    } else if (taxableIncome <= 1000000) {
      tax = 12500 + (taxableIncome - 500000) * 0.2;
    } else {
      tax = 112500 + (taxableIncome - 1000000) * 0.3;
    }

    // Monthly TDS
    return tax / 12;
  }
}
```

---

## Frontend Implementation

### 1. Initialize React Project

```bash
cd frontend
npm create vite@latest . -- --template react-ts
npm install
```

### 2. Install Dependencies

```bash
npm install @supabase/supabase-js
npm install @reduxjs/toolkit react-redux
npm install react-router-dom
npm install @mui/material @mui/icons-material @emotion/react @emotion/styled
npm install react-hook-form zod @hookform/resolvers
npm install axios
npm install i18next react-i18next
npm install recharts
npm install date-fns
```

### 3. Project Structure

```
frontend/
├── src/
│   ├── app/
│   │   ├── store.ts
│   │   └── rootReducer.ts
│   ├── features/
│   │   ├── auth/
│   │   ├── dashboard/
│   │   ├── employees/
│   │   ├── payroll/
│   │   └── reports/
│   ├── components/
│   │   ├── layout/
│   │   └── ui/
│   ├── hooks/
│   ├── services/
│   ├── utils/
│   ├── i18n/
│   ├── App.tsx
│   └── main.tsx
```

### 4. Setup Supabase Client

Create `src/lib/supabase.ts`:
```typescript
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
```

### 5. Setup Redux Store

Create `src/app/store.ts`:
```typescript
import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import employeeReducer from '../features/employees/employeeSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    employees: employeeReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
```

### 6. Create Auth Feature

Create `src/features/auth/authSlice.ts`:
```typescript
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { supabase } from '../../lib/supabase';

interface AuthState {
  user: any | null;
  loading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  loading: false,
  error: null,
};

export const login = createAsyncThunk(
  'auth/login',
  async ({ email, password }: { email: string; password: string }) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw error;
    return data.user;
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout: (state) => {
      state.user = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Login failed';
      });
  },
});

export const { logout } = authSlice.actions;
export default authSlice.reducer;
```

### 7. Create Login Component

Create `src/features/auth/Login.tsx`:
```typescript
import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { login } from './authSlice';
import { AppDispatch } from '../../app/store';

export const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const dispatch = useDispatch<AppDispatch>();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await dispatch(login({ email, password }));
  };

  return (
    <div className="login-container">
      <form onSubmit={handleSubmit}>
        <h2>Login</h2>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button type="submit">Login</button>
      </form>
    </div>
  );
};
```

---

## Testing Strategy

### 1. Unit Testing

```bash
npm install -D jest @types/jest ts-jest supertest @types/supertest
```

Create `jest.config.js`:
```javascript
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/src'],
  testMatch: ['**/__tests__/**/*.test.ts'],
};
```

Example test: `src/__tests__/employee.service.test.ts`:
```typescript
import { EmployeeService } from '../services/employee.service';

describe('EmployeeService', () => {
  let service: EmployeeService;

  beforeEach(() => {
    service = new EmployeeService();
  });

  it('should create an employee', async () => {
    const employee = {
      firstName: 'John',
      lastName: 'Doe',
      email: 'john@example.com',
    };

    const result = await service.create('tenant-1', employee);
    expect(result).toHaveProperty('id');
  });
});
```

### 2. Integration Testing

Test API endpoints with Supertest:
```typescript
import request from 'supertest';
import app from '../app';

describe('Employee API', () => {
  it('GET /api/v1/employees', async () => {
    const response = await request(app)
      .get('/api/v1/employees')
      .set('Authorization', 'Bearer token')
      .expect(200);

    expect(Array.isArray(response.body)).toBe(true);
  });
});
```

### 3. E2E Testing

Use Cypress or Playwright for frontend testing.

---

## Deployment

### 1. Build Docker Images

```bash
# Build all services
docker-compose build

# Or build individually
cd services/api-gateway
docker build -t payroll/api-gateway .
```

### 2. Deploy to Cloud

#### Option A: AWS ECS

1. Push images to ECR
2. Create ECS cluster
3. Create task definitions
4. Create services
5. Setup Application Load Balancer

#### Option B: Vercel

```bash
cd frontend
vercel deploy --prod
```

For backend:
```bash
cd services/api-gateway
vercel deploy --prod
```

#### Option C: Kubernetes

Create `k8s/deployment.yaml`:
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api-gateway
spec:
  replicas: 3
  selector:
    matchLabels:
      app: api-gateway
  template:
    metadata:
      labels:
        app: api-gateway
    spec:
      containers:
        - name: api-gateway
          image: payroll/api-gateway:latest
          ports:
            - containerPort: 3000
          env:
            - name: NODE_ENV
              value: production
```

### 3. Setup CI/CD with GitHub Actions

Create `.github/workflows/deploy.yml`:
```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v3

      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '20'

      - name: Install dependencies
        run: npm ci

      - name: Run tests
        run: npm test

      - name: Build
        run: npm run build

      - name: Deploy to production
        run: npm run deploy
```

---

## Monitoring and Maintenance

### 1. Setup Prometheus

Create `prometheus.yml`:
```yaml
global:
  scrape_interval: 15s

scrape_configs:
  - job_name: 'api-gateway'
    static_configs:
      - targets: ['api-gateway:3000']

  - job_name: 'employee-service'
    static_configs:
      - targets: ['employee-service:3002']
```

### 2. Setup Grafana Dashboards

Import pre-built dashboards or create custom ones for:
- API response times
- Error rates
- Database query performance
- Queue status

### 3. Setup Alerts

Configure alerts for:
- High error rates
- Slow response times
- Database connection issues
- Queue backlog

---

## Next Steps

1. **Phase 1**: Implement core services (API Gateway, Employee, Auth)
2. **Phase 2**: Implement payroll engines (India, UAE, Singapore)
3. **Phase 3**: Build frontend with core features
4. **Phase 4**: Add attendance and leave modules
5. **Phase 5**: Implement reporting and analytics
6. **Phase 6**: Integration with external services
7. **Phase 7**: Security audit and optimization
8. **Phase 8**: Load testing and performance tuning
9. **Phase 9**: Documentation and training
10. **Phase 10**: Production deployment

---

## Troubleshooting

### Common Issues

1. **Database Connection Errors**
   - Check Supabase credentials
   - Verify network connectivity
   - Check connection pool settings

2. **JWT Token Issues**
   - Verify JWT_SECRET is set
   - Check token expiration
   - Validate token format

3. **CORS Errors**
   - Configure CORS in API Gateway
   - Add allowed origins
   - Check preflight requests

4. **Service Communication**
   - Verify service URLs
   - Check Docker network
   - Review proxy configuration

---

## Resources

- [Supabase Documentation](https://supabase.com/docs)
- [Express.js Guide](https://expressjs.com)
- [React Documentation](https://react.dev)
- [Docker Documentation](https://docs.docker.com)
- [TypeScript Handbook](https://www.typescriptlang.org/docs)

---

This implementation guide provides a solid foundation for building the multi-tenant payroll system. Follow the steps sequentially and adapt as needed for your specific requirements.
