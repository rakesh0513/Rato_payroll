# Multi-Country Payroll Database Schema

## Overview

This database schema supports a multi-tenant payroll system for India, UAE, and Singapore with complete data isolation using Row-Level Security (RLS).

## Design Principles

1. **Multi-Tenancy**: All tables include `tenant_id` for data isolation
2. **Row-Level Security**: PostgreSQL RLS ensures automatic tenant separation
3. **Country Support**: Flexible design for India, UAE, and Singapore
4. **Audit Trail**: Comprehensive logging of all changes
5. **Scalability**: Indexed for performance with large datasets

---

## Entity Relationship Diagram

```
┌─────────────┐
│   TENANTS   │ (Root entity)
└──────┬──────┘
       │
       ├──────────────┬────────────────┬──────────────────┬─────────────┐
       │              │                │                  │             │
┌──────▼──────┐ ┌────▼─────┐  ┌───────▼───────┐  ┌──────▼──────┐ ┌──▼────┐
│    USERS    │ │DEPARTMENTS│  │  DESIGNATIONS │  │   SALARY    │ │ AUDIT │
│             │ │           │  │               │  │ COMPONENTS  │ │  LOGS │
└──────┬──────┘ └────┬──────┘  └───────┬───────┘  └──────┬──────┘ └───────┘
       │             │                  │                 │
       │      ┌──────▼──────────────────▼─────┐          │
       │      │                                │          │
       └──────►        EMPLOYEES               ◄──────────┘
              │                                │
              └───┬────────────────┬───────────┘
                  │                │
       ┌──────────▼───┐     ┌─────▼──────────┐
       │  EMPLOYEE    │     │   ATTENDANCE   │
       │   SALARY     │     │   RECORDS      │
       │  STRUCTURE   │     └────────────────┘
       └──────┬───────┘
              │
       ┌──────▼──────────┐
       │  PAYROLL RUNS   │
       └──────┬──────────┘
              │
       ┌──────▼──────────┐
       │ PAYROLL DETAILS │
       └──────┬──────────┘
              │
       ┌──────▼──────────┐
       │    PAYSLIPS     │
       └─────────────────┘
```

---

## Table Definitions

### 1. Core Multi-Tenant Tables

#### TENANTS
Primary table for multi-tenant architecture.

| Column | Type | Description |
|--------|------|-------------|
| id | uuid (PK) | Unique tenant identifier |
| company_name | text | Company/organization name |
| subdomain | text (unique) | Unique subdomain for tenant |
| country_code | text | IN, AE, or SG |
| currency_code | text | INR, AED, or SGD |
| timezone | text | Tenant timezone (e.g., Asia/Kolkata) |
| language | text | en or ar |
| address | text | Company address |
| city | text | City |
| state | text | State/province |
| postal_code | text | Postal/ZIP code |
| phone | text | Contact phone |
| email | text | Contact email |
| tax_id | text | Tax identification number |
| subscription_plan | text | basic, professional, enterprise |
| subscription_status | text | active, suspended, cancelled |
| max_employees | integer | Employee limit for subscription |
| is_active | boolean | Tenant active status |
| settings | jsonb | Custom tenant settings |
| created_at | timestamptz | Creation timestamp |
| updated_at | timestamptz | Last update timestamp |

**Indexes:**
- `idx_tenants_subdomain` on subdomain
- `idx_tenants_country` on country_code

**Constraints:**
- CHECK: country_code IN ('IN', 'AE', 'SG')
- CHECK: currency_code IN ('INR', 'AED', 'SGD')
- CHECK: language IN ('en', 'ar')

---

#### USERS
User accounts with authentication.

