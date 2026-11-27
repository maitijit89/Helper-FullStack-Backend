# Helping Services Ecosystem - Production Render Deployment & Live Ping Architecture Guide

This comprehensive guide covers the production deployment of the **Helping Services Backend Ecosystem** to [Render](https://render.com), utilizing persistent Node.js web services, native WebSocket connections, and a **24/7 Anti-Sleep Live Ping Keep-Alive Architecture**.

---

## 1. System Topology & Architecture on Render

Render provides persistent long-lived execution environments, native WebSocket support (`wss://`), and background interval loops, eliminating the serverless cold-start and WebSocket termination issues encountered on platforms like Vercel.

```mermaid
flowchart TD
    Edge[Client Apps / CDN / Uptime Monitors] --> Main[Main Backend: helper-fullstack-backend]
    
    subgraph "Render Production Cluster"
        Main -->|Keep-Alive Ping & SOS Ingestion| B2[Sub-Backend 2: backend2-telemetry-orders]
        Main -->|Keep-Alive Ping & User Hydration| B3[Sub-Backend 3: backend3-partner-kyc]
        Main -->|Keep-Alive Ping & App Governance| B4[Sub-Backend 4: backend4-admin-operations]
        
        B2 -->|Self Keep-Alive Probe| B2
        B3 -->|Self Keep-Alive Probe| B3
        B4 -->|Self Keep-Alive Probe| B4
    end

    Main --> Atlas1[(MongoDB Atlas: Core, Catalog, Analytics)]
    B2 --> Atlas2[(MongoDB Atlas: Orders, Fleet, Telemetry)]
    B3 --> Atlas3[(MongoDB Atlas: Partner Core, Operations)]
    B4 --> Atlas4[(MongoDB Atlas: Admin Governance, Operations)]
```

### Verified Production Cluster Deployment URLs

| Service Name | Local Port | Render Web Service Name | Production Live URL | Primary Role |
| :--- | :--- | :--- | :--- | :--- |
| **Main Backend** | `8000` | `helper-fullstack-backend-selc` | `https://helper-fullstack-backend-selc.onrender.com` | User App API, Catalog, Orders, Push Notifications |
| **Sub-Backend 2** | `8001` | `backend2-helping-service` | `https://backend2-helping-serivce.onrender.com` | Real-Time Telemetry, Live Fleet Map, Payment Gateway |
| **Sub-Backend 3** | `8002` | `backend3-helping-services` | `https://backend3-helping-services.onrender.com` | Partner Portal, KYC Verification, Google Sheets/Drive |
| **Sub-Backend 4** | `8003` | `backend4-helping-services` | `https://backend4-helping-services.onrender.com` | Admin KPI Dashboard, Governance, App Killswitch |

---

## 2. Production 24/7 Anti-Sleep Live Ping System

On Render Free and Starter tiers, instances automatically spin down to sleep after **15 minutes of inactivity**, causing initial 30-50s cold starts on incoming user requests.

The **Live Ping Engine** solves this automatically through a distributed multi-layered keepalive mesh:

### How it Works:
1. **Auto-Detection of Render Host**: Every backend detects `RENDER_EXTERNAL_URL` (injected automatically by Render, e.g. `https://helper-fullstack-backend.onrender.com`).
2. **Scheduled Keep-Alive Cadence**: Every 10 minutes (`LIVE_PING_INTERVAL_MINUTES=10`), the internal worker wakes up and fires an HTTP probe against its own `/ping` endpoint.
3. **Ecosystem Cross-Ping Sweep**: The Main Backend simultaneously executes concurrent keep-alive probes against all three sub-backends:
   - `TELEMETRY_SUB_BACKEND_URL/ping`
   - `PARTNER_SUB_BACKEND_URL/api/v1/health/ping`
   - `ADMIN_SUB_BACKEND_URL/api/v1/health/ping`
4. **Self-Healing Exponential Retry**: If any probe encounters a transient failure or non-2xx status code, an accelerated retry probe is scheduled within 30 seconds.
5. **Rolling Telemetry & Latency History**: The last 50 pings, round-trip latencies, success rates, and failure reasons are preserved in memory and exposed via diagnostic endpoints.

### Live Ping API Endpoints (Main Backend)

- **`GET /api/v1/ping`**: Ultra-fast L4/L7 lightweight probe (returns `{"status":"ok","pong":true,...}`).
- **`GET /api/v1/ping/telemetry`**: Full live ping diagnostics, Render environment parameters, success rate, and historical latency metrics.
- **`GET /api/v1/ping/keepalive`**: Compact keepalive status for third-party monitoring services (UptimeRobot, BetterUptime).
- **`POST /api/v1/ping/trigger`**: Dispatches an immediate keep-alive self-ping and runs a full cluster ecosystem sweep.
- **`GET /api/v1/ping/ecosystem`**: Multi-backend cluster connectivity status across all 4 services.

---

## 3. Render Deployment Options

### Option A: One-Click Render Blueprint Deployment (`render.yaml`)

Each repository includes a pre-configured `render.yaml` blueprint.

1. Push all code to your GitHub repositories (`Helper-FullStack-Backend`, `backend2-helping-serivce`, etc.).
2. Go to [dashboard.render.com](https://dashboard.render.com).
3. Click **New +** -> **Blueprint**.
4. Connect your GitHub repository.
5. Render reads `render.yaml` automatically and scaffolds the web service with all build commands, start commands, and environment variable slots.
6. Provide your private MongoDB Atlas connection strings in the environment dashboard and click **Apply**.

---

### Option B: Manual Web Service Creation via Render Dashboard

For deploying each backend individually as a Web Service:

#### Step 1: Create Web Service
1. Click **New +** -> **Web Service**.
2. Select your repository from GitHub.
3. Configure the service settings:
   - **Name**: `helper-fullstack-backend` (or `backend2-helping-service`, etc.)
   - **Region**: `Singapore` (or `Oregon` / `Frankfurt`)
   - **Branch**: `main`
   - **Runtime**: `Node`
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm start`
   - **Plan**: `Starter` (or `Free`)

#### Step 2: Configure Health Check Path
Under **Advanced Settings**:
- **Health Check Path**: `/api/v1/ping` (for Main and Backend 4) or `/ping` (for Backend 2 and 3).
- **Auto-Deploy**: `Yes`

---

## 4. Environment Variables Configuration Matrix

### 1. Main Backend (`helper-fullstack-backend`)

| Variable Name | Sample / Recommended Value | Description |
| :--- | :--- | :--- |
| `NODE_ENV` | `production` | Node.js production runtime optimization |
| `ENVIRONMENT` | `production` | Application environment mode |
| `HOST` | `0.0.0.0` | Bind address for Render containers |
| `PORT` | `10000` | Render standard port (reads dynamic `$PORT`) |
| `BACKEND_CORS_ORIGINS` | `["*"]` or client app URLs | CORS allowed origins |
| `LIVE_PING_ENABLED` | `true` | Enables 24/7 keep-alive background worker |
| `LIVE_PING_INTERVAL_MINUTES` | `10` | Frequency of keepalive cycles |
| `MONGODB_URL` | `mongodb+srv://user:pass@cluster.mongodb.net/?retryWrites=true&w=majority` | Main cluster connection |
| `MONGODB_CORE_URL` | `mongodb+srv://...` | Dedicated Core DB connection |
| `MONGODB_CATALOG_URL` | `mongodb+srv://...` | Dedicated Catalog DB connection |
| `MONGODB_ANALYTICS_URL` | `mongodb+srv://...` | Dedicated Analytics DB connection |
| `JWT_SECRET` | *(64-char high-entropy string)* | User authentication signing key |
| `JWT_EXPIRES_IN` | `7d` | Access token lifespan |
| `OTP_EXPIRES_IN_MINUTES` | `10` | Expiration for registration/login OTPs |
| `ADMIN_SUB_BACKEND_SECRET` | *(Shared Secret Key)* | Zero-trust inter-service authentication |
| `ANALYSIS_ENGINE_SECRET` | *(Shared Secret Key)* | Telemetry engine secret |
| `TELEMETRY_SUB_BACKEND_URL` | `https://backend2-telemetry.onrender.com` | Sub-Backend 2 URL |
| `PARTNER_SUB_BACKEND_URL` | `https://backend3-partner.onrender.com` | Sub-Backend 3 URL |
| `ADMIN_SUB_BACKEND_URL` | `https://backend4-admin.onrender.com` | Sub-Backend 4 URL |
| `REDIS_URL` | `rediss://default:token@host:6379` | Upstash Redis connection string |
| `UPSTASH_REDIS_REST_URL` | `https://...upstash.io` | Upstash REST URL |
| `UPSTASH_REDIS_REST_TOKEN`| *(Upstash REST token)* | Upstash REST auth token |
| `CLOUDFLARE_R2_ACCOUNT_ID`| *(Cloudflare Account ID)* | R2 Object Storage credentials |
| `CLOUDFLARE_R2_ACCESS_KEY_ID` | *(Access Key)* | S3-compatible access key |
| `CLOUDFLARE_R2_SECRET_ACCESS_KEY` | *(Secret Key)* | S3-compatible secret key |
| `CLOUDFLARE_R2_BUCKET_NAME` | `helping-services-uploads` | Storage bucket name |
| `CLOUDFLARE_R2_PUBLIC_URL` | `https://cdn.helpingservices.com` | Public CDN asset URL |
| `SMTP_HOST` | `smtp.gmail.com` | Email delivery host |
| `SMTP_PORT` | `587` | Email delivery port |
| `SMTP_USER` | `helpingservicesteam@gmail.com` | SMTP account |
| `SMTP_PASS` | `(Google App Password)` | 16-character App Password |

---

### 2. Sub-Backend 2 (`backend2-telemetry-orders`)

| Variable Name | Value | Description |
| :--- | :--- | :--- |
| `NODE_ENV` | `production` | Production mode |
| `PORT` | `10000` | Port |
| `LIVE_PING_ENABLED` | `true` | Anti-sleep worker |
| `LIVE_PING_INTERVAL_MINUTES` | `10` | 10 minute cadence |
| `MONGODB_ORDERS_URL` | `mongodb+srv://...` | Orders & billing database |
| `MONGODB_FLEET_URL` | `mongodb+srv://...` | Partner fleet & wallets database |
| `MONGODB_TELEMETRY_URL` | `mongodb+srv://...` | Telemetry & GPS database |
| `MAIN_BACKEND_URL` | `https://helper-fullstack-backend.onrender.com` | Interconnect URL |
| `ADMIN_SUB_BACKEND_SECRET` | *(Shared Secret Key)* | Interconnect secret |
| `ANALYSIS_ENGINE_SECRET` | *(Shared Secret Key)* | Analysis engine secret |
| `RAZORPAY_KEY_ID` | `rzp_live_...` or test key | Razorpay gateway |
| `RAZORPAY_KEY_SECRET` | *(Razorpay Secret)* | Razorpay secret |

---

### 3. Sub-Backend 3 (`backend3-partner-kyc`)

| Variable Name | Value | Description |
| :--- | :--- | :--- |
| `NODE_ENV` | `production` | Production mode |
| `PORT` | `10000` | Port |
| `LIVE_PING_ENABLED` | `true` | Anti-sleep worker |
| `LIVE_PING_INTERVAL_MINUTES` | `10` | 10 minute cadence |
| `MONGODB_CORE_URL` | `mongodb+srv://...` | Shared master catalog/users |
| `MONGODB_PARTNER_URL` | `mongodb+srv://...` | Partner operations database |
| `PARTNER_PORTAL_SECRET` | *(Shared Secret Key)* | Partner security key |
| `ADMIN_SUB_BACKEND_SECRET` | *(Shared Secret Key)* | Admin security key |
| `MAIN_BACKEND_URL` | `https://helper-fullstack-backend.onrender.com` | Main backend link |
| `GOOGLE_SERVICE_ACCOUNT_EMAIL` | `partner-kyc-service@...iam.gserviceaccount.com` | Google Cloud SA |
| `GOOGLE_PRIVATE_KEY` | `"-----BEGIN RSA PRIVATE KEY-----\n..."` | Google SA Private Key |
| `GOOGLE_SHEET_ID` | *(Partner KYC Google Sheet ID)* | Auto-sync sheet |
| `GOOGLE_DRIVE_FOLDER_ID` | *(Aadhaar/PAN Upload Folder ID)* | Document store folder |

---

### 4. Sub-Backend 4 (`backend4-admin-operations`)

| Variable Name | Value | Description |
| :--- | :--- | :--- |
| `NODE_ENV` | `production` | Production mode |
| `PORT` | `10000` | Port |
| `AUTO_PING_ENABLED` | `true` | Anti-sleep worker |
| `AUTO_PING_INTERVAL_MINUTES`| `10` | 10 minute cadence |
| `MONGODB_ADMIN_GOVERNANCE_URL` | `mongodb+srv://...` | Governance & Catalog DB |
| `MONGODB_ADMIN_OPERATIONS_URL` | `mongodb+srv://...` | Operations & Fleet DB |
| `ADMIN_SUB_BACKEND_SECRET` | *(Shared Secret Key)* | Admin bridge secret |
| `ADMIN_ALLOWED_EMAILS` | `["helpingservicesteam@gmail.com"]` | Authorized admin logins |
| `MAIN_BACKEND_URL` | `https://helper-fullstack-backend.onrender.com` | Main backend link |
| `TELEMETRY_SUB_BACKEND_URL`| `https://backend2-telemetry.onrender.com` | Telemetry backend link |
| `PARTNER_SUB_BACKEND_URL` | `https://backend3-partner.onrender.com` | Partner backend link |

---

## 5. MongoDB Atlas Network Whitelist Requirement

Render instances use dynamic outbound IPs. In your **MongoDB Atlas Console**:
1. Navigate to **Network Access** under Security.
2. Ensure `0.0.0.0/0` (Allow Access from Anywhere) is configured, protected by your strong database user password and SSL/TLS encryption.

---

## 6. Post-Deployment Verification Checklist

Once your Render services show the green **Live** badge, perform the following verification commands:

### 1. Test Main Backend Keep-Alive Probe
```bash
curl -s https://helper-fullstack-backend.onrender.com/api/v1/ping
```
**Expected Response**:
```json
{
  "status": "ok",
  "pong": true,
  "project": "Helping Services",
  "version": "1.2.1",
  "uptimeSeconds": 120,
  "memory": { ... }
}
```

### 2. Verify Render Keep-Alive Telemetry
```bash
curl -s https://helper-fullstack-backend.onrender.com/api/v1/ping/telemetry
```
**Expected Response**:
```json
{
  "status": "ok",
  "success": true,
  "data": {
    "workerRunning": true,
    "targetUrl": "https://helper-fullstack-backend.onrender.com/api/v1/ping",
    "intervalMinutes": 10,
    "renderEnvironment": {
      "isRender": true,
      "externalUrl": "https://helper-fullstack-backend.onrender.com"
    },
    "stats": {
      "successRate": "100.0%",
      "lastPingStatus": "SUCCESS"
    }
  }
}
```

### 3. Verify Entire 4-Backend Cluster Interconnection
```bash
curl -s https://helper-fullstack-backend.onrender.com/api/v1/ping/ecosystem
```
**Expected Response**:
```json
{
  "status": "ok",
  "totalBackends": 4,
  "connectedBackends": 4,
  "interconnectionHealthy": true,
  "ecosystem": {
    "backend1_main": { "status": "ok", "port": 8000 },
    "backend2_telemetry": { "status": "connected", "latencyMs": 45 },
    "backend3_partner": { "status": "connected", "latencyMs": 52 },
    "backend4_admin": { "status": "connected", "latencyMs": 48 }
  }
}
```

### 4. Manually Trigger a Live Ping & Ecosystem Sweep
```bash
curl -s -X POST https://helper-fullstack-backend.onrender.com/api/v1/ping/trigger
```

---

## 7. Optional Free External Keep-Alive Integration (Double Safety)

While the internal `LivePingService` keeps the services awake from inside, you can add an external ping from [UptimeRobot](https://uptimerobot.com) or [cron-job.org](https://cron-job.org) for zero-cost redundant keepalive:
- **Monitor Type**: `HTTP(s)`
- **URL**: `https://helper-fullstack-backend.onrender.com/api/v1/ping/keepalive`
- **Monitoring Interval**: `5 minutes`
