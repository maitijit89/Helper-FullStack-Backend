# Helping Services — Multi-Backend Vercel Deployment Guide
### Complete Production Step-by-Step Deployment Plan (4 Distributed Backends)

This guide provides the complete, production-ready blueprint for deploying all 4 backends of the **Helping Services Distributed Ecosystem** to Vercel as high-performance Serverless Express Functions with MongoDB Atlas connection pooling.

---

## 1. Ecosystem Topology & Vercel Project Mapping

Each backend is deployed as an independent, isolated Vercel Serverless Project.

| Backend Service | Local Port | Local Directory | Recommended Vercel Project Name | Suggested Custom Domain |
| :--- | :---: | :--- | :--- | :--- |
| **Backend 1 (Main)** | `8000` | [`E:\Helper-FullStack-Backend`](file:///e:/Helper-FullStack-Backend) | `helping-services-main` | `api.helpingservices.in` |
| **Backend 2 (Telemetry)** | `8001` | [`E:\backend2-helping-serivce`](file:///e:/backend2-helping-serivce) | `helping-services-telemetry` | `telemetry.helpingservices.in` |
| **Backend 3 (Partner)** | `8002` | [`E:\backend3-helping-services`](file:///e:/backend3-helping-services) | `helping-services-partner` | `partner-api.helpingservices.in` |
| **Backend 4 (Admin)** | `8003` | [`E:\backend4-helping-services`](file:///e:/backend4-helping-services) | `helping-services-admin` | `admin-api.helpingservices.in` |

---

## 2. Serverless Architectural Preparation (Already Applied)

All 4 backends have been prepared for Vercel Serverless execution:

1. **`vercel.json`**: Mounted across all 4 repositories to rewrite all incoming traffic (`/(.*)`) to the serverless entrypoint `/api/index`.
2. **`api/index.ts`**: Express serverless wrapper with lazy connection pooling:
   ```typescript
   import type { Request, Response } from 'express';
   import { app } from '../src/app';
   import { connectDB } from '../src/config/database';

   export default async function handler(req: Request, res: Response) {
     await connectDB();
     return app(req, res);
   }
   ```
3. **Database Connection Reuse**: All 4 backends' `connectDB()` functions check `connection.readyState === 1`. Warm Vercel lambda instances reuse existing connection pools without opening duplicate MongoDB connections.
4. **Demo Data Purged**: All demo seed datasets (`student.customer@campus.edu`, `P10001`, `PROD-SEED-001`, mock orders) have been permanently purged from live Atlas databases.

---

## 3. Pre-Deployment Checklist (Cloud Infrastructure)

### A. MongoDB Atlas Network Access
Because Vercel Serverless Functions execute on dynamic IP addresses, you must whitelist Vercel in your MongoDB Atlas cluster:
1. Log in to [MongoDB Atlas](https://cloud.mongodb.com).
2. Go to **Security** ➔ **Network Access**.
3. Click **Add IP Address**.
4. Select **Allow Access from Anywhere** (`0.0.0.0/0`).
5. Set `maxPoolSize=10` in your MongoDB URI options to ensure serverless instances don't exhaust connection quotas.

### B. Upstash Redis (Serverless Caching)
Ensure your Upstash Redis REST credentials are configured:
- `UPSTASH_REDIS_REST_URL`
- `UPSTASH_REDIS_REST_TOKEN`

---

## 4. Complete Environment Variables Matrix

### Backend 1: Main Backend (`helping-services-main`)

```env
NODE_ENV=production
ENVIRONMENT=production
PORT=8000
HOST=0.0.0.0
PROJECT_NAME="Helping Services - Main Backend"
VERSION=1.2.1
API_V1_STR=/api/v1

# MongoDB Atlas Dedicated Clusters
MONGODB_CORE_URL=mongodb+srv://<user>:<password>@cluster0.xxx.mongodb.net/helping_services_core?retryWrites=true&w=majority&maxPoolSize=10
MONGODB_CORE_DB_NAME=helping_services_core
MONGODB_CATALOG_URL=mongodb+srv://<user>:<password>@cluster0.xxx.mongodb.net/helping_services_catalog?retryWrites=true&w=majority&maxPoolSize=10
MONGODB_CATALOG_DB_NAME=helping_services_catalog
MONGODB_ANALYTICS_URL=mongodb+srv://<user>:<password>@cluster0.xxx.mongodb.net/helping_services_analytics?retryWrites=true&w=majority&maxPoolSize=10
MONGODB_ANALYTICS_DB_NAME=helping_services_analytics

# JWT & Authentication
JWT_SECRET=your-production-jwt-secret-min-32-chars-2026
JWT_EXPIRATION=7d

# Inter-Backend Shared Secrets
ADMIN_SUB_BACKEND_SECRET=helping-services-admin-sub-backend-secret-2026
ANALYSIS_ENGINE_SECRET=helping-services-analysis-engine-secret-2026

# Upstream Sub-Backend Production URLs (Obtained after Sub-Backends 2, 3, 4 are deployed)
TELEMETRY_SUB_BACKEND_URL=https://helping-services-telemetry.vercel.app
PARTNER_SUB_BACKEND_URL=https://helping-services-partner.vercel.app
ADMIN_SUB_BACKEND_URL=https://helping-services-admin.vercel.app

# Storage & Email
STORAGE_PROVIDER=supabase
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_STORAGE_BUCKET=helping-services-uploads
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-gmail-app-password
```

---

### Backend 2: Telemetry & Analytics (`helping-services-telemetry`)

```env
NODE_ENV=production
ENVIRONMENT=production
PORT=8001
HOST=0.0.0.0
PROJECT_NAME="Helping Services - Telemetry & Analytics Engine"
VERSION=1.0.0
API_V1_STR=/api/v1

# MongoDB Atlas
MONGODB_ORDERS_URL=mongodb+srv://<user>:<password>@cluster0.xxx.mongodb.net/helping_sub2_orders?retryWrites=true&w=majority&maxPoolSize=10
MONGODB_ORDERS_DB_NAME=helping_sub2_orders
MONGODB_FLEET_URL=mongodb+srv://<user>:<password>@cluster0.xxx.mongodb.net/helping_sub2_fleet?retryWrites=true&w=majority&maxPoolSize=10
MONGODB_FLEET_DB_NAME=helping_sub2_fleet
MONGODB_TELEMETRY_URL=mongodb+srv://<user>:<password>@cluster0.xxx.mongodb.net/helping_sub2_telemetry?retryWrites=true&w=majority&maxPoolSize=10
MONGODB_TELEMETRY_DB_NAME=helping_sub2_telemetry

# Main Backend Interconnection
MAIN_BACKEND_URL=https://helping-services-main.vercel.app
ADMIN_SUB_BACKEND_SECRET=helping-services-admin-sub-backend-secret-2026
ANALYSIS_ENGINE_SECRET=helping-services-analysis-engine-secret-2026
```

---

### Backend 3: Partner Portal (`helping-services-partner`)

```env
NODE_ENV=production
ENVIRONMENT=production
PORT=8002
HOST=0.0.0.0
PROJECT_NAME="Helping Services - Partner Logistics Sub-Backend"
VERSION=1.0.0
API_V1_STR=/api/v1

# MongoDB Atlas Dual Cluster
MONGODB_PARTNER_URL=mongodb+srv://<user>:<password>@cluster0.xxx.mongodb.net/helping_services_partner?retryWrites=true&w=majority&maxPoolSize=10
MONGODB_PARTNER_DB_NAME=helping_services_partner
MONGODB_CORE_URL=mongodb+srv://<user>:<password>@cluster0.xxx.mongodb.net/helping_sub3_core?retryWrites=true&w=majority&maxPoolSize=10
MONGODB_CORE_DB_NAME=helping_sub3_core

# JWT & Inter-Service Security
JWT_SECRET=your-partner-jwt-secret-min-32-chars-2026
JWT_EXPIRATION=7d
MAIN_BACKEND_URL=https://helping-services-main.vercel.app
ADMIN_SUB_BACKEND_SECRET=helping-services-admin-sub-backend-secret-2026
PARTNER_PORTAL_SECRET=helping-services-partner-portal-secret-2026
```

---

### Backend 4: Admin Panel & Fleet Governance (`helping-services-admin`)

```env
NODE_ENV=production
ENVIRONMENT=production
PORT=8003
HOST=0.0.0.0
PROJECT_NAME="Helping Services - Admin Governance Sub-Backend"
VERSION=1.0.0
API_V1_STR=/api/v1

# MongoDB Atlas Dual Cluster
MONGODB_ADMIN_GOVERNANCE_URL=mongodb+srv://<user>:<password>@cluster0.xxx.mongodb.net/helping_sub4_admin_governance?retryWrites=true&w=majority&maxPoolSize=10
MONGODB_ADMIN_GOVERNANCE_DB_NAME=helping_sub4_admin_governance
MONGODB_ADMIN_OPERATIONS_URL=mongodb+srv://<user>:<password>@cluster0.xxx.mongodb.net/helping_sub4_admin_operations?retryWrites=true&w=majority&maxPoolSize=10
MONGODB_ADMIN_OPERATIONS_DB_NAME=helping_sub4_admin_operations

# JWT & Inter-Service Security
ADMIN_JWT_SECRET=your-admin-jwt-secret-min-32-chars-2026
ADMIN_JWT_EXPIRATION=7d
MAIN_BACKEND_URL=https://helping-services-main.vercel.app
ADMIN_SUB_BACKEND_SECRET=helping-services-admin-sub-backend-secret-2026
```

---

## 5. Step-by-Step Deployment Instructions

### Phase 1: Deploy Sub-Backends 2, 3, and 4 First
*Deploy the three sub-backends first so you obtain their live Vercel production URLs to provide to Main Backend.*

#### Option A: Using the Vercel CLI (Recommended & Fastest)

1. **Install Vercel CLI & Log In**:
   ```bash
   npm install -g vercel
   vercel login
   ```

2. **Deploy Sub-Backend 2 (Telemetry)**:
   ```bash
   cd E:\backend2-helping-serivce
   vercel --prod
   ```
   - When prompted:
     - Set up and deploy: **`Y`**
     - Which scope: *(Select your team/account)*
     - Link to existing project: **`N`**
     - What's your project's name: **`helping-services-telemetry`**
     - In which directory is your code located: **`./`**
   - Copy the deployed production URL: e.g. `https://helping-services-telemetry.vercel.app`.

3. **Deploy Sub-Backend 3 (Partner Portal)**:
   ```bash
   cd E:\backend3-helping-services
   vercel --prod
   ```
   - Project name: **`helping-services-partner`**
   - Copy the deployed production URL: e.g. `https://helping-services-partner.vercel.app`.

4. **Deploy Sub-Backend 4 (Admin Panel)**:
   ```bash
   cd E:\backend4-helping-services
   vercel --prod
   ```
   - Project name: **`helping-services-admin`**
   - Copy the deployed production URL: e.g. `https://helping-services-admin.vercel.app`.

---

### Phase 2: Deploy Main Backend
Now that you have the three sub-backend production URLs:

1. **Deploy Main Backend**:
   ```bash
   cd E:\Helper-FullStack-Backend
   vercel --prod
   ```
   - Project name: **`helping-services-main`**
   - Copy the deployed production URL: e.g. `https://helping-services-main.vercel.app`.

2. **Set Environment Variables on Vercel**:
   Go to [Vercel Dashboard](https://vercel.com/dashboard) ➔ `helping-services-main` ➔ **Settings** ➔ **Environment Variables**:
   - Add `TELEMETRY_SUB_BACKEND_URL` = `https://helping-services-telemetry.vercel.app`
   - Add `PARTNER_SUB_BACKEND_URL` = `https://helping-services-partner.vercel.app`
   - Add `ADMIN_SUB_BACKEND_URL` = `https://helping-services-admin.vercel.app`
   - Add the remaining environment variables from the Matrix above.

3. **Update `MAIN_BACKEND_URL` on Sub-Backends**:
   In Vercel Dashboard for `helping-services-telemetry`, `helping-services-partner`, and `helping-services-admin`:
   - Set `MAIN_BACKEND_URL` = `https://helping-services-main.vercel.app`.

4. **Trigger Final Production Redeploy**:
   In Vercel Dashboard, go to **Deployments** for each project and click **Redeploy** to load the newly saved environment variables.

---

### Option B: Deploying via Vercel Web Dashboard (Git Push)

If your code is hosted on GitHub / GitLab:
1. Push all 4 repositories to your GitHub account:
   - `github.com/your-org/helping-services-main`
   - `github.com/your-org/helping-services-telemetry`
   - `github.com/your-org/helping-services-partner`
   - `github.com/your-org/helping-services-admin`
2. In the [Vercel Dashboard](https://vercel.com/new), click **Add New...** ➔ **Project**.
3. Import the repository.
4. Leave Framework Preset as **Other**.
5. Set Build Command: `npm run build` (or leave default).
6. Output Directory: Leave blank (Vercel automatically detects `/api/index.ts`).
7. Paste the Environment Variables from the matrix into the Vercel dashboard.
8. Click **Deploy**.

---

## 6. Post-Deployment Verification & Cluster Testing

Run these live curl / Postman commands to verify that all 4 backends are healthy and interconnected on Vercel:

### 1. Root Health Probe
```bash
curl -X GET https://helping-services-main.vercel.app/api/v1/health
```
**Expected Response (200 OK)**:
```json
{
  "status": "ok",
  "service": "main-backend",
  "version": "1.2.1",
  "database": "connected"
}
```

### 2. Live Cluster Ecosystem Interconnection Probe
```bash
curl -X GET https://helping-services-main.vercel.app/api/v1/ping/ecosystem
```
**Expected Response (200 OK)**:
```json
{
  "status": "ok",
  "totalBackends": 4,
  "connectedBackends": 4,
  "interconnectionHealthy": true,
  "ecosystem": {
    "backend1_main": { "port": 8000, "status": "ok" },
    "backend2_telemetry": { "port": 8001, "status": "connected", "latencyMs": 12 },
    "backend3_partner": { "port": 8002, "status": "connected", "latencyMs": 15 },
    "backend4_admin": { "port": 8003, "status": "connected", "latencyMs": 14 }
  }
}
```

### 3. Public Mobile Splash Killswitch Status
```bash
curl -X GET https://helping-services-main.vercel.app/api/v1/app-control
```
**Expected Response (200 OK)**:
```json
{
  "success": true,
  "user_app": { "is_stopped": false },
  "partner_app": { "is_stopped": false }
}
```

---
*All 4 backends are now 100% configured, demo-purged, compiled, and ready for production deployment on Vercel.*