| Column | Type | Description |
|--------|------|-------------|
| id | uuid (PK) | Unique user identifier |
| tenant_id | uuid (FK) | Reference to tenants |
| email | text (unique) | User email |
| password_hash | text | Hashed password |
| first_name | text | First name |
| last_name | text | Last name |
| role | text | super_admin, admin, hr_manager, manager, employee |
| phone | text | Phone number |
| avatar_url | text | Profile picture URL |
| language_preference | text | User's preferred language |
| is_active | boolean | User active status |
| last_login_at | timestamptz | Last login timestamp |
| email_verified | boolean | Email verification status |
| created_at | timestamptz | Creation timestamp |
| updated_at | timestamptz | Last update timestamp |

**Indexes:**
- `idx_users_tenant_id` on tenant_id
- `idx_users_email` on email

**RLS Policy:**
- Users can view users in their tenant
- Users can update their own profile

---

### 2. Employee Management

#### DEPARTMENTS
Organizational departments.

| Column | Type | Description |
|--------|------|-------------|
| id | uuid (PK) | Department identifier |
| tenant_id | uuid (FK) | Reference to tenants |
| name | text | Department name |
| code | text | Department code |
| description | text | Department description |
| manager_id | uuid (FK) | Reference to employees |
| parent_department_id | uuid (FK) | Parent department (for hierarchy) |
| is_active | boolean | Department active status |
| created_at | timestamptz | Creation timestamp |
| updated_at | timestamptz | Last update timestamp |

**Unique Constraint:** (tenant_id, code)

---

#### DESIGNATIONS
Job titles and positions.

| Column | Type | Description |
|--------|------|-------------|
| id | uuid (PK) | Designation identifier |
| tenant_id | uuid (FK) | Reference to tenants |
| title | text | Designation title |
| code | text | Designation code |
| level | integer | Job level/grade |
| description | text | Job description |
| is_active | boolean | Designation active status |
| created_at | timestamptz | Creation timestamp |
| updated_at | timestamptz | Last update timestamp |

**Unique Constraint:** (tenant_id, code)

---

#### EMPLOYEES
Central employee master data.

| Column | Type | Description |
|--------|------|-------------|
| id | uuid (PK) | Employee identifier |
| tenant_id | uuid (FK) | Reference to tenants |
| user_id | uuid (FK) | Reference to users (nullable) |
| employee_code | text | Employee code/number |
| first_name | text | First name |
| last_name | text | Last name |
| email | text | Email address |
| phone | text | Phone number |
| date_of_birth | date | Date of birth |
| gender | text | male, female, other |
| marital_status | text | single, married, divorced, widowed |
| nationality | text | Nationality |
| department_id | uuid (FK) | Reference to departments |
| designation_id | uuid (FK) | Reference to designations |
| manager_id | uuid (FK) | Reference to employees (reporting manager) |
| date_of_joining | date | Joining date |
| date_of_leaving | date | Leaving date (nullable) |
| employment_type | text | full_time, part_time, contract, intern |
| contract_type | text | limited, unlimited (UAE specific) |
| work_location | text | Work location |
| bank_name | text | Bank name |
| bank_account_number | text | Account number |
| bank_ifsc_code | text | IFSC code (India) |
| bank_iban | text | IBAN (UAE) |
| tax_number | text | PAN (India), TIN (UAE), NRIC (Singapore) |
| social_security_number | text | Social security number |
| passport_number | text | Passport number |
| visa_number | text | Visa number |
| visa_expiry_date | date | Visa expiry |
| emergency_contact_name | text | Emergency contact name |
| emergency_contact_phone | text | Emergency contact phone |
| emergency_contact_relationship | text | Relationship |
| status | text | active, inactive, on_leave, terminated |
| probation_end_date | date | Probation period end |
| notice_period_days | integer | Notice period in days |
| profile_photo_url | text | Profile photo URL |
| created_at | timestamptz | Creation timestamp |
| updated_at | timestamptz | Last update timestamp |

**Indexes:**
- `idx_employees_tenant_id` on tenant_id
- `idx_employees_status` on status
- `idx_employees_department` on department_id
- `idx_employees_email` on email

