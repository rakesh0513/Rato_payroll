# Component Breakdown - Multi-Tenant Payroll System

## Table of Contents
1. [Frontend Components](#frontend-components)
2. [Backend Microservices](#backend-microservices)
3. [Database Structure](#database-structure)
4. [API Endpoints](#api-endpoints)
5. [Integration Points](#integration-points)

---

## Frontend Components

### 1. Authentication Module

#### Components
```
/src/features/auth/
├── Login.tsx
├── Register.tsx
├── ForgotPassword.tsx
├── ResetPassword.tsx
├── AuthContext.tsx
└── authSlice.ts (Redux)
```

#### Responsibilities
- User login/logout
- JWT token management
- Session persistence
- Multi-tenant context initialization
- Language selection at login

#### Key Features
- Remember me functionality
- Multi-language login forms
- Tenant subdomain detection
- SSO integration ready

---

### 2. Dashboard Module

#### Components
```
/src/features/dashboard/
├── Dashboard.tsx
├── components/
│   ├── StatCard.tsx
│   ├── PayrollSummary.tsx
│   ├── EmployeeChart.tsx
│   ├── RecentActivities.tsx
│   └── QuickActions.tsx
└── dashboardSlice.ts
```

#### Responsibilities
- Overview of key metrics
- Quick access to common actions
- Real-time notifications
- Country-specific insights

#### Key Metrics
- Total employees
- Current month payroll status
- Pending approvals
- Compliance alerts
- System health

---

### 3. Employee Management Module

#### Components
```
/src/features/employees/
├── EmployeeList.tsx
├── EmployeeForm.tsx
├── EmployeeDetails.tsx
├── EmployeeBulkUpload.tsx
├── components/
│   ├── EmployeeCard.tsx
│   ├── EmployeeFilters.tsx
│   ├── DocumentManager.tsx
│   └── SalaryStructure.tsx
└── employeeSlice.ts
```

#### Responsibilities
- CRUD operations for employees
- Department and designation management
- Document upload/management
- Bulk employee import
- Salary structure assignment

#### Features
- Advanced search and filters
- Export to Excel
- Profile picture upload
- Employee status tracking
- Country-specific fields (PF number, NRIC, etc.)

---

### 4. Payroll Management Module

#### Components
```
/src/features/payroll/
├── PayrollRuns.tsx
├── PayrollRunDetails.tsx
├── CreatePayrollRun.tsx
├── PayrollApproval.tsx
├── Payslips.tsx
├── components/
│   ├── SalaryCalculator.tsx
│   ├── DeductionManager.tsx
│   ├── PayrollFilters.tsx
│   ├── PayslipGenerator.tsx
│   └── BankFileGenerator.tsx
└── payrollSlice.ts
```

#### Responsibilities
- Initiate payroll runs
- Review and approve payroll
- Generate payslips
- Handle payroll corrections
- Generate bank payment files

#### Country-Specific Features
- India: EPF/ESIC/PT calculations
- UAE: WPS file generation
- Singapore: CPF calculations

---

### 5. Attendance Module

#### Components
```
/src/features/attendance/
├── AttendanceList.tsx
├── AttendanceUpload.tsx
├── AttendanceReport.tsx
├── BiometricSync.tsx
├── components/
│   ├── AttendanceCalendar.tsx
│   ├── OvertimeManager.tsx
│   └── ShiftManager.tsx
└── attendanceSlice.ts
```

#### Responsibilities
- Manual attendance marking
- Bulk attendance upload
- Overtime tracking
- Shift management
- Integration with biometric devices

---

### 6. Leave Management Module

#### Components
```
/src/features/leaves/
├── LeaveList.tsx
├── LeaveRequest.tsx
├── LeaveApproval.tsx
├── LeaveBalance.tsx
├── LeavePolicies.tsx
├── components/
│   ├── LeaveCalendar.tsx
│   ├── LeaveTypeManager.tsx
│   └── ApprovalWorkflow.tsx
└── leaveSlice.ts
```

#### Responsibilities
- Leave request submission
- Approval workflows
- Leave balance tracking
- Leave policy configuration
- Calendar integration

---

### 7. Reports Module

#### Components
```
/src/features/reports/
├── ReportsList.tsx
├── ReportBuilder.tsx
├── ScheduledReports.tsx
├── components/
│   ├── PayrollReport.tsx
│   ├── TaxReport.tsx
│   ├── ComplianceReport.tsx
│   ├── AttendanceReport.tsx
│   └── CustomReport.tsx
└── reportsSlice.ts
```

#### Responsibilities
- Pre-built report templates
- Custom report builder
- Export to Excel/PDF
- Scheduled report generation
- Email report delivery

#### Report Types
- Payroll summary
- Tax reports (Form 16, IR8A)
- EPF/ESIC returns
- Bank payment files
- Attendance reports
- Leave reports
- Audit reports

---

### 8. Settings Module

#### Components
```
/src/features/settings/
├── TenantSettings.tsx
├── UserManagement.tsx
├── RolePermissions.tsx
├── PayrollConfiguration.tsx
├── TaxRules.tsx
├── IntegrationSettings.tsx
├── components/
│   ├── CountrySettings.tsx
│   ├── CurrencySettings.tsx
│   ├── EmailTemplates.tsx
│   └── AuditLogs.tsx
└── settingsSlice.ts
```

#### Responsibilities
- Tenant configuration
- User and role management
- Payroll settings
- Tax rule configuration
- Integration setup
- Email template customization

---

### 9. Shared Components

#### Components
```
/src/components/
├── Layout/
│   ├── Header.tsx
│   ├── Sidebar.tsx
│   ├── Footer.tsx
│   └── Breadcrumb.tsx
├── UI/
│   ├── Button.tsx
│   ├── Input.tsx
│   ├── Select.tsx
│   ├── Modal.tsx
│   ├── Table.tsx
│   ├── Card.tsx
│   ├── Loader.tsx
│   └── Notification.tsx
├── Forms/
│   ├── FormInput.tsx
│   ├── FormSelect.tsx
│   ├── DatePicker.tsx
│   ├── CurrencyInput.tsx
│   └── FileUpload.tsx
└── Charts/
    ├── LineChart.tsx
    ├── BarChart.tsx
    ├── PieChart.tsx
    └── AreaChart.tsx
```

---

### 10. Internationalization (i18n)

#### Structure
```
/src/i18n/
├── config.ts
├── locales/
│   ├── en/
│   │   ├── common.json
│   │   ├── auth.json
│   │   ├── employee.json
│   │   ├── payroll.json
│   │   └── reports.json
│   └── ar/
│       ├── common.json
│       ├── auth.json
│       ├── employee.json
│       ├── payroll.json
│       └── reports.json
└── utils/
    ├── formatCurrency.ts
    ├── formatDate.ts
    └── formatNumber.ts
```

#### Features
- Language switching
- RTL support for Arabic
- Currency formatting per locale
- Date/time localization
- Number formatting

---

## Backend Microservices

### 1. API Gateway Service

#### Responsibilities
- Single entry point for all API requests
- Request routing to microservices
- Authentication validation
- Rate limiting
- Request/response logging
- CORS handling

#### Technology Stack
```javascript
- Express.js
- express-rate-limit
- helmet (security)
- cors
- morgan (logging)
- http-proxy-middleware
```

#### Structure
```
/api-gateway/
├── src/
│   ├── index.ts
│   ├── routes/
│   │   └── index.ts
│   ├── middleware/
│   │   ├── auth.middleware.ts
│   │   ├── rateLimit.middleware.ts
│   │   ├── tenant.middleware.ts
│   │   └── logger.middleware.ts
│   ├── config/
│   │   └── services.config.ts
│   └── utils/
│       └── proxy.util.ts
├── package.json
└── Dockerfile
```

#### Key Endpoints
```
/api/v1/auth/*        -> Auth Service
/api/v1/tenants/*     -> Tenant Service
/api/v1/employees/*   -> Employee Service
/api/v1/payroll/*     -> Payroll Service
/api/v1/attendance/*  -> Attendance Service
/api/v1/leaves/*      -> Leave Service
/api/v1/reports/*     -> Report Service
```

---

### 2. Tenant Management Service

#### Responsibilities
- Tenant onboarding
- Subscription management
- Tenant configuration
- Feature flags
- Usage tracking and billing

#### Database Tables
- tenants
- tenant_settings
- subscriptions
- tenant_features
- usage_logs

#### Structure
```
/tenant-service/
├── src/
│   ├── index.ts
│   ├── routes/
│   │   ├── tenant.routes.ts
│   │   └── subscription.routes.ts
│   ├── controllers/
│   │   ├── tenant.controller.ts
│   │   └── subscription.controller.ts
│   ├── services/
│   │   ├── tenant.service.ts
│   │   └── subscription.service.ts
│   ├── models/
│   │   └── tenant.model.ts
│   ├── middleware/
│   │   └── validation.middleware.ts
│   └── utils/
│       └── supabase.util.ts
├── package.json
└── Dockerfile
```

#### Key APIs
```
POST   /api/v1/tenants                 - Create tenant
GET    /api/v1/tenants/:id             - Get tenant details
PUT    /api/v1/tenants/:id             - Update tenant
DELETE /api/v1/tenants/:id             - Deactivate tenant
GET    /api/v1/tenants/:id/usage       - Get usage statistics
POST   /api/v1/tenants/:id/features    - Enable/disable features
```

---

### 3. User Management Service

#### Responsibilities
- User authentication (via Supabase Auth)
- User profile management
- Role and permission management
- Password reset
- Session management

#### Database Tables
- users (synced with auth.users)
- roles
- permissions
- user_roles

#### Structure
```
/user-service/
├── src/
│   ├── index.ts
│   ├── routes/
│   │   ├── auth.routes.ts
│   │   ├── user.routes.ts
│   │   └── role.routes.ts
│   ├── controllers/
│   │   ├── auth.controller.ts
│   │   ├── user.controller.ts
│   │   └── role.controller.ts
│   ├── services/
│   │   ├── auth.service.ts
│   │   ├── user.service.ts
│   │   └── role.service.ts
│   ├── middleware/
│   │   ├── auth.middleware.ts
│   │   └── rbac.middleware.ts
│   └── utils/
│       └── supabase.util.ts
├── package.json
└── Dockerfile
```

#### Key APIs
```
POST   /api/v1/auth/login              - User login
POST   /api/v1/auth/logout             - User logout
POST   /api/v1/auth/refresh            - Refresh token
POST   /api/v1/auth/forgot-password    - Forgot password
POST   /api/v1/auth/reset-password     - Reset password
GET    /api/v1/users                   - List users
POST   /api/v1/users                   - Create user
PUT    /api/v1/users/:id               - Update user
DELETE /api/v1/users/:id               - Delete user
GET    /api/v1/roles                   - List roles
POST   /api/v1/users/:id/roles         - Assign role
```

---

### 4. Employee Service

#### Responsibilities
- Employee CRUD operations
- Department management
- Designation management
- Employee document management
- Bulk employee import

#### Database Tables
- employees
- departments
- designations
- employee_documents
- employment_history

#### Structure
```
/employee-service/
├── src/
│   ├── index.ts
│   ├── routes/
│   │   ├── employee.routes.ts
│   │   ├── department.routes.ts
│   │   └── document.routes.ts
│   ├── controllers/
│   │   ├── employee.controller.ts
│   │   ├── department.controller.ts
│   │   └── document.controller.ts
│   ├── services/
│   │   ├── employee.service.ts
│   │   ├── department.service.ts
│   │   └── document.service.ts
│   ├── validators/
│   │   └── employee.validator.ts
│   └── utils/
│       ├── excel.util.ts
│       └── supabase.util.ts
├── package.json
└── Dockerfile
```

#### Key APIs
```
GET    /api/v1/employees               - List employees
POST   /api/v1/employees               - Create employee
GET    /api/v1/employees/:id           - Get employee
PUT    /api/v1/employees/:id           - Update employee
DELETE /api/v1/employees/:id           - Delete employee
POST   /api/v1/employees/bulk-import   - Bulk import
GET    /api/v1/employees/:id/documents - Get documents
POST   /api/v1/employees/:id/documents - Upload document
GET    /api/v1/departments             - List departments
POST   /api/v1/departments             - Create department
```

---

### 5. Payroll Orchestration Service

#### Responsibilities
- Coordinate payroll runs
- Route to country-specific engines
- Aggregate payroll results
- Schedule automated payroll runs
- Payroll approval workflow

#### Database Tables
- payroll_runs
- payroll_records
- payroll_approvals

#### Structure
```
/payroll-service/
├── src/
│   ├── index.ts
│   ├── routes/
│   │   └── payroll.routes.ts
│   ├── controllers/
│   │   └── payroll.controller.ts
│   ├── services/
│   │   ├── payroll.service.ts
│   │   └── orchestrator.service.ts
│   ├── queues/
│   │   └── payroll.queue.ts
│   ├── workers/
│   │   └── payroll.worker.ts
│   └── utils/
│       ├── countryRouter.util.ts
│       └── supabase.util.ts
├── package.json
└── Dockerfile
```

#### Key APIs
```
POST   /api/v1/payroll/runs            - Create payroll run
GET    /api/v1/payroll/runs            - List payroll runs
GET    /api/v1/payroll/runs/:id        - Get payroll run
POST   /api/v1/payroll/runs/:id/process - Process payroll
POST   /api/v1/payroll/runs/:id/approve - Approve payroll
GET    /api/v1/payroll/records         - List payroll records
GET    /api/v1/payroll/records/:id     - Get payroll record
PUT    /api/v1/payroll/records/:id     - Update payroll record
```

---

### 6. India Payroll Engine

#### Responsibilities
- India salary calculations
- EPF calculations (12% + 12%)
- ESIC calculations (0.75% + 3.25%)
- Professional Tax calculation
- TDS (income tax) calculation
- Gratuity calculation
- Form 16 generation
- EPF/ESIC return files

#### Database Tables
- india_tax_slabs
- india_professional_tax_slabs
- india_hra_rules

#### Structure
```
/india-payroll-engine/
├── src/
│   ├── index.ts
│   ├── routes/
│   │   └── india.routes.ts
│   ├── controllers/
│   │   └── calculation.controller.ts
│   ├── services/
│   │   ├── salary.service.ts
│   │   ├── epf.service.ts
│   │   ├── esic.service.ts
│   │   ├── pt.service.ts
│   │   ├── tds.service.ts
│   │   └── gratuity.service.ts
│   ├── calculators/
│   │   ├── basic.calculator.ts
│   │   ├── hra.calculator.ts
│   │   ├── tax.calculator.ts
│   │   └── deduction.calculator.ts
│   ├── generators/
│   │   ├── form16.generator.ts
│   │   ├── epfReturn.generator.ts
│   │   └── esicReturn.generator.ts
│   └── utils/
│       └── taxRules.util.ts
├── package.json
└── Dockerfile
```

#### Calculation Flow
```
1. Fetch employee salary structure
2. Calculate gross components:
   - Basic salary
   - HRA (house rent allowance)
   - DA (dearness allowance)
   - Special allowance
   - Other allowances
3. Calculate deductions:
   - EPF employee contribution (12% of basic)
   - ESIC employee contribution (0.75% if applicable)
   - Professional Tax (state-based)
   - TDS (based on tax slabs)
4. Calculate employer contributions:
   - EPF employer (12% of basic)
   - ESIC employer (3.25% if applicable)
5. Calculate net salary
6. Generate payslip
```

#### Key APIs
```
POST   /api/v1/india/calculate         - Calculate salary
POST   /api/v1/india/bulk-calculate    - Bulk calculation
GET    /api/v1/india/tax-slabs         - Get tax slabs
POST   /api/v1/india/form16/:id        - Generate Form 16
POST   /api/v1/india/epf-return        - Generate EPF return
POST   /api/v1/india/esic-return       - Generate ESIC return
```

---

### 7. UAE Payroll Engine

#### Responsibilities
- UAE salary calculations
- End of service gratuity calculation
- WPS (Wage Protection System) file generation
- Leave salary calculation
- Overtime calculations

#### Database Tables
- uae_gratuity_rules
- uae_wps_templates

#### Structure
```
/uae-payroll-engine/
├── src/
│   ├── index.ts
│   ├── routes/
│   │   └── uae.routes.ts
│   ├── controllers/
│   │   └── calculation.controller.ts
│   ├── services/
│   │   ├── salary.service.ts
│   │   ├── gratuity.service.ts
│   │   ├── wps.service.ts
│   │   └── leave.service.ts
│   ├── calculators/
│   │   ├── basic.calculator.ts
│   │   ├── gratuity.calculator.ts
│   │   └── overtime.calculator.ts
│   ├── generators/
│   │   └── wps.generator.ts
│   └── utils/
│       └── dateCalculations.util.ts
├── package.json
└── Dockerfile
```

#### Gratuity Calculation Logic
```javascript
function calculateGratuity(employee, endDate) {
  const yearsOfService = calculateYears(employee.dateOfJoining, endDate);
  const lastBasicSalary = employee.basicSalary;

  let gratuity = 0;

  if (yearsOfService < 1) {
    return 0; // No gratuity for less than 1 year
  }

  // First 5 years: 21 days per year
  const firstFiveYears = Math.min(yearsOfService, 5);
  gratuity += (lastBasicSalary / 30) * 21 * firstFiveYears;

  // After 5 years: 30 days per year
  if (yearsOfService > 5) {
    const remainingYears = yearsOfService - 5;
    gratuity += (lastBasicSalary / 30) * 30 * remainingYears;
  }

  // Cap at 2 years salary
  const maxGratuity = lastBasicSalary * 24;
  gratuity = Math.min(gratuity, maxGratuity);

  return gratuity;
}
```

#### Key APIs
```
POST   /api/v1/uae/calculate           - Calculate salary
POST   /api/v1/uae/bulk-calculate      - Bulk calculation
POST   /api/v1/uae/gratuity/:id        - Calculate gratuity
POST   /api/v1/uae/wps-file            - Generate WPS file
GET    /api/v1/uae/leave-salary/:id    - Calculate leave salary
```

---

### 8. Singapore Payroll Engine

#### Responsibilities
- Singapore salary calculations
- CPF (Central Provident Fund) calculations
- SDL (Skills Development Levy) calculation
- Foreign Worker Levy calculation
- IR8A form generation
- AWS (Annual Wage Supplement) calculation

#### Database Tables
- singapore_cpf_rates
- singapore_sdl_rates
- singapore_foreign_worker_levy

#### Structure
```
/singapore-payroll-engine/
├── src/
│   ├── index.ts
│   ├── routes/
│   │   └── singapore.routes.ts
│   ├── controllers/
│   │   └── calculation.controller.ts
│   ├── services/
│   │   ├── salary.service.ts
│   │   ├── cpf.service.ts
│   │   ├── sdl.service.ts
│   │   └── levy.service.ts
│   ├── calculators/
│   │   ├── basic.calculator.ts
│   │   ├── cpf.calculator.ts
│   │   └── tax.calculator.ts
│   ├── generators/
│   │   └── ir8a.generator.ts
│   └── utils/
│       └── cpfRates.util.ts
├── package.json
└── Dockerfile
```

#### CPF Calculation Logic
```javascript
function calculateCPF(employee, grossSalary) {
  const age = calculateAge(employee.dateOfBirth);
  const citizenship = employee.citizenship;

  // Different rates based on age and citizenship
  let employeeRate, employerRate;

  if (citizenship === 'CITIZEN' || citizenship === 'PR') {
    if (age <= 55) {
      employeeRate = 0.20; // 20%
      employerRate = 0.17; // 17%
    } else if (age <= 60) {
      employeeRate = 0.13;
      employerRate = 0.11;
    } else if (age <= 65) {
      employeeRate = 0.075;
      employerRate = 0.085;
    } else {
      employeeRate = 0.05;
      employerRate = 0.075;
    }
  } else {
    // No CPF for foreigners
    return { employee: 0, employer: 0 };
  }

  // Calculate based on ordinary wages (capped at $6,000)
  const ordinaryWage = Math.min(grossSalary, 6000);

  return {
    employee: ordinaryWage * employeeRate,
    employer: ordinaryWage * employerRate
  };
}
```

#### Key APIs
```
POST   /api/v1/singapore/calculate     - Calculate salary
POST   /api/v1/singapore/bulk-calculate - Bulk calculation
GET    /api/v1/singapore/cpf-rates     - Get CPF rates
POST   /api/v1/singapore/ir8a/:id      - Generate IR8A
POST   /api/v1/singapore/cpf-submission - Generate CPF submission file
```

---

### 9. Attendance Service

#### Responsibilities
- Attendance recording (check in/out)
- Attendance tracking and reporting
- Overtime calculation
- Shift management
- Integration with biometric devices

#### Database Tables
- attendance_records
- shifts
- shift_assignments
- overtime_requests

#### Structure
```
/attendance-service/
├── src/
│   ├── index.ts
│   ├── routes/
│   │   └── attendance.routes.ts
│   ├── controllers/
│   │   └── attendance.controller.ts
│   ├── services/
│   │   ├── attendance.service.ts
│   │   ├── shift.service.ts
│   │   └── overtime.service.ts
│   ├── integrations/
│   │   └── biometric.integration.ts
│   └── utils/
│       └── timeCalculation.util.ts
├── package.json
└── Dockerfile
```

#### Key APIs
```
POST   /api/v1/attendance/check-in     - Check in
POST   /api/v1/attendance/check-out    - Check out
GET    /api/v1/attendance              - List attendance
POST   /api/v1/attendance/bulk-upload  - Bulk upload
GET    /api/v1/attendance/report       - Generate report
POST   /api/v1/shifts                  - Create shift
GET    /api/v1/shifts                  - List shifts
POST   /api/v1/overtime                - Request overtime
```

---

### 10. Leave Management Service

#### Responsibilities
- Leave request submission
- Leave approval workflow
- Leave balance calculation
- Leave policy management
- Leave encashment calculation

#### Database Tables
- leave_requests
- leave_balances
- leave_policies
- leave_types

#### Structure
```
/leave-service/
├── src/
│   ├── index.ts
│   ├── routes/
│   │   └── leave.routes.ts
│   ├── controllers/
│   │   └── leave.controller.ts
│   ├── services/
│   │   ├── leave.service.ts
│   │   ├── balance.service.ts
│   │   └── policy.service.ts
│   ├── workflows/
│   │   └── approval.workflow.ts
│   └── utils/
│       └── dateCalculation.util.ts
├── package.json
└── Dockerfile
```

#### Key APIs
```
POST   /api/v1/leaves                  - Create leave request
GET    /api/v1/leaves                  - List leave requests
PUT    /api/v1/leaves/:id/approve      - Approve leave
PUT    /api/v1/leaves/:id/reject       - Reject leave
GET    /api/v1/leaves/balance/:employeeId - Get leave balance
POST   /api/v1/leave-policies          - Create leave policy
GET    /api/v1/leave-types             - List leave types
```

---

### 11. Reporting Service

#### Responsibilities
- Generate payroll reports
- Generate statutory reports
- Custom report builder
- Export to Excel/PDF
- Scheduled report generation

#### Database Tables
- report_templates
- scheduled_reports
- report_history

#### Structure
```
/reporting-service/
├── src/
│   ├── index.ts
│   ├── routes/
│   │   └── report.routes.ts
│   ├── controllers/
│   │   └── report.controller.ts
│   ├── services/
│   │   └── report.service.ts
│   ├── generators/
│   │   ├── excel.generator.ts
│   │   └── pdf.generator.ts
│   ├── templates/
│   │   ├── payrollSummary.template.ts
│   │   ├── taxReport.template.ts
│   │   └── complianceReport.template.ts
│   └── utils/
│       └── chartGeneration.util.ts
├── package.json
└── Dockerfile
```

#### Key APIs
```
GET    /api/v1/reports/templates       - List report templates
POST   /api/v1/reports/generate        - Generate report
POST   /api/v1/reports/schedule        - Schedule report
GET    /api/v1/reports/history         - Report history
GET    /api/v1/reports/export/:id      - Export report
```

---

### 12. Notification Service

#### Responsibilities
- Email notifications
- SMS notifications
- Push notifications (future)
- Payslip distribution
- Alert management

#### Database Tables
- notifications
- notification_templates
- notification_logs

#### Structure
```
/notification-service/
├── src/
│   ├── index.ts
│   ├── routes/
│   │   └── notification.routes.ts
│   ├── controllers/
│   │   └── notification.controller.ts
│   ├── services/
│   │   ├── email.service.ts
│   │   ├── sms.service.ts
│   │   └── template.service.ts
│   ├── providers/
│   │   ├── sendgrid.provider.ts
│   │   └── twilio.provider.ts
│   ├── queues/
│   │   └── notification.queue.ts
│   └── templates/
│       ├── payslip.template.ts
│       ├── leaveApproval.template.ts
│       └── welcome.template.ts
├── package.json
└── Dockerfile
```

#### Key APIs
```
POST   /api/v1/notifications/send      - Send notification
POST   /api/v1/notifications/bulk      - Bulk notifications
GET    /api/v1/notifications           - List notifications
POST   /api/v1/notifications/templates - Create template
GET    /api/v1/notifications/logs      - Notification logs
```

---

### 13. Audit Service

#### Responsibilities
- Activity logging
- Compliance tracking
- Change history
- Security event logging
- Audit report generation

#### Database Tables
- audit_logs

#### Structure
```
/audit-service/
├── src/
│   ├── index.ts
│   ├── routes/
│   │   └── audit.routes.ts
│   ├── controllers/
│   │   └── audit.controller.ts
│   ├── services/
│   │   └── audit.service.ts
│   └── utils/
│       └── logFormatter.util.ts
├── package.json
└── Dockerfile
```

#### Key APIs
```
POST   /api/v1/audit/log               - Create audit log
GET    /api/v1/audit/logs              - List audit logs
GET    /api/v1/audit/logs/:entityId    - Entity audit trail
GET    /api/v1/audit/report            - Generate audit report
```

---

## Database Structure

### Complete Schema Overview

```sql
-- Multi-tenant root table
CREATE TABLE tenants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  domain TEXT UNIQUE,
  country TEXT NOT NULL CHECK (country IN ('india', 'uae', 'singapore')),
  currency TEXT NOT NULL CHECK (currency IN ('INR', 'AED', 'SGD')),
  language TEXT DEFAULT 'en' CHECK (language IN ('en', 'ar')),
  subscription_plan TEXT DEFAULT 'basic',
  subscription_status TEXT DEFAULT 'active' CHECK (subscription_status IN ('active', 'suspended', 'cancelled')),
  max_employees INTEGER DEFAULT 50,
  settings JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Users table (synced with Supabase Auth)
CREATE TABLE users (
  id UUID PRIMARY KEY REFERENCES auth.users(id),
  tenant_id UUID REFERENCES tenants(id) NOT NULL,
  email TEXT UNIQUE NOT NULL,
  first_name TEXT,
  last_name TEXT,
  role TEXT NOT NULL CHECK (role IN ('super_admin', 'admin', 'hr', 'manager', 'employee')),
  language_preference TEXT DEFAULT 'en',
  avatar_url TEXT,
  is_active BOOLEAN DEFAULT true,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Departments
CREATE TABLE departments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID REFERENCES tenants(id) NOT NULL,
  name TEXT NOT NULL,
  code TEXT NOT NULL,
  head_id UUID REFERENCES users(id),
  parent_id UUID REFERENCES departments(id),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(tenant_id, code)
);

-- Designations
CREATE TABLE designations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID REFERENCES tenants(id) NOT NULL,
  title TEXT NOT NULL,
  code TEXT NOT NULL,
  level INTEGER,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(tenant_id, code)
);

-- Employees
CREATE TABLE employees (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID REFERENCES tenants(id) NOT NULL,
  user_id UUID REFERENCES users(id),
  employee_code TEXT NOT NULL,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  date_of_birth DATE,
  gender TEXT CHECK (gender IN ('male', 'female', 'other')),
  country TEXT NOT NULL,
  department_id UUID REFERENCES departments(id),
  designation_id UUID REFERENCES designations(id),
  manager_id UUID REFERENCES employees(id),
  date_of_joining DATE NOT NULL,
  employment_type TEXT CHECK (employment_type IN ('full_time', 'part_time', 'contract', 'intern')),
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'terminated', 'resigned')),
  country_specific_data JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(tenant_id, employee_code)
);

-- Salary Structures
CREATE TABLE salary_structures (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID REFERENCES tenants(id) NOT NULL,
  employee_id UUID REFERENCES employees(id) NOT NULL,
  country TEXT NOT NULL,
  currency TEXT NOT NULL,
  basic_salary DECIMAL(15, 2) NOT NULL,
  allowances JSONB DEFAULT '{}',
  deductions JSONB DEFAULT '{}',
  employer_contributions JSONB DEFAULT '{}',
  ctc DECIMAL(15, 2) NOT NULL,
  effective_from DATE NOT NULL,
  effective_to DATE,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Payroll Runs
CREATE TABLE payroll_runs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID REFERENCES tenants(id) NOT NULL,
  month INTEGER NOT NULL CHECK (month BETWEEN 1 AND 12),
  year INTEGER NOT NULL CHECK (year >= 2020),
  country TEXT NOT NULL,
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'processing', 'completed', 'approved', 'failed')),
  total_employees INTEGER DEFAULT 0,
  total_gross DECIMAL(15, 2) DEFAULT 0,
  total_deductions DECIMAL(15, 2) DEFAULT 0,
  total_net DECIMAL(15, 2) DEFAULT 0,
  currency TEXT NOT NULL,
  processed_by UUID REFERENCES users(id),
  processed_at TIMESTAMPTZ,
  approved_by UUID REFERENCES users(id),
  approved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(tenant_id, month, year, country)
);

-- Payroll Records
CREATE TABLE payroll_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID REFERENCES tenants(id) NOT NULL,
  payroll_run_id UUID REFERENCES payroll_runs(id) NOT NULL,
  employee_id UUID REFERENCES employees(id) NOT NULL,
  gross_salary DECIMAL(15, 2) NOT NULL,
  allowances JSONB DEFAULT '{}',
  deductions JSONB DEFAULT '{}',
  employer_contributions JSONB DEFAULT '{}',
  net_salary DECIMAL(15, 2) NOT NULL,
  currency TEXT NOT NULL,
  country_specific_data JSONB DEFAULT '{}',
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'paid', 'failed')),
  payment_mode TEXT CHECK (payment_mode IN ('bank_transfer', 'cash', 'cheque')),
  payment_date DATE,
  payment_reference TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(tenant_id, payroll_run_id, employee_id)
);

-- Country Tax Rules (generic storage for all countries)
CREATE TABLE country_tax_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  country TEXT NOT NULL,
  rule_type TEXT NOT NULL,
  year INTEGER NOT NULL,
  rule_config JSONB NOT NULL,
  effective_from DATE NOT NULL,
  effective_to DATE,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Attendance Records
CREATE TABLE attendance_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID REFERENCES tenants(id) NOT NULL,
  employee_id UUID REFERENCES employees(id) NOT NULL,
  date DATE NOT NULL,
  check_in TIMESTAMPTZ,
  check_out TIMESTAMPTZ,
  hours_worked DECIMAL(5, 2),
  overtime_hours DECIMAL(5, 2) DEFAULT 0,
  status TEXT NOT NULL CHECK (status IN ('present', 'absent', 'half_day', 'on_leave', 'holiday')),
  remarks TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(tenant_id, employee_id, date)
);

-- Leave Types
CREATE TABLE leave_types (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID REFERENCES tenants(id) NOT NULL,
  name TEXT NOT NULL,
  code TEXT NOT NULL,
  days_per_year DECIMAL(5, 2),
  carry_forward BOOLEAN DEFAULT false,
  max_carry_forward DECIMAL(5, 2),
  encashable BOOLEAN DEFAULT false,
  country_specific BOOLEAN DEFAULT false,
  country TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(tenant_id, code)
);

-- Leave Balances
CREATE TABLE leave_balances (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID REFERENCES tenants(id) NOT NULL,
  employee_id UUID REFERENCES employees(id) NOT NULL,
  leave_type_id UUID REFERENCES leave_types(id) NOT NULL,
  year INTEGER NOT NULL,
  opening_balance DECIMAL(5, 2) DEFAULT 0,
  accrued DECIMAL(5, 2) DEFAULT 0,
  taken DECIMAL(5, 2) DEFAULT 0,
  encashed DECIMAL(5, 2) DEFAULT 0,
  closing_balance DECIMAL(5, 2) DEFAULT 0,
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(tenant_id, employee_id, leave_type_id, year)
);

-- Leave Requests
CREATE TABLE leave_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID REFERENCES tenants(id) NOT NULL,
  employee_id UUID REFERENCES employees(id) NOT NULL,
  leave_type_id UUID REFERENCES leave_types(id) NOT NULL,
  from_date DATE NOT NULL,
  to_date DATE NOT NULL,
  days DECIMAL(5, 2) NOT NULL,
  reason TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'cancelled')),
  approved_by UUID REFERENCES users(id),
  approved_at TIMESTAMPTZ,
  rejection_reason TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Audit Logs
CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID REFERENCES tenants(id) NOT NULL,
  user_id UUID REFERENCES users(id),
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id UUID,
  changes JSONB,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Create indexes for performance
CREATE INDEX idx_employees_tenant ON employees(tenant_id);
CREATE INDEX idx_employees_status ON employees(status);
CREATE INDEX idx_payroll_runs_tenant ON payroll_runs(tenant_id, month, year);
CREATE INDEX idx_payroll_records_tenant ON payroll_records(tenant_id);
CREATE INDEX idx_payroll_records_employee ON payroll_records(employee_id);
CREATE INDEX idx_attendance_tenant_date ON attendance_records(tenant_id, date);
CREATE INDEX idx_leave_requests_employee ON leave_requests(employee_id, status);
CREATE INDEX idx_audit_logs_tenant ON audit_logs(tenant_id, created_at);

-- Enable Row Level Security on all tables
ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE designations ENABLE ROW LEVEL SECURITY;
ALTER TABLE employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE salary_structures ENABLE ROW LEVEL SECURITY;
ALTER TABLE payroll_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE payroll_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE leave_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE leave_balances ENABLE ROW LEVEL SECURITY;
ALTER TABLE leave_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Create RLS policies (example for employees table)
CREATE POLICY "Users can view own tenant employees"
  ON employees FOR SELECT
  TO authenticated
  USING (
    tenant_id IN (
      SELECT tenant_id FROM users WHERE id = auth.uid()
    )
  );

CREATE POLICY "Admins can manage own tenant employees"
  ON employees FOR ALL
  TO authenticated
  USING (
    tenant_id IN (
      SELECT tenant_id FROM users
      WHERE id = auth.uid()
      AND role IN ('super_admin', 'admin', 'hr')
    )
  );
```

---

## API Endpoints Summary

### Base URL Structure
```
https://api.yourdomain.com/api/v1/{resource}
```

### Authentication APIs
```
POST   /api/v1/auth/login
POST   /api/v1/auth/register
POST   /api/v1/auth/logout
POST   /api/v1/auth/refresh
POST   /api/v1/auth/forgot-password
POST   /api/v1/auth/reset-password
GET    /api/v1/auth/me
```

### Tenant APIs
```
POST   /api/v1/tenants
GET    /api/v1/tenants/:id
PUT    /api/v1/tenants/:id
DELETE /api/v1/tenants/:id
GET    /api/v1/tenants/:id/settings
PUT    /api/v1/tenants/:id/settings
```

### Employee APIs
```
GET    /api/v1/employees
POST   /api/v1/employees
GET    /api/v1/employees/:id
PUT    /api/v1/employees/:id
DELETE /api/v1/employees/:id
POST   /api/v1/employees/bulk-import
GET    /api/v1/employees/:id/documents
POST   /api/v1/employees/:id/documents
GET    /api/v1/employees/:id/salary-structure
POST   /api/v1/employees/:id/salary-structure
```

### Payroll APIs
```
GET    /api/v1/payroll/runs
POST   /api/v1/payroll/runs
GET    /api/v1/payroll/runs/:id
POST   /api/v1/payroll/runs/:id/process
POST   /api/v1/payroll/runs/:id/approve
GET    /api/v1/payroll/records
GET    /api/v1/payroll/records/:id
PUT    /api/v1/payroll/records/:id
GET    /api/v1/payroll/:id/payslip
```

### Attendance APIs
```
GET    /api/v1/attendance
POST   /api/v1/attendance/check-in
POST   /api/v1/attendance/check-out
POST   /api/v1/attendance/bulk-upload
GET    /api/v1/attendance/report
```

### Leave APIs
```
GET    /api/v1/leaves
POST   /api/v1/leaves
GET    /api/v1/leaves/:id
PUT    /api/v1/leaves/:id
DELETE /api/v1/leaves/:id
POST   /api/v1/leaves/:id/approve
POST   /api/v1/leaves/:id/reject
GET    /api/v1/leaves/balance/:employeeId
```

### Report APIs
```
GET    /api/v1/reports/templates
POST   /api/v1/reports/generate
GET    /api/v1/reports/:id
GET    /api/v1/reports/:id/download
POST   /api/v1/reports/schedule
```

---

## Integration Points

### 1. Payment Gateway Integration
- **Provider**: Stripe / Razorpay / PayPal
- **Purpose**: Employee salary disbursement
- **Endpoints**:
  - Create payment
  - Verify payment
  - Webhook for payment status

### 2. Email Service Integration
- **Provider**: SendGrid / AWS SES
- **Purpose**: Payslips, notifications, alerts
- **Features**:
  - Template-based emails
  - Attachment support
  - Delivery tracking

### 3. SMS Service Integration
- **Provider**: Twilio / AWS SNS
- **Purpose**: OTP, alerts
- **Features**:
  - Bulk SMS
  - Delivery reports
  - Multi-country support

### 4. Government API Integrations

#### India
- **EPFO API**: EPF submissions
- **ESIC API**: ESIC submissions
- **Income Tax Portal**: TDS submissions

#### UAE
- **WPS (Wage Protection System)**: Mandatory salary submissions
- **MOL Portal**: Labor compliance

#### Singapore
- **CPF Portal**: CPF submissions
- **IRAS**: Tax submissions
- **MOM**: Work permit renewals

### 5. File Storage Integration
- **Provider**: Supabase Storage / AWS S3
- **Purpose**: Document storage, payslips, reports
- **Features**:
  - Secure file upload
  - Access control
  - Versioning

### 6. Biometric Device Integration
- **Protocols**: HTTP API / MQTT / TCP/IP
- **Purpose**: Attendance tracking
- **Supported Devices**:
  - ZKTeco
  - Suprema
  - eSSL
  - Anviz

---

## Summary

This comprehensive component breakdown provides:

1. **Frontend**: 9 major modules with 50+ React components
2. **Backend**: 13 microservices with clear responsibilities
3. **Database**: 15+ tables with RLS policies
4. **APIs**: 100+ REST endpoints
5. **Integrations**: 6 major integration points

### Key Architecture Principles

1. **Modularity**: Each service has single responsibility
2. **Scalability**: Horizontal scaling supported
3. **Security**: Multi-layer security with RLS
4. **Flexibility**: Easy to add new countries/features
5. **Maintainability**: Clean code structure with TypeScript
6. **Performance**: Caching, indexing, and optimization

### Development Best Practices

1. **TypeScript**: Type safety across frontend and backend
2. **Testing**: Unit tests, integration tests, e2e tests
3. **Documentation**: Swagger/OpenAPI for all APIs
4. **Logging**: Centralized logging with Winston
5. **Monitoring**: Prometheus metrics and Grafana dashboards
6. **CI/CD**: Automated testing and deployment

This architecture is production-ready and can scale from startup to enterprise level.