**Unique Constraint:** (tenant_id, employee_code)

**RLS Policies:**
- Users can view employees in their tenant
- HR managers and admins can insert/update employees

---

#### EMPLOYEE_DOCUMENTS
Employee document storage references.

| Column | Type | Description |
|--------|------|-------------|
| id | uuid (PK) | Document identifier |
| tenant_id | uuid (FK) | Reference to tenants |
| employee_id | uuid (FK) | Reference to employees |
| document_type | text | Document type (passport, visa, etc.) |
| document_name | text | Document name |
| file_url | text | Storage URL |
| file_size | bigint | File size in bytes |
| mime_type | text | File MIME type |
| uploaded_by | uuid (FK) | Reference to users |
| expiry_date | date | Document expiry (if applicable) |
| is_verified | boolean | Verification status |
| created_at | timestamptz | Upload timestamp |

---

### 3. Salary Configuration

#### SALARY_COMPONENTS
Earnings and deductions configuration.

| Column | Type | Description |
|--------|------|-------------|
| id | uuid (PK) | Component identifier |
| tenant_id | uuid (FK) | Reference to tenants |
| name | text | Component name |
| code | text | Component code |
| type | text | earning, deduction, employer_contribution |
| category | text | Component category |
| calculation_type | text | fixed, percentage, formula |
| calculation_formula | text | Formula for calculation |
| is_taxable | boolean | Subject to tax |
| is_statutory | boolean | Statutory component |
| country_code | text | IN, AE, SG, or ALL |
| display_order | integer | Display order |
| is_active | boolean | Component active status |
| created_at | timestamptz | Creation timestamp |
| updated_at | timestamptz | Last update timestamp |

**Unique Constraint:** (tenant_id, code)

**Country-Specific Components:**

**India:**
- BASIC (Basic Salary)
- HRA (House Rent Allowance)
- DA (Dearness Allowance)
- EPF_EMP (EPF Employee Contribution)
- EPF_ER (EPF Employer Contribution)
- ESI_EMP (ESI Employee Contribution)
- ESI_ER (ESI Employer Contribution)
- PT (Professional Tax)
- TDS (Income Tax Deduction)

**UAE:**
- BASIC (Basic Salary)
- HOUSING (Housing Allowance)
- TRANSPORT (Transport Allowance)
- GRATUITY (End of Service Gratuity)

**Singapore:**
- BASIC (Basic Salary)
- CPF_EMP (CPF Employee Contribution)
- CPF_ER (CPF Employer Contribution)
- SDL (Skills Development Levy)
- FWL (Foreign Worker Levy)

---

#### EMPLOYEE_SALARY_STRUCTURE
Individual employee salary breakdown.

| Column | Type | Description |
|--------|------|-------------|
| id | uuid (PK) | Structure identifier |
| tenant_id | uuid (FK) | Reference to tenants |
| employee_id | uuid (FK) | Reference to employees |
| component_id | uuid (FK) | Reference to salary_components |
| amount | decimal(15,2) | Fixed amount |
| percentage | decimal(5,2) | Percentage value |
| effective_from | date | Effective start date |
| effective_to | date | Effective end date (nullable) |
| is_active | boolean | Structure active status |
| created_at | timestamptz | Creation timestamp |
| updated_at | timestamptz | Last update timestamp |

---

#### TAX_SLABS
Country-specific tax brackets.

| Column | Type | Description |
|--------|------|-------------|
| id | uuid (PK) | Tax slab identifier |
| tenant_id | uuid (FK) | Reference to tenants |
| country_code | text | IN, AE, or SG |
| financial_year | text | Financial year (e.g., "2024-25") |
| min_amount | decimal(15,2) | Minimum income |
| max_amount | decimal(15,2) | Maximum income (nullable) |
| tax_rate | decimal(5,2) | Tax rate percentage |
| regime_type | text | old, new (India specific) |
| is_active | boolean | Slab active status |
| created_at | timestamptz | Creation timestamp |

**India Tax Slabs (FY 2024-25 - Old Regime):**
| Min Amount | Max Amount | Rate |
|------------|------------|------|
| 0 | 250,000 | 0% |
| 250,001 | 500,000 | 5% |
| 500,001 | 1,000,000 | 20% |
| 1,000,001 | NULL | 30% |

---

#### STATUTORY_SETTINGS
Country-specific statutory configuration.

| Column | Type | Description |
|--------|------|-------------|
| id | uuid (PK) | Setting identifier |
| tenant_id | uuid (FK) | Reference to tenants |
| country_code | text | IN, AE, or SG |
| setting_type | text | EPF, ESI, CPF, etc. |
| setting_name | text | Setting name |
| value | jsonb | Setting value (flexible structure) |
| effective_from | date | Effective start date |
| effective_to | date | Effective end date (nullable) |
| is_active | boolean | Setting active status |
| created_at | timestamptz | Creation timestamp |
| updated_at | timestamptz | Last update timestamp |

**Example Values:**

**India EPF:**
```json
{
  "employee_rate": 12,
  "employer_rate": 12,
  "wage_ceiling": 15000,
  "pension_rate": 8.33,
  "admin_charges": 0.5
}
```

**India ESI:**
```json
{
  "employee_rate": 0.75,
  "employer_rate": 3.25,
  "wage_ceiling": 21000
}
```

**Singapore CPF (Age < 55):**
```json
{
  "employee_rate": 20,
  "employer_rate": 17,
  "ordinary_wage_ceiling": 6000,
  "additional_wage_ceiling": 102000
}
```

---

### 4. Payroll Processing

#### PAYROLL_RUNS
Payroll cycle runs.

| Column | Type | Description |
|--------|------|-------------|
| id | uuid (PK) | Payroll run identifier |
| tenant_id | uuid (FK) | Reference to tenants |
| run_name | text | Run name/description |
| run_date | date | Run date |
| pay_period_start | date | Pay period start |
| pay_period_end | date | Pay period end |
| payment_date | date | Salary payment date |
| country_code | text | IN, AE, or SG |
| department_id | uuid (FK) | Specific department (nullable) |
| status | text | draft, processing, processed, approved, paid, cancelled |
| total_employees | integer | Number of employees |
| total_gross_salary | decimal(15,2) | Total gross amount |
| total_deductions | decimal(15,2) | Total deductions |
| total_net_salary | decimal(15,2) | Total net amount |
| created_by | uuid (FK) | Reference to users |
| processed_by | uuid (FK) | Reference to users |
| approved_by | uuid (FK) | Reference to users |
| approved_at | timestamptz | Approval timestamp |
| notes | text | Run notes |
| created_at | timestamptz | Creation timestamp |
| updated_at | timestamptz | Last update timestamp |

**Indexes:**
- `idx_payroll_runs_tenant` on tenant_id
- `idx_payroll_runs_status` on status
- `idx_payroll_runs_date` on pay_period_start, pay_period_end

---

#### PAYROLL_DETAILS
Individual employee payroll calculations.

| Column | Type | Description |
|--------|------|-------------|
| id | uuid (PK) | Detail identifier |
| tenant_id | uuid (FK) | Reference to tenants |
| payroll_run_id | uuid (FK) | Reference to payroll_runs |
| employee_id | uuid (FK) | Reference to employees |
| days_worked | decimal(5,2) | Days worked |
| days_in_month | decimal(5,2) | Total days in month |
| leave_days | decimal(5,2) | Leave days taken |
| absent_days | decimal(5,2) | Absent days |
| overtime_hours | decimal(5,2) | Overtime hours |
| basic_salary | decimal(15,2) | Basic salary |
| gross_salary | decimal(15,2) | Gross salary |
| total_earnings | decimal(15,2) | Total earnings |
| total_deductions | decimal(15,2) | Total deductions |
| total_employer_contributions | decimal(15,2) | Employer contributions |
| net_salary | decimal(15,2) | Net salary |
| payment_method | text | bank_transfer, cash, cheque |
| payment_status | text | pending, paid, failed, on_hold |
| payment_reference | text | Payment reference number |
| payment_date | timestamptz | Payment timestamp |
| hold_reason | text | Reason for hold |
| notes | text | Detail notes |
| created_at | timestamptz | Creation timestamp |
| updated_at | timestamptz | Last update timestamp |

**Indexes:**
- `idx_payroll_details_run` on payroll_run_id
- `idx_payroll_details_employee` on employee_id

**Unique Constraint:** (payroll_run_id, employee_id)

---

#### PAYROLL_COMPONENTS_BREAKDOWN
Detailed component-wise breakdown.

| Column | Type | Description |
|--------|------|-------------|
| id | uuid (PK) | Breakdown identifier |
| tenant_id | uuid (FK) | Reference to tenants |
| payroll_detail_id | uuid (FK) | Reference to payroll_details |
| component_id | uuid (FK) | Reference to salary_components |
| component_name | text | Component name |
| component_type | text | earning, deduction, employer_contribution |
| amount | decimal(15,2) | Component amount |
| calculated_amount | decimal(15,2) | Calculated amount |
| created_at | timestamptz | Creation timestamp |

---

#### PAYSLIPS
Generated payslips.

| Column | Type | Description |
|--------|------|-------------|
| id | uuid (PK) | Payslip identifier |
| tenant_id | uuid (FK) | Reference to tenants |
| payroll_detail_id | uuid (FK) | Reference to payroll_details |
| employee_id | uuid (FK) | Reference to employees |
| payroll_run_id | uuid (FK) | Reference to payroll_runs |
| payslip_number | text | Unique payslip number |
| file_url | text | PDF URL |
| is_sent | boolean | Email sent status |
| sent_at | timestamptz | Email sent timestamp |
| is_downloaded | boolean | Download status |
| downloaded_at | timestamptz | Download timestamp |
| created_at | timestamptz | Creation timestamp |

**Unique Constraint:** (tenant_id, payslip_number)

---

### 5. Attendance & Leave

#### ATTENDANCE
Daily attendance records.

| Column | Type | Description |
|--------|------|-------------|
| id | uuid (PK) | Attendance identifier |
| tenant_id | uuid (FK) | Reference to tenants |
| employee_id | uuid (FK) | Reference to employees |
| attendance_date | date | Attendance date |
| clock_in | timestamptz | Clock in time |
| clock_out | timestamptz | Clock out time |
| total_hours | decimal(5,2) | Total hours worked |
| regular_hours | decimal(5,2) | Regular hours |
| overtime_hours | decimal(5,2) | Overtime hours |
| break_hours | decimal(5,2) | Break hours |
| status | text | present, absent, half_day, leave, holiday, week_off |
| location_in | text | Clock in location |
| location_out | text | Clock out location |
| device_info | text | Device information |
| notes | text | Attendance notes |
| approved_by | uuid (FK) | Reference to users |
| created_at | timestamptz | Creation timestamp |
| updated_at | timestamptz | Last update timestamp |

**Indexes:**
- `idx_attendance_employee_date` on (employee_id, attendance_date)

**Unique Constraint:** (tenant_id, employee_id, attendance_date)

---

#### LEAVE_TYPES
Leave categories.

| Column | Type | Description |
|--------|------|-------------|
| id | uuid (PK) | Leave type identifier |
| tenant_id | uuid (FK) | Reference to tenants |
| name | text | Leave type name |
| code | text | Leave type code |
| description | text | Description |
| country_code | text | IN, AE, SG, or ALL |
| max_days_per_year | decimal(5,2) | Maximum days per year |
| is_paid | boolean | Paid leave |
| is_carry_forward | boolean | Can be carried forward |
| max_carry_forward_days | decimal(5,2) | Max carry forward days |
| is_encashable | boolean | Can be encashed |
| requires_approval | boolean | Requires approval |
| is_active | boolean | Leave type active status |
| created_at | timestamptz | Creation timestamp |
| updated_at | timestamptz | Last update timestamp |

**Unique Constraint:** (tenant_id, code)

**Standard Leave Types:**
- AL (Annual Leave)
- SL (Sick Leave)
- CL (Casual Leave - India)
- ML (Maternity Leave)
- PL (Paternity Leave)

---

#### LEAVE_BALANCES
Employee leave balances.

| Column | Type | Description |
|--------|------|-------------|
| id | uuid (PK) | Balance identifier |
| tenant_id | uuid (FK) | Reference to tenants |
| employee_id | uuid (FK) | Reference to employees |
| leave_type_id | uuid (FK) | Reference to leave_types |
| year | integer | Calendar year |
| opening_balance | decimal(5,2) | Opening balance |
| earned | decimal(5,2) | Earned leaves |
| used | decimal(5,2) | Used leaves |
| carry_forward | decimal(5,2) | Carried forward |
| encashed | decimal(5,2) | Encashed leaves |
| closing_balance | decimal(5,2) | Closing balance |
| created_at | timestamptz | Creation timestamp |
| updated_at | timestamptz | Last update timestamp |

**Unique Constraint:** (tenant_id, employee_id, leave_type_id, year)

---

#### LEAVE_APPLICATIONS
Leave requests and approvals.

| Column | Type | Description |
|--------|------|-------------|
| id | uuid (PK) | Application identifier |
| tenant_id | uuid (FK) | Reference to tenants |
| employee_id | uuid (FK) | Reference to employees |
| leave_type_id | uuid (FK) | Reference to leave_types |
| start_date | date | Leave start date |
| end_date | date | Leave end date |
| total_days | decimal(5,2) | Total days |
| reason | text | Leave reason |
| status | text | pending, approved, rejected, cancelled |
| applied_on | date | Application date |
| approved_by | uuid (FK) | Reference to users |
| approved_on | date | Approval date |
| rejection_reason | text | Rejection reason |
| is_half_day | boolean | Half day leave |
| half_day_period | text | first_half, second_half |
| created_at | timestamptz | Creation timestamp |
| updated_at | timestamptz | Last update timestamp |

**Indexes:**
- `idx_leave_applications_employee` on employee_id
- `idx_leave_applications_status` on status

---

### 6. Compliance & Reporting

#### STATUTORY_REPORTS
Generated compliance reports.

| Column | Type | Description |
|--------|------|-------------|
| id | uuid (PK) | Report identifier |
| tenant_id | uuid (FK) | Reference to tenants |
| report_type | text | Report type code |
| report_name | text | Report name |
| country_code | text | IN, AE, or SG |
| period_start | date | Report period start |
| period_end | date | Report period end |
| file_url | text | Report file URL |
| status | text | draft, generated, submitted |
| generated_by | uuid (FK) | Reference to users |
| generated_at | timestamptz | Generation timestamp |
| submitted_by | uuid (FK) | Reference to users |
| submitted_at | timestamptz | Submission timestamp |
| metadata | jsonb | Report metadata |
| created_at | timestamptz | Creation timestamp |

**Report Types by Country:**

**India:**
- EPF_CHALLAN (EPF Monthly Challan)
- ESI_CHALLAN (ESI Monthly Challan)
- FORM_16 (Income Tax Certificate)
- PT_CHALLAN (Professional Tax Challan)
- SALARY_REGISTER (Monthly Register)

**UAE:**
- WPS_FILE (Wage Protection System)
- SIF_FILE (Standard Import Format)
- GRATUITY_REPORT (Gratuity Report)
- END_OF_SERVICE (End of Service Benefits)

**Singapore:**
- CPF_SUBMISSION (CPF Monthly)
- IR8A_FORM (Annual Tax Form)
- SDL_REPORT (SDL Report)
- AWS_REPORT (AWS Report)

---

#### PAYMENT_TRANSACTIONS
Payment processing records.

| Column | Type | Description |
|--------|------|-------------|
| id | uuid (PK) | Transaction identifier |
| tenant_id | uuid (FK) | Reference to tenants |
| payroll_detail_id | uuid (FK) | Reference to payroll_details |
| transaction_type | text | salary_payment, advance, reimbursement, bonus, gratuity |
| employee_id | uuid (FK) | Reference to employees |
| amount | decimal(15,2) | Transaction amount |
| currency_code | text | INR, AED, or SGD |
| payment_method | text | bank_transfer, cash, cheque |
| reference_number | text | Transaction reference |
| bank_name | text | Bank name |
| account_number | text | Account number |
| status | text | pending, processing, completed, failed, reversed |
| payment_date | date | Payment date |
| processed_by | uuid (FK) | Reference to users |
| failure_reason | text | Failure reason |
| metadata | jsonb | Additional metadata |
| created_at | timestamptz | Creation timestamp |
| updated_at | timestamptz | Last update timestamp |

---

#### AUDIT_LOGS
Complete audit trail.

| Column | Type | Description |
|--------|------|-------------|
| id | uuid (PK) | Log identifier |
| tenant_id | uuid (FK) | Reference to tenants |
| user_id | uuid (FK) | Reference to users |
| entity_type | text | Table/entity name |
| entity_id | uuid | Entity identifier |
| action | text | create, update, delete, view |
| old_values | jsonb | Previous values |
| new_values | jsonb | New values |
| ip_address | text | User IP address |
| user_agent | text | User agent string |
| created_at | timestamptz | Action timestamp |

**Indexes:**
- `idx_audit_logs_tenant` on tenant_id
- `idx_audit_logs_entity` on (entity_type, entity_id)
- `idx_audit_logs_created` on created_at

---

## Row-Level Security (RLS) Policies

All tables have RLS enabled with the following policy patterns:

### Tenant Isolation
```sql
CREATE POLICY "tenant_isolation_policy"
ON table_name FOR ALL
TO authenticated
USING (tenant_id IN (
  SELECT tenant_id FROM users WHERE id = auth.uid()
));
```

### Role-Based Access
```sql
-- HR Managers can insert/update
CREATE POLICY "hr_can_manage"
ON employees FOR ALL
TO authenticated
USING (
  tenant_id IN (
    SELECT tenant_id FROM users
    WHERE id = auth.uid()
    AND role IN ('admin', 'hr_manager', 'super_admin')
  )
);

-- Employees can view own data
CREATE POLICY "employees_view_own"
ON payroll_details FOR SELECT
TO authenticated
USING (
  employee_id IN (
    SELECT id FROM employees WHERE user_id = auth.uid()
  )
);
```

---

## Indexes Summary

Performance-critical indexes:

```sql
-- Tenant lookups
CREATE INDEX idx_users_tenant_id ON users(tenant_id);
CREATE INDEX idx_employees_tenant_id ON employees(tenant_id);

-- Payroll processing
CREATE INDEX idx_payroll_details_run ON payroll_details(payroll_run_id);
CREATE INDEX idx_payroll_details_employee ON payroll_details(employee_id);

-- Attendance queries
CREATE INDEX idx_attendance_employee_date ON attendance(employee_id, attendance_date);

-- Leave management
CREATE INDEX idx_leave_applications_employee ON leave_applications(employee_id);

-- Audit queries
CREATE INDEX idx_audit_logs_entity ON audit_logs(entity_type, entity_id);
CREATE INDEX idx_audit_logs_created ON audit_logs(created_at);
```

---

## Sample Queries

### Get Employee with Department
```sql
SELECT
  e.id,
  e.employee_code,
  e.first_name || ' ' || e.last_name AS full_name,
  d.name AS department_name,
  des.title AS designation_title,
  e.status
FROM employees e
LEFT JOIN departments d ON e.department_id = d.id
LEFT JOIN designations des ON e.designation_id = des.id
WHERE e.tenant_id = 'tenant-uuid'
  AND e.status = 'active';
```

### Get Payroll Run Summary
```sql
SELECT
  pr.run_name,
  pr.pay_period_start,
  pr.pay_period_end,
  pr.total_employees,
  pr.total_gross_salary,
  pr.total_deductions,
  pr.total_net_salary,
  pr.status
FROM payroll_runs pr
WHERE pr.tenant_id = 'tenant-uuid'
  AND pr.country_code = 'IN'
ORDER BY pr.pay_period_start DESC;
```

### Get Employee Payroll Details
```sql
SELECT
  pd.id,
  e.employee_code,
  e.first_name || ' ' || e.last_name AS employee_name,
  pd.gross_salary,
  pd.total_deductions,
  pd.net_salary,
  pd.payment_status
FROM payroll_details pd
JOIN employees e ON pd.employee_id = e.id
WHERE pd.payroll_run_id = 'run-uuid'
  AND pd.tenant_id = 'tenant-uuid';
```

### Get Leave Balance
```sql
SELECT
  lt.name AS leave_type,
  lb.opening_balance,
  lb.earned,
  lb.used,
  lb.closing_balance
FROM leave_balances lb
JOIN leave_types lt ON lb.leave_type_id = lt.id
WHERE lb.employee_id = 'employee-uuid'
  AND lb.year = 2024;
```

---

## Migration Strategy

### Phase 1: Core Tables
1. tenants
2. users
3. departments
4. designations
5. employees

### Phase 2: Salary Configuration
6. salary_components
7. employee_salary_structure
8. tax_slabs
9. statutory_settings

### Phase 3: Payroll Processing
10. payroll_runs
11. payroll_details
12. payroll_components_breakdown
13. payslips

### Phase 4: Attendance & Leave
14. attendance
15. leave_types
16. leave_balances
17. leave_applications

### Phase 5: Compliance
18. statutory_reports
19. payment_transactions
20. audit_logs

---

## Data Retention Policy

| Data Type | Retention Period | Notes |
|-----------|------------------|-------|
| Active Employee Data | Indefinite | While employee is active |
| Terminated Employee | 7 years | Legal compliance |
| Payroll Records | 7 years | Tax compliance |
| Attendance Records | 3 years | Labor law compliance |
| Leave Records | 3 years | Audit purposes |
| Audit Logs | 5 years | Security compliance |

---

## Backup Strategy

- **Automated Daily Backups**: Full database backup at 00:00 UTC
- **Point-in-Time Recovery**: 7-day window
- **Cross-Region Replication**: For disaster recovery
- **Backup Retention**: 30 days for daily, 1 year for monthly

---

## Performance Optimization

1. **Partitioning**: Consider partitioning large tables by tenant_id or date
2. **Materialized Views**: For complex reporting queries
3. **Connection Pooling**: Use PgBouncer for connection management
4. **Query Optimization**: Regular EXPLAIN ANALYZE for slow queries
5. **Vacuum & Analyze**: Regular maintenance for statistics

---

## Compliance & Security

- **Encryption at Rest**: All data encrypted
- **Encryption in Transit**: TLS 1.3
- **Data Anonymization**: For test environments
- **GDPR Compliance**: Right to erasure, data portability
- **Audit Trail**: Complete activity logging
- **Access Control**: RLS + RBAC

---

**Database Version**: PostgreSQL 15+
**Schema Version**: 1.0.0
**Last Updated**: 2026-01-26
