# Helping Services — Master Production API Reference
## Complete Verified Endpoints & Payloads for User App, Partner App & Admin Panel

Every endpoint, path, query parameter, HTTP method, and JSON schema below is verified directly against the live source code and Zod validation schemas across all four production Render services.

---

## 1. Production Base URLs & Service Topology

| Service | Production Base URL (Render) | WebSocket Stream URL | Local Port | Responsibility |
| :--- | :--- | :--- | :---: | :--- |
| **Main Backend** (`main`) | `https://helper-fullstack-backend-selc.onrender.com/api/v1` | `—` (SSE `/ping/stream`) | `8000` | User Auth, Profile, Personalized Catalog/Feed, Cart, Checkout, Notifications, Ratings, R2 Uploads, Security, App Control |
| **Sub-Backend 2** (`telemetry`) | `https://backend2-helping-serivce.onrender.com/api/v1` | `wss://backend2-helping-serivce.onrender.com/ws` | `8001` | Quick Commerce / Assignment / Print Ordering, Bill Calculation, Razorpay Payments, Geospatial Tracking, Device Analysis |
| **Sub-Backend 3** (`partner`) | `https://backend3-helping-services.onrender.com/api/v1` | `wss://backend3-helping-services.onrender.com/ws/partner` | `8002` | Partner KYC Onboarding, Partner Auth (`Pxxxxx`), Duty & Shift Roster, Dispatch Radar, Dual-Phase OTP, Virtual Wallet, SOS |
| **Sub-Backend 4** (`admin`) | `https://backend4-helping-services.onrender.com/api/v1` | `wss://backend4-helping-services.onrender.com/ws/admin` | `8003` | Admin OTP Auth, KPI Overview, Partner KYC Approvals, Withdrawals Approval, Support Tickets, Killswitch, Mappls Routing, 2-DB Bridge |

### Standard Request Headers

```http
Content-Type: application/json
Authorization: Bearer <JWT_TOKEN>
```

> **Inter-Service Shared Secrets** (for backend-to-backend internal routes only):
> `x-admin-sub-backend-secret`, `x-engine-secret`, `x-partner-portal-secret`

---

# PART 1: User App API Endpoints

Used by **`helping-services-user-app`** across **Main Backend** (`https://helper-fullstack-backend-selc.onrender.com/api/v1`) and **Sub-Backend 2** (`https://backend2-helping-serivce.onrender.com/api/v1`).

---

## 1.1 System Guard, App Control, Version & Live Ping *(Main Backend)*

### GET `/app-control?app=user`
Checks whether the User App is operational or paused in maintenance mode before rendering UI. *(Public)*

- **Response (200 OK)**:
```json
{
  "success": true,
  "user_app": {
    "is_stopped": false,
    "title": "App Operational",
    "message": "All systems operational.",
    "stopped_at": null
  }
}
```

### GET `/version/check?platform=user_app&version=1.2.1`
Checks semantic client version compatibility (`platform`: `user_app` | `partner_portal` | `admin_panel`). *(Public)*

- **Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "platform": "user_app",
    "clientVersion": "1.2.1",
    "mainBackendVersion": "1.2.1",
    "isCompatible": true,
    "updateAvailable": false,
    "forceUpdate": false
  }
}
```

### GET `/ping`
Ultra-lightweight heartbeat probe for UI header latency indicators (`Live · Xms`). *(Public)*

- **Response (200 OK)**:
```json
{
  "status": "ok",
  "pong": true,
  "project": "Helping Services",
  "version": "1.2.1",
  "runtime": "Node.js v22.0.0",
  "uptimeSeconds": 1420,
  "timestamp": "2026-12-03T15:00:00.000Z",
  "memory": {
    "rssMb": 124.5,
    "heapUsedMb": 38.2,
    "heapTotalMb": 48.0
  }
}
```

### POST `/ping/presence`
Submits active user foreground/background presence & battery level. *(Auth: User JWT)*

- **Request Body**:
```json
{
  "appState": "active",
  "batteryLevel": 84,
  "deviceModel": "iPhone 15",
  "networkType": "wifi"
}
```
- **Response (200 OK)**:
```json
{
  "success": true,
  "message": "Live presence heartbeat recorded.",
  "data": {
    "userId": "6735c029486c4f0012a9b311",
    "role": "user",
    "appState": "active",
    "lastSeenAt": "2026-12-03T15:00:00.000Z"
  }
}
```

---

## 1.2 User Registration, OTP Login & Logout *(Main Backend)*

### POST `/auth/register`
Initiates customer account creation and sends a 6-digit verification OTP via email. *(Public, Rate-limited)*

- **Request Body** (`registerSchema`):
```json
{
  "name": "Aarav Sharma",
  "dob": "2004-08-15",
  "gender": "male",
  "currentAddress": "Room 402, Nilgiri Hostel, IIT Delhi",
  "permanentAddress": "24 Park Street, Kolkata, WB 700016",
  "mobile": "9876543210",
  "email": "aarav.sharma@iitd.ac.in",
  "collegeName": "IIT Delhi"
}
```
> **Validation Rules**: `gender`: `male` | `female` | `other`, `mobile`: 10 digits matching `/^[6-9]\d{9}$/`.

- **Response (201 Created)**:
```json
{
  "success": true,
  "message": "Registration initiated. Verification OTP has been sent to your email.",
  "data": {
    "email": "aarav.sharma@iitd.ac.in"
  }
}
```

### POST `/auth/register/verify-otp`
Verifies 6-digit registration OTP, activates account, and returns JWT Bearer token. *(Public)*

- **Request Body**:
```json
{
  "email": "aarav.sharma@iitd.ac.in",
  "otp": "492817"
}
```
- **Response (201 Created)**:
```json
{
  "success": true,
  "message": "Registration completed successfully.",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "_id": "6735c029486c4f0012a9b311",
      "name": "Aarav Sharma",
      "email": "aarav.sharma@iitd.ac.in",
      "mobile": "9876543210",
      "role": "user",
      "collegeName": "IIT Delhi",
      "isProfileComplete": false
    }
  }
}
```

### POST `/auth/register/resend-otp`
Resends verification OTP to a pending email registration. *(Public, Rate-limited)*

- **Request Body**:
```json
{
  "email": "aarav.sharma@iitd.ac.in"
}
```
- **Response (200 OK)**:
```json
{
  "success": true,
  "message": "Verification OTP resent successfully."
}
```

### POST `/auth/login/request-otp`
Requests a passwordless 6-digit login OTP for an existing customer. *(Public, Rate-limited)*

- **Request Body**:
```json
{
  "email": "aarav.sharma@iitd.ac.in"
}
```
- **Response (200 OK)**:
```json
{
  "success": true,
  "message": "Login OTP sent to your registered email.",
  "data": {
    "email": "aarav.sharma@iitd.ac.in"
  }
}
```

### POST `/auth/login/verify-otp`
Verifies login OTP and returns session JWT token. *(Public, Rate-limited)*

- **Request Body**:
```json
{
  "email": "aarav.sharma@iitd.ac.in",
  "otp": "829104"
}
```
- **Response (200 OK)**:
```json
{
  "success": true,
  "message": "Login successful.",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "_id": "6735c029486c4f0012a9b311",
      "name": "Aarav Sharma",
      "email": "aarav.sharma@iitd.ac.in",
      "role": "user"
    }
  }
}
```

### POST `/auth/logout`
Invalidates and blacklists current JWT token in Upstash Redis. *(Auth: User JWT)*

- **Request Body**: None
- **Response (200 OK)**:
```json
{
  "success": true,
  "message": "Logged out successfully."
}
```

---

## 1.3 User Profile, Mobile Verification, GPS & Device Telemetry *(Main Backend)*

### GET `/users/me`
Retrieves authenticated customer profile. *(Auth: User JWT)*

- **Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "_id": "6735c029486c4f0012a9b311",
    "name": "Aarav Sharma",
    "email": "aarav.sharma@iitd.ac.in",
    "mobile": "9876543210",
    "currentAddress": "Room 402, Nilgiri Hostel, IIT Delhi",
    "collegeName": "IIT Delhi",
    "course": "UG",
    "department": "Computer Science",
    "isProfileComplete": true
  }
}
```

### POST `/users/profile/complete`
Completes academic/personal onboarding fields used to prime **Algorithm 1**. *(Auth: User JWT)*

- **Request Body** (`completeProfileSchema`):
```json
{
  "height": 175,
  "weight": 68,
  "course": "UG",
  "department": "Computer Science"
}
```
> **Validation Rules**: `height` (`30–300` cm), `weight` (`20–400` kg), `course`: `UG` | `PG`.

- **Response (200 OK)**:
```json
{
  "success": true,
  "message": "Profile completed successfully.",
  "data": {
    "_id": "6735c029486c4f0012a9b311",
    "course": "UG",
    "department": "Computer Science",
    "isProfileComplete": true
  }
}
```

### PATCH `/users/me`
Updates editable user profile fields (`email` and `mobile` are immutable here). *(Auth: User JWT)*

- **Request Body**:
```json
{
  "name": "Aarav Sharma",
  "currentAddress": "Room 405, Nilgiri Hostel, IIT Delhi",
  "collegeName": "IIT Delhi",
  "department": "Computer Science"
}
```
- **Response (200 OK)**:
```json
{
  "success": true,
  "message": "Profile updated successfully.",
  "data": { "_id": "6735c029486c4f0012a9b311", "currentAddress": "Room 405, Nilgiri Hostel, IIT Delhi" }
}
```

### POST `/users/mobile/request-otp` & POST `/users/mobile/verify-otp`
Two-step verified mobile number change via OTP to registered email. *(Auth: User JWT)*

- **Step 1 Request Body** (`/mobile/request-otp`):
```json
{
  "newMobile": "9123456789"
}
```
- **Step 2 Request Body** (`/mobile/verify-otp`):
```json
{
  "otp": "519204"
}
```
- **Response (200 OK)**:
```json
{
  "success": true,
  "message": "Mobile number updated successfully.",
  "data": { "mobile": "9123456789" }
}
```

### POST `/users/location`
Submits customer GPS coordinates for delivery proximity and streams to telemetry engine. *(Auth: User JWT)*

- **Request Body** (`updateLocationSchema`):
```json
{
  "latitude": 28.5458,
  "longitude": 77.1926,
  "accuracy": 4.2,
  "altitude": 216,
  "speed": 0,
  "heading": 180,
  "batteryLevel": 82,
  "isMocked": false,
  "activity": "still",
  "address": "Nilgiri Hostel, IIT Delhi"
}
```
- **Response (200 OK)**:
```json
{
  "success": true,
  "message": "Real-time location updated and streamed to Admin Sub-Backend.",
  "data": { "latitude": 28.5458, "longitude": 77.1926 },
  "forwardedToAdminSubBackend": true
}
```

### POST `/users/device-telemetry`
Reports device OS/hardware integrity check (emulator/root detection). *(Auth: User JWT)*

- **Request Body** (`recordDeviceSchema`):
```json
{
  "osName": "android",
  "osVersion": "14",
  "deviceBrand": "Samsung",
  "deviceModel": "Galaxy S24",
  "deviceType": "mobile",
  "appVersion": "2.0.0",
  "networkType": "wifi",
  "batteryLevel": 82,
  "lowPowerMode": false,
  "isEmulator": false,
  "isRootedOrJailbroken": false
}
```
> **Valid `osName`**: `ios` | `android` | `web` | `windows` | `macos` | `linux` | `other`.

### DELETE `/users/me`
Soft-deletes the authenticated customer account. *(Auth: User JWT)*

---

## 1.4 Catalog, Personalized Feed, Weighted Search & Categories *(Main Backend)*

### GET `/categories` & GET `/categories/:slug`
Retrieves all active taxonomy categories with item counts and paired accessory categories. *(Public)*

- **Response (200 OK)**:
```json
{
  "success": true,
  "count": 4,
  "data": [
    {
      "_id": "cat_01",
      "name": "Electronics",
      "slug": "electronics",
      "icon": "smartphone",
      "accessoryCategories": ["chargers", "cases"],
      "isActive": true
    }
  ]
}
```

### GET `/products/feed?page=1&limit=20&category=electronics`
Personalized shopping feed combining **Algorithm 1 (Academic Affinity)**, **Algorithm 2 (Cart Dwell Boost)**, and cold-start popularity. *(Auth: Optional Bearer JWT)*

- **Response (200 OK)**:
```json
{
  "success": true,
  "strategy": "personalized_interest_cart_dwell",
  "data": [
    {
      "_id": "prod_iphone_15_pro",
      "title": "Apple iPhone 15 Pro",
      "sku": "IPH-15P-128",
      "price": 129900,
      "discountPrice": 124900,
      "category": "electronics",
      "brand": "Apple",
      "stock": 14,
      "feedScore": 85.0,
      "rankingFactors": {
        "baseScore": 10,
        "academicMatch": 30,
        "interestMatch": 15,
        "cartDwellBoost": 25,
        "engineBoost": 0,
        "popularityBoost": 5
      }
    }
  ],
  "pagination": { "total": 1, "page": 1, "totalPages": 1 }
}
```

### GET `/products/search?q=iphpne&category=electronics&brand=Apple&minPrice=50000&maxPrice=150000&inStockOnly=true&sortBy=relevance&page=1&limit=20`
Weighted multi-field search with Damerau-Levenshtein typo tolerance and dynamic facets. *(Auth: Optional)*

- **Response (200 OK)**:
```json
{
  "success": true,
  "query": "iphpne",
  "correctedQuery": "iphone",
  "data": [
    {
      "_id": "prod_iphone_15_pro",
      "title": "Apple iPhone 15 Pro",
      "price": 124900,
      "searchScore": 9.4,
      "rankingFactors": { "textMatchScore": 4.8, "typoPenalty": -0.2, "inStockBoost": 2.3 }
    }
  ],
  "facets": {
    "categories": [{ "category": "electronics", "count": 18 }],
    "brands": [{ "brand": "Apple", "count": 12 }],
    "priceRange": { "min": 52999, "max": 149999 }
  },
  "pagination": { "total": 18, "page": 1, "totalPages": 1 }
}
```

### GET `/products/search/suggest?q=iph&limit=8`
Typeahead auto-complete grouped by matching titles, categories, and brands. *(Public)*

### GET `/products/search/trending?limit=10`
Live trending campus search keywords. *(Public)*

### GET `/products/search/recent?limit=10` & DELETE `/products/search/recent`
Retrieves or clears authenticated customer's recent search history. *(Auth: User JWT)*

### GET `/products?category=...&search=...&minPrice=...&maxPrice=...&isFeatured=true&page=1&limit=20`
Standard filtered catalog browser. *(Public)*

### GET `/products/:id` & GET `/products/:id/suggestions`
Retrieves product details and **Algorithm 3** chained compatible accessory recommendations based on current product + items already in user's cart. *(Auth: Optional)*

---

## 1.5 Cart & Dwell-Time Management *(Main Backend)*

### GET `/cart`
Retrieves customer's active cart with real-time per-item `dwellMinutes` and urgency flag `hasDwellingItems`. *(Auth: User JWT)*

- **Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "userId": "6735c029486c4f0012a9b311",
    "items": [
      {
        "productId": "prod_iphone_15_pro",
        "title": "Apple iPhone 15 Pro",
        "category": "electronics",
        "price": 124900,
        "quantity": 1,
        "addedAt": "2026-12-03T14:30:00.000Z",
        "dwellMinutes": 30
      }
    ],
    "totalAmount": 124900,
    "itemCount": 1,
    "hasDwellingItems": true
  }
}
```

### POST `/cart/items`
Adds or increments an item in cart and records `addedAt` timestamp for Algorithm 2 dwell scoring. *(Auth: User JWT)*

- **Request Body** (`addToCartSchema`):
```json
{
  "productId": "prod_iphone_15_pro",
  "quantity": 1,
  "attributes": {
    "color": "Natural Titanium",
    "storage": "128GB"
  }
}
```
- **Response (200 OK)**: `{ "success": true, "message": "Item added to cart.", "data": { ... } }`

### DELETE `/cart/items/:productId` & DELETE `/cart`
Removes a single item or clears the entire cart. *(Auth: User JWT)*

### GET `/cart/recommendations`
Returns contextual cross-sell accessory suggestions based on the current cart contents. *(Auth: User JWT)*

---

## 1.6 Standard Order Checkout & Tracking *(Main Backend)*

### POST `/orders/checkout`
Converts customer's active Main Backend cart into an order, locks stock, and initializes tracking history. *(Auth: User JWT)*

- **Request Body** (`checkoutOrderSchema`):
```json
{
  "shippingAddress": {
    "street": "Nilgiri Block, IIT Campus",
    "city": "New Delhi",
    "state": "Delhi",
    "pincode": "110016",
    "collegeName": "IIT Delhi",
    "hostelRoom": "Room 402",
    "landmark": "Near SAC Gate",
    "contactPhone": "9876543210"
  },
  "paymentMethod": "upi"
}
```
> **Valid `paymentMethod`**: `cod` | `upi` | `card` | `wallet`. `pincode` must be 6 digits; `contactPhone` must be 10 digits.

- **Response (201 Created)**:
```json
{
  "success": true,
  "message": "Order placed successfully.",
  "data": {
    "_id": "6735c129...",
    "orderNumber": "ORD-20261203-A1B2C3",
    "totalAmount": 124900,
    "status": "confirmed",
    "paymentMethod": "upi",
    "paymentStatus": "completed"
  }
}
```

### GET `/orders?page=1&limit=20&status=confirmed` & GET `/orders/:id`
Retrieves paginated customer order history or single order tracking timeline (`status`: `pending` | `confirmed` | `processing` | `out_for_delivery` | `delivered` | `cancelled`). *(Auth: User JWT)*

### PATCH `/orders/:id/cancel`
Cancels an unshipped order and restores stock. *(Auth: User JWT)*

- **Request Body**:
```json
{
  "reason": "Ordered wrong adapter wattage"
}
```

---

## 1.7 Real-Time Hyperlocal Orders, Print/Xerox, Assignment Writing & Razorpay *(Sub-Backend 2)*

Base URL: `https://backend2-helping-serivce.onrender.com/api/v1`

### POST `/orders/calculate-bill`
Pre-calculates delivery fee, rush surcharge, and ₹30 minimum check before placing an order.

- **Request Body**:
```json
{
  "userId": "6735c029486c4f0012a9b311",
  "items": [
    { "productId": "prod_20w_adapter", "quantity": 1 }
  ],
  "approxDistanceMeters": 1200
}
```

### POST `/orders`
Places a real-time hyperlocal quick-commerce order and rings partners within a 2.5km concentric radius.

- **Request Body** (`createOrderSchema`):
```json
{
  "userId": "6735c029486c4f0012a9b311",
  "userName": "Aarav Sharma",
  "userEmail": "aarav.sharma@iitd.ac.in",
  "userPhone": "9876543210",
  "items": [
    { "productId": "prod_20w_adapter", "quantity": 1 }
  ],
  "latitude": 28.5458,
  "longitude": 77.1926,
  "deliveryAddress": "Room 402, Nilgiri Hostel, IIT Delhi"
}
```
- **Response (201 Created)**: `{ "success": true, "message": "Order created successfully. Searching for nearby partners.", "data": { "orderId": "ORD-...", "status": "SEARCHING_PARTNER", ... } }`

### POST `/orders/calculate-printing-bill` & POST `/orders/printing`
Previews print pricing (`BW ₹2/page`, `COLOR ₹10/page`) and creates a **Document Printing** order (accepts `multipart/form-data` with field `file` OR JSON with `fileBase64`).

- **Request Body** (`createPrintingOrderSchema`):
```json
{
  "userId": "6735c029486c4f0012a9b311",
  "userName": "Aarav Sharma",
  "userEmail": "aarav.sharma@iitd.ac.in",
  "userPhone": "9876543210",
  "latitude": 28.5458,
  "longitude": 77.1926,
  "deliveryAddress": "Room 402, Nilgiri Hostel, IIT Delhi",
  "pageCount": 12,
  "copies": 2,
  "colorMode": "BW",
  "printSides": "DOUBLE",
  "explanation": "Spiral bind on left edge",
  "fileBase64": "JVBERi0xLjQK...",
  "fileName": "operating_systems_notes.pdf",
  "mimeType": "application/pdf"
}
```

### POST `/orders/calculate-assignment-bill` & POST `/orders/assignment`
Calculates handwritten assignment fee (`₹1 writing + ₹1 page per page`) and dispatches a Campus Assignment Writer/Partner.

- **Request Body** (`createAssignmentOrderSchema`):
```json
{
  "userId": "6735c029486c4f0012a9b311",
  "userName": "Aarav Sharma",
  "userEmail": "aarav.sharma@iitd.ac.in",
  "userPhone": "9876543210",
  "latitude": 28.5458,
  "longitude": 77.1926,
  "deliveryAddress": "Room 402, Nilgiri Hostel, IIT Delhi",
  "assignmentText": "Write a 10-page handwritten comparative analysis of OS scheduling algorithms...",
  "explanation": "Leave 1 inch margin on left, black pen headings, blue pen body.",
  "pageCount": 10
}
```

### POST `/orders/:orderId/select-payment` *(alias: `/orders/:orderId/payment-mode`)*
Called within **60 seconds** after partner acceptance to select `ONLINE` (Razorpay) or `OFFLINE` (COD Cash OTP).

- **Request Body**:
```json
{
  "userId": "6735c029486c4f0012a9b311",
  "paymentMode": "ONLINE"
}
```
- **Response (200 OK)** (includes Razorpay order config when `ONLINE`):
```json
{
  "success": true,
  "data": {
    "orderId": "ORD-20261203-01",
    "paymentMode": "ONLINE",
    "razorpayOrderId": "order_P9aB2cD3eF4",
    "razorpayKeyId": "rzp_live_...",
    "currency": "INR",
    "amountInPaise": 25000
  }
}
```

### POST `/orders/:orderId/verify-payment`
Verifies Razorpay signature after payment checkout completes on the client.

- **Request Body**:
```json
{
  "razorpayOrderId": "order_P9aB2cD3eF4",
  "razorpayPaymentId": "pay_P9aBcDeFgHiJk",
  "razorpaySignature": "5d8a19b4c..."
}
```

### GET `/orders/:orderId/live-track`, GET `/orders/:orderId/payment-status`, GET `/orders/user/:userId/active`, GET `/orders/rush-status?latitude=...&longitude=...`
Live ETA, route status, active order retrieval, and surge/rush zone status.

### POST `/orders/:orderId/cancel` & POST `/orders/:orderId/rate`
Customer cancellation (`{ userId, reason }`) and trip rating (`{ userId, rating: 1..5, feedback }`).

---

## 1.8 In-App Notifications, Push Tokens, Ratings & Object Storage *(Main Backend)*

### POST `/notifications/device-token` & DELETE `/notifications/device-token`
Registers/deactivates FCM/APNs push notification token. *(Auth: User JWT)*

- **Request Body** (`POST`):
```json
{
  "token": "fcm_e817a9bc_98124_device_hardware_token",
  "platform": "android",
  "deviceModel": "Samsung Galaxy S24",
  "osVersion": "Android 14",
  "appVersion": "2.0.0"
}
```
- **Request Body** (`DELETE`): `{ "token": "fcm_e817a9bc_98124_device_hardware_token" }`

### GET `/notifications?page=1&limit=20&type=order&isRead=false`
Retrieves paginated notifications (`type`: `system` | `account` | `order` | `promo` | `rating` | `alert`). *(Auth: User JWT)*

### GET `/notifications/unread-count`, PATCH `/notifications/read-all`, PATCH `/notifications/:id/read`, DELETE `/notifications/:id`
Notification badge counts, read markers, and archival. *(Auth: User JWT)*

### GET `/ratings/prompt-status?targetType=app&partnerId=...`, POST `/ratings`, POST `/ratings/dismiss`
Checks weekly/2-day rating dialog eligibility and submits or dismisses star rating. *(Auth: User JWT)*

- **POST `/ratings` Request Body**:
```json
{
  "targetType": "partner",
  "partnerId": "P10001",
  "rating": 5,
  "feedbackText": "Very polite and arrived right at Nilgiri main gate."
}
```
- **POST `/ratings/dismiss` Request Body**:
```json
{
  "targetType": "app"
}
```

### POST `/uploads/presigned-url`
Generates a signed Cloudflare R2 / Supabase S3 URL for client-side uploads (`folder`: `products` | `avatars` | `documents` | `general`). *(Auth: User JWT)*

- **Request Body**:
```json
{
  "fileName": "student_avatar.jpg",
  "contentType": "image/jpeg",
  "folder": "avatars"
}
```

---

# PART 2: Partner App API Endpoints

Primary Base URL: **`https://backend3-helping-services.onrender.com/api/v1`** (Sub-Backend 3)  
WebSocket Stream: **`wss://backend3-helping-services.onrender.com/ws/partner?token=<PARTNER_JWT>`**

---

## 2.1 Partner App Guard & KYC Onboarding *(Sub-Backend 3 / Main Backend)*

### GET `https://helper-fullstack-backend-selc.onrender.com/api/v1/app-control?app=partner`
*(Or Admin Backend `GET https://backend4-helping-services.onrender.com/api/v1/app-control/status?app=partner`)* — Checks if Partner App dispatch is active or halted by Admin Killswitch. *(Public)*

- **Response (200 OK)**:
```json
{
  "success": true,
  "partner_app": {
    "is_stopped": false,
    "title": "Partner Operations Active",
    "message": "Fleet dispatch running normally.",
    "stopped_at": null
  }
}
```

### POST `/auth/register/send-otp`
Step 1 of KYC: Sends 6-digit email verification OTP to applicant partner. *(Public)*

- **Request Body**:
```json
{
  "name": "Vikram Singh",
  "email": "vikram.delivery@iitd.ac.in"
}
```
- **Response (200 OK)**: `{ "success": true, "message": "Verification OTP sent to vikram.delivery@iitd.ac.in" }`

### POST `/auth/register/verify-email-otp`
Step 2 of KYC: Verifies applicant's 6-digit email code before unlocking final KYC submission. *(Public)*

- **Request Body**:
```json
{
  "email": "vikram.delivery@iitd.ac.in",
  "otp": "616596"
}
```

### POST `/auth/resend-otp`
Resends verification or password reset OTP (`purpose`: `verification` | `forgot_password` | `login`). *(Public)*

- **Request Body**:
```json
{
  "email": "vikram.delivery@iitd.ac.in",
  "purpose": "verification"
}
```

### POST `/auth/register/submit-kyc`
Step 3 of KYC: Submits applicant Aadhaar, PAN, college info, and base64/URL photos. Uploads documents to Google Drive, appends row to Operations Google Sheet, and queues for Admin approval. *(Public)*

- **Request Body** (`submitPartnerKycSchema`):
```json
{
  "name": "Vikram Singh",
  "gender": "male",
  "phone": "9811223344",
  "address": "Vindhyachal Hostel, Room 112, IIT Delhi",
  "email": "vikram.delivery@iitd.ac.in",
  "aadharNumber": "123456789012",
  "panCardNumber": "ABCDE1234F",
  "collegeName": "IIT Delhi",
  "collegeRollNumber": "2024EE10291",
  "department": "Electrical Engineering",
  "aadharCardPhoto": "data:image/jpeg;base64,/9j/4AAQSkZJRg...",
  "panCardPhoto": "data:image/jpeg;base64,/9j/4AAQSkZJRg...",
  "liveCapturePhoto": "data:image/jpeg;base64,/9j/4AAQSkZJRg...",
  "transportMode": "cycle",
  "emergencyContactName": "Rajesh Singh",
  "emergencyContactPhone": "9811220000"
}
```
> **Validation Rules**: `aadharNumber`: exactly 12 digits, `panCardNumber`: `^[A-Z]{5}[0-9]{4}[A-Z]{1}$`, `phone`: 10 digits, `transportMode`: `cycle` | `walk`.
> *(Alternative compatibility alias `POST /auth/signup/partner` accepts `snake_case` keys like `full_name`, `aadhaar_number`, `pan_number`, `college`, `delivery_mode`, `aadhaar_url`, `pan_url`, `selfie_url`.)*

- **Response (201 Created)**:
```json
{
  "success": true,
  "message": "Thank you for joining us! KYC submitted successfully and sent for admin verification.",
  "data": {
    "draftId": "DRAFT-1733219000-A1B2",
    "kycStatus": "submitted",
    "approvalStatus": "pending"
  }
}
```

### GET `/auth/application-status?identifier=vikram.delivery@iitd.ac.in`
Checks KYC approval status using `email`, `phone`, `draftId`, or approved `partnerId`. *(Public)*

- **Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "name": "Vikram Singh",
    "email": "vikram.delivery@iitd.ac.in",
    "partnerId": "P10001",
    "kycStatus": "verified",
    "approvalStatus": "approved",
    "rejectionReason": null
  }
}
```

---

## 2.2 Partner Authentication & Credential Lifecycle *(Sub-Backend 3)*

### POST `/auth/login` *(alias: POST `/auth/partner/login`)*
Authenticates approved partner using **6-digit Partner ID (`Pxxxxx`) OR registered email** + password. *(Public)*

- **Request Body** (`/auth/login`):
```json
{
  "identifier": "P10001",
  "password": "TempPass#89"
}
```
> *(If using `/auth/partner/login`, accepts `{ "partner_id_or_email": "P10001", "password": "..." }` and returns `{ access_token, token_type: "bearer", partner }`.)*

- **Response (200 OK)**:
```json
{
  "success": true,
  "message": "Partner authenticated successfully",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "partner": {
      "partnerId": "P10001",
      "name": "Vikram Singh",
      "email": "vikram.delivery@iitd.ac.in",
      "phone": "9811223344",
      "transportMode": "cycle",
      "tier": "bronze",
      "isOnline": false,
      "approvalStatus": "approved",
      "rating": 5.0,
      "reputationScore": 100
    }
  }
}
```

### POST `/auth/forgot-password/request-otp` & POST `/auth/forgot-password/reset`
Password recovery via registered email 6-digit OTP. *(Public)*

- **Step 1 Request Body** (`/request-otp`): `{ "email": "vikram.delivery@iitd.ac.in" }`
- **Step 2 Request Body** (`/reset`):
```json
{
  "email": "vikram.delivery@iitd.ac.in",
  "otp": "741852",
  "newPassword": "NewStrongPassword#2026"
}
```

### POST `/auth/change-password` *(alias: PUT `/partner/change-password`)*
Rotates partner password while signed in. *(Auth: Partner JWT)*

- **Request Body** (`/auth/change-password`):
```json
{
  "oldPassword": "TempPass#89",
  "newPassword": "NewStrongPassword#2026"
}
```
> *(`/partner/change-password` accepts `previous_password` and `new_password`.)*

### GET `/auth/me`, PATCH `/auth/profile`, POST `/auth/logout`, DELETE `/auth/delete-account`
Profile retrieval/update (`{ name?, phone?, address?, emergencyContactName?, emergencyContactPhone?, collegeRollNumber?, department? }`), token blacklisting on logout, and soft deletion (`isDeleted: true`). *(Auth: Partner JWT)*

---

## 2.3 Duty Toggle, Shifts, Transport Mode & Telemetry Heartbeat *(Sub-Backend 3)*

### GET `/partner/me` & PUT `/partner/me`
Retrieves or updates partner profile including `partner_profile` (`delivery_mode`, `college`, `aadhaar_url`, `pan_url`, `selfie_url`). *(Auth: Partner JWT)*

- **PUT `/partner/me` Request Body**:
```json
{
  "delivery_mode": "cycle",
  "phone": "9811223344",
  "current_address": "Vindhyachal Hostel, IIT Delhi"
}
```

### POST `/partner/app-event`
Logs foreground/background transitions with battery percentage, charging flag, online state, and GPS coordinates. *(Auth: Partner JWT)*

- **Request Body** (`appOpenEventSchema`):
```json
{
  "eventType": "app_open",
  "batteryPercentage": 88,
  "isCharging": false,
  "isOnline": true,
  "appState": "foreground",
  "latitude": 28.5458,
  "longitude": 77.1926,
  "deviceOs": "Android 14"
}
```
> **`eventType`**: `app_open` | `app_background` | `app_close` | `location_ping` | `duty_toggle`.

### POST `/partner/duty/toggle` *(alias: PATCH `/partner/toggle-online?is_online=true`)*
Switches partner online/offline status; **GPS coordinates are mandatory** to go online. *(Auth: Partner JWT)*

- **Request Body** (`toggleDutyStatusSchema`):
```json
{
  "isOnline": true,
  "latitude": 28.5458,
  "longitude": 77.1926,
  "transportMode": "cycle",
  "batteryLevel": 88
}
```
- **Response (200 OK)**: `{ "success": true, "message": "Partner duty status is now ONLINE", "data": { "partnerId": "P10001", "isOnline": true, ... } }`

### PATCH `/partner/transport-mode`
Switches transit speed calculations between `cycle` (`15 km/h`) and `walk` (`4.5 km/h`). *(Auth: Partner JWT)*

- **Request Body**:
```json
{
  "transportMode": "cycle"
}
```

### POST `/partner/ping` *(aliases: `/partner/live-ping`, `/partner/heartbeat`, `PUT /partner/me/location`)*
High-frequency GPS + device telemetry heartbeat. Updates Partner DB, streams to Sub-Backend 2, broadcasts `ORDER_LIVE_LOCATION` over WebSocket if active order exists, and returns live `nearbyRingingOrdersCount` (1km radius). *(Auth: Partner JWT)*

- **Request Body**:
```json
{
  "latitude": 28.5482,
  "longitude": 77.1915,
  "accuracyMeters": 4.5,
  "speedMps": 4.1,
  "heading": 182,
  "batteryLevel": 86,
  "isCharging": false,
  "isOnline": true,
  "appState": "foreground",
  "deviceOs": "Android 14",
  "activeOrderId": "ORD-20261203-8392"
}
```
- **Response (200 OK)**:
```json
{
  "success": true,
  "message": "Live ping acknowledged successfully.",
  "data": {
    "partnerId": "P10001",
    "isOnline": true,
    "batteryLevel": 86,
    "location": { "latitude": 28.5482, "longitude": 77.1915, "updated_at": "2026-12-03T15:10:00.000Z" },
    "activeOrderId": "ORD-20261203-8392",
    "nearbyRingingOrdersCount": 2,
    "serverTime": "2026-12-03T15:10:00.000Z"
  }
}
```
> Also available as `GET /partner/ping` (no body) to fetch latest recorded ping & ringing count.

### Shift Roster: POST `/partner/shift/start`, POST `/partner/shift/break`, POST `/partner/shift/end`, GET `/partner/shift/current`, GET `/partner/shift/history`
Clock-in/out & break management (`start`/`end` break rejects with `400` if `activeOrderId != null`). *(Auth: Partner JWT)*

- **Start Shift** (`/shift/start`): `{ "latitude": 28.5458, "longitude": 77.1926, "batteryLevel": 92 }`
- **Toggle Break** (`/shift/break`): `{ "action": "start", "reason": "Lunch break" }` (`action`: `start` | `end`)
- **End Shift** (`/shift/end`): `{ "latitude": 28.5458, "longitude": 77.1926, "batteryLevel": 64 }`

---

## 2.4 Dispatch Radar, Mutex Order Acceptance, Dual-Phase OTP & Print/Mercy *(Sub-Backend 3)*

### GET `/partner/orders/incoming?latitude=28.5458&longitude=77.1926&radiusMeters=2500`
*(Aliases: `GET /orders/available`, `GET /partner/ringing-orders` for <=1km)* — Lists unassigned orders in range, with Haversine distance, mode-specific ETA, and 5:1/₹500 COD eligibility lock status. *(Auth: Partner JWT)*

- **Response (200 OK)**:
```json
{
  "success": true,
  "message": "Retrieved 1 incoming order offer(s)",
  "data": [
    {
      "orderId": "ORD-20261203-8392",
      "subtotal": 124900,
      "deliveryFee": 22,
      "totalAmount": 124922,
      "deliveryAddress": "Room 402, Nilgiri Hostel, IIT Delhi",
      "latitude": 28.5458,
      "longitude": 77.1926,
      "distanceMeters": 680,
      "estimatedTravelSeconds": 223,
      "itemsSummary": [{ "title": "Apple iPhone 15 Pro", "quantity": 1 }],
      "isEligible": true
    }
  ]
}
```

### POST `/partner/orders/:orderId/accept` *(alias: PATCH `/orders/:orderId/accept`)*
Claims order atomically via Redis distributed lock (`lock:order:{orderId}`, 15s TTL). Returns `409 Conflict` if another partner claimed it first. Moves order to `PAYMENT_PENDING` (60s customer selection timer). *(Auth: Partner JWT)*

- **Request Body**:
```json
{
  "latitude": 28.5458,
  "longitude": 77.1926
}
```

### POST `/partner/orders/:orderId/reject`
Declines an incoming order offer and stops notifications for this partner. *(Auth: Partner JWT)*

- **Request Body**:
```json
{
  "reason": "Bicycle flat tire near main gate"
}
```

### GET `/partner/orders/active`, GET `/partner/orders/:orderId`, GET `/orders/:orderId/live-location`, GET `/partner/orders/history?page=1&limit=20&status=DELIVERED`
Fetches active trip, Core DB enriched order view (customer & pickup hub details), live partner-customer distance, and paginated history. *(Auth: Partner JWT)*

### POST `/partner/orders/:orderId/reached`
Marks arrival at customer (`stage: "cash"` during `CASH_COLLECTION_IN_PROGRESS` or `"delivery"` during `DELIVERY_IN_PROGRESS`) and generates/dispatches 6-digit OTP to customer. *(Auth: Partner JWT)*

- **Request Body**:
```json
{
  "stage": "delivery"
}
```

### POST `/partner/orders/:orderId/verify-cash-otp`
Phase 1 (Offline COD orders only): Verifies customer's 6-digit Cash Collection OTP, increments `pendingCashHold` by order amount, and advances status to `CASH_COLLECTED`. *(Auth: Partner JWT)*

- **Request Body**:
```json
{
  "otp": "482910"
}
```

### POST `/partner/orders/:orderId/confirm-pickup` *(Print hardcopy alias: PATCH `/orders/:orderId/pickup-document`)*
Phase 2: Confirms physical item pickup from Campus Hub (`PAID` / `CASH_COLLECTED` ➔ `DELIVERY_IN_PROGRESS`), starts travel deadline countdown (`deliveryTripExpiresAt`), and pre-generates 6-digit Delivery OTP. *(Auth: Partner JWT)*

- **Request Body**: None (`{}`)

### GET `/orders/:orderId/document` & GET `/orders/:orderId/download-document`
For `print_service` orders: views print specs (`num_pages`, `num_copies`, `color_mode`, `paper_size`, `is_double_sided`, `binding_type`, `special_instructions`) and streams PDF download. *(Auth: Partner JWT)*

### POST `/partner/orders/:orderId/verify-delivery-otp`
Phase 3 (Final): Verifies customer's 6-digit Delivery OTP, completes trip (`DELIVERED`), checks deadline for `-5` reputation penalty, releases `activeOrderId`, credits Tier delivery fee (`₹15` Bronze / `₹18` Silver / `₹22` Gold) to Virtual Wallet, and broadcasts `WALLET_CREDITED`. *(Auth: Partner JWT)*

- **Request Body**:
```json
{
  "otp": "837194"
}
```

### POST `/partner/orders/:orderId/mercy-extension`
Requests the one-time travel deadline extension (`300s–600s` clamped based on remaining distance and mode speed) to avoid unexcused delay penalty. *(Auth: Partner JWT)*

- **Request Body** (`requestMercyExtensionSchema`):
```json
{
  "stage": "delivery",
  "remainingDistanceMeters": 450,
  "reason": "Campus security gate ID queue"
}
```

### Sub-Backend 2 Specialized Stage Updates *(Base URL: Sub-Backend 2)*
For Print / Assignment specialty orders originating on Backend 2:
- **POST `/orders/:orderId/assignment/stage`**: `{ "partnerId": "P10001", "stage": "BUYING_PAGES" | "WRITING_ASSIGNMENT" | "OUT_FOR_DELIVERY" }`
- **POST `/orders/:orderId/printing/stage`**: `{ "partnerId": "P10001", "stage": "PRINTING_IN_PROGRESS" | "OUT_FOR_DELIVERY" }`
- **POST `/orders/:orderId/proximity-ring`**: `{ "partnerId": "P10001", "partnerLatitude": 28.5458, "partnerLongitude": 77.1926 }` (triggers arrival ring when <150m from customer)

---

## 2.5 Virtual Wallet, 5:1 Fairness, Cash Settlement & Withdrawals *(Sub-Backend 3)*

### GET `/partner/wallet`
Retrieves virtual balance, `withdrawableBalance` (`virtualBalance - pendingCashHold`), `pendingWithdrawal`, `pendingCashHold`, dual earnings (`onlineEarnings` vs `offlineEarnings` vs `combinedTotalEarnings`), activation state, and recent 50 transactions. *(Auth: Partner JWT)*

- **Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "partnerId": "P10001",
    "isActivated": true,
    "activationStatus": "active",
    "virtualBalance": 2450,
    "pendingWithdrawal": 0,
    "pendingCashHold": 180,
    "withdrawableBalance": 2270,
    "onlineEarnings": 1950,
    "offlineEarnings": 500,
    "combinedTotalEarnings": 2450,
    "payoutDetails": { "type": "upi", "upiId": "vikram@okaxis" },
    "transactions": []
  }
}
```

### POST `/partner/wallet/activate` & PUT `/partner/wallet/payout-details`
First-time wallet activation (unlocking withdrawals) or updating payout credentials; syncs to Operations Google Sheet. *(Auth: Partner JWT)*

- **Request Body — UPI Option**:
```json
{
  "payoutType": "upi",
  "upiId": "vikram.delivery@okaxis"
}
```
- **Request Body — Bank Option**:
```json
{
  "payoutType": "bank_account",
  "bankAccount": {
    "accountNumber": "91981122334401",
    "ifscCode": "SBIN0001234",
    "accountHolderName": "Vikram Singh",
    "bankName": "State Bank of India"
  }
}
```

### GET `/partner/wallet/ratio-status`
Retrieves partner's **5:1 Online-to-Offline Fairness** metrics and **₹500 Cash Hold** guard state. *(Auth: Partner JWT)*

- **Response (200 OK)**:
```json
{
  "success": true,
  "data": {
    "eligibleForOffline": true,
    "onlineOrdersCompleted": 10,
    "offlineOrdersCompleted": 1,
    "allowedOfflineOrders": 3,
    "currentPendingCashHold": 180,
    "cashHoldLimitExceeded": false
  }
}
```

### POST `/partner/wallet/reconcile-cash`
Logs physical cash deposit at Campus Hub Kiosk, deducting `pendingCashHold` to unlock COD eligibility. *(Auth: Partner JWT)*

- **Request Body** (`cashDepositReconciliationSchema`):
```json
{
  "amount": 180,
  "kioskLocation": "IIT Main Gate Hub Desk #2",
  "receiptReference": "KIOSK-RCPT-20261203-04"
}
```

### POST `/partner/wallet/withdraw` & GET `/partner/wallet/withdrawals`
Requests payout (`min: ₹100`, `max: ₹50000`, `<= withdrawableBalance`). Moves funds from `virtualBalance` to `pendingWithdrawal` escrow until Admin approval. *(Auth: Partner JWT)*

- **Request Body**:
```json
{
  "amount": 500,
  "payout_method": "upi",
  "upi_id": "vikram.delivery@okaxis"
}
```

### GET `/partner/wallet/transactions?page=1&limit=20&type=credit&category=delivery_fee_online`
Paginated transaction ledger (`type`: `credit` | `debit`). *(Auth: Partner JWT)*

---

## 2.6 Performance, Incident Reporting & Critical SOS *(Sub-Backend 3)*

### GET `/partner/performance`
Returns deliveries today/lifetime, on-time delivery %, reputation score, customer rating, online hours today, and dynamic tier progression (`bronze` ➔ `silver` ➔ `gold`). *(Auth: Partner JWT)*

### POST `/partner/issues`
Reports in-transit delivery obstruction to operations hub. *(Auth: Partner JWT)*

- **Request Body** (`reportIssueSchema`):
```json
{
  "orderId": "ORD-20261203-8392",
  "type": "CAMPUS_GATE_CLOSED",
  "severity": "HIGH",
  "description": "Nilgiri Hostel back gate locked after 10 PM; rerouting via Main Academic Gate.",
  "latitude": 28.5458,
  "longitude": 77.1926
}
```
> **Valid `type`**: `CUSTOMER_UNREACHABLE` | `WRONG_ADDRESS` | `ACCIDENT_BREAKDOWN` | `ITEM_DAMAGED` | `CAMPUS_GATE_CLOSED` | `OTHER`.  
> **Valid `severity`**: `LOW` | `MEDIUM` | `HIGH` | `CRITICAL`.

### POST `/partner/sos`
Broadcasts critical emergency SOS with live GPS & battery to WebSocket (`SOS_ACKNOWLEDGED`) and Main Backend (`/api/v1/internal/alerts/sos`). *(Auth: Partner JWT)*

- **Request Body** (`triggerSosSchema`):
```json
{
  "emergencyType": "ACCIDENT",
  "latitude": 28.5458,
  "longitude": 77.1926,
  "batteryLevel": 62,
  "description": "Minor bicycle collision near SAC roundabout, need assistance."
}
```
> **Valid `emergencyType`**: `ACCIDENT` | `THREAT` | `MEDICAL` | `VEHICLE_BREAKDOWN` | `OTHER`.

---

## 2.7 Partner WebSocket Protocol (`wss://backend3-helping-services.onrender.com/ws/partner?token=...`)

- **Client ➔ Server Messages**:
  - Live Location / Ping: `{ "type": "LIVE_PING", "latitude": 28.5482, "longitude": 77.1915, "speedMps": 4.2, "batteryLevel": 86, "isCharging": false }`
- **Server ➔ Client Push Events**:
  - `ORDER_OFFER` / `NEW_ORDER_RING`, `ORDER_ASSIGNED` (self-accepted or admin force-assigned), `ORDER_CANCELLED`, `PAYMENT_CONFIRMED`, `CASH_CONFIRMED`, `WALLET_CREDITED`, `SOS_ACKNOWLEDGED`, `ORDER_LIVE_LOCATION`, `LIVE_PONG`, `SYSTEM_ALERT`.

---

# PART 3: Executive Admin Panel API Endpoints

Primary Base URL: **`https://backend4-helping-services.onrender.com/api/v1`** (Sub-Backend 4)  
Secondary Specialized Endpoints: **Main Backend** (`.../api/v1/admin/*`) & **Sub-Backend 3** (`.../api/v1/admin/*`)  
Admin WebSocket Stream: **`wss://backend4-helping-services.onrender.com/ws/admin?token=<ADMIN_JWT>`**

---

## 3.1 Admin Passwordless Authentication & Session *(Sub-Backend 4)*

### POST `/auth/admin/request-otp`
Requests a 6-digit OTP to an authorized whitelist email (e.g., `helpingservicesteam@gmail.com`). *(Public)*

- **Request Body**:
```json
{
  "email": "helpingservicesteam@gmail.com"
}
```
- **Response (200 OK)**: `{ "success": true, "message": "OTP sent successfully to helpingservicesteam@gmail.com", "data": { ... } }`

### POST `/auth/admin/verify-otp`
Verifies Admin OTP and returns `access_token` + `refresh_token`. *(Public)*

- **Request Body**:
```json
{
  "email": "helpingservicesteam@gmail.com",
  "otp": "998877"
}
```
- **Response (200 OK)**:
```json
{
  "success": true,
  "message": "Admin authentication successful. Welcome Administrator!",
  "data": {
    "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "token_type": "bearer",
    "expires_in": 604800,
    "user": {
      "id": "admin-68656c...",
      "email": "helpingservicesteam@gmail.com",
      "full_name": "Administrator",
      "role": "admin"
    }
  }
}
```

### POST `/auth/admin/refresh`, GET `/auth/admin/me`, POST `/auth/admin/logout`
Refreshes session (`{ "refresh_token": "..." }` or `x-refresh-token` header), inspects admin profile, or signs out. *(GET/POST logout require Admin JWT)*

---

## 3.2 Executive KPI Dashboard, Analytics & Audit Logs *(Sub-Backend 4)*

All require **`Authorization: Bearer <ADMIN_JWT>`**:
- **GET `/admin/dashboard`** *(alias `/admin/dashboard/overview`)*: System-wide orders, revenue, user & partner counts, fleet summary.
- **GET `/admin/dashboard/map`** *(alias `/admin/dashboard/locations`)*: Real-time map feed of online partners & active orders.
- **GET `/admin/dashboard/realtime-orders`**: Live list of latest 50 operational orders.
- **GET `/admin/dashboard/growth`** *(alias `/analytics/users-graph`)* & **GET `/admin/dashboard/traffic`** *(alias `/analytics/traffic-graph`)* & **GET `/admin/dashboard/analytics/feature-usage`**: Chart series for users, API traffic, and Quick Commerce/Printing breakdown.
- **GET `/admin/audit-logs?resourceType=...&adminEmail=...&limit=50&skip=0`**: Full immutable admin action audit trail.

---

## 3.3 Emergency Maintenance Killswitch & App Control *(Sub-Backend 4)*

All require **`Authorization: Bearer <ADMIN_JWT>`**:

### GET `/admin/app-control`
Retrieves live `user_app` and `partner_app` operational flags.

### PATCH `/admin/app-control`
Updates killswitch status for User App, Partner App, or both simultaneously.

- **Request Body** (`updateAppControlSchema`):
```json
{
  "app": "all",
  "is_stopped": true,
  "title": "Scheduled Database Upgrade",
  "message": "Platform maintenance in progress. Dispatch resumes at 02:00 AM IST."
}
```

### Convenience 1-Click Endpoints (`stopAppSchema`)
- **POST `/admin/app-control/user/stop`** | **POST `/admin/app-control/user/start`**
- **POST `/admin/app-control/partner/stop`** | **POST `/admin/app-control/partner/start`**
- **POST `/admin/app-control/stop-all`** | **POST `/admin/app-control/start-all`**
- **Stop Request Body**:
```json
{
  "title": "Emergency Dispatch Pause",
  "message": "Operations paused due to severe weather campus alert."
}
```

---

## 3.4 Customer User Governance *(Sub-Backend 4)*

All require **`Authorization: Bearer <ADMIN_JWT>`**:
- **GET `/admin/users?role=user&limit=50&skip=0`**, **GET `/admin/users/stats`**, **GET `/admin/users/:user_id`**
- **POST `/admin/users`** (`createUserAdminSchema` — Direct admin provisioning):
```json
{
  "name": "Rohan Verma",
  "email": "rohan.verma@iitd.ac.in",
  "mobile": "9899001122",
  "collegeName": "IIT Delhi",
  "currentAddress": "Jwalamukhi Hostel, IIT Delhi",
  "role": "user",
  "is_active": true
}
```
- **PATCH `/admin/users/:user_id/status`**: `{ "is_active": false }`
- **PATCH `/admin/users/:user_id/role`**: `{ "role": "partner" }` (`user` | `partner` | `admin`)
- **DELETE `/admin/users/:user_id`**: Permanently deletes user record.

---

## 3.5 Partner KYC Review, `Pxxxxx` Approval, Suspension & Fleet Dispatch *(Sub-Backend 4 & Sub-Backend 3)*

### Partner Verification & Management *(Sub-Backend 4 — Auth: Admin JWT)*
- **GET `/admin/partners/stats`**, **GET `/admin/partners/export/csv`** (Downloads CSV roster), **GET `/admin/partners?status=...`**, **GET `/admin/partners/pending`**, **GET `/admin/partners/:partnerId`**
- **POST `/admin/partners/:user_id/verify`** *(also `PATCH`)*:
```json
{
  "status": "approved",
  "rejection_reason": ""
}
```
> *(Use `POST /admin/partners/:partnerId/approve` or `POST /admin/partners/:partnerId/reject` with `{ "rejection_reason": "Blurred PAN card photo" }` for direct actions.)*
- **PATCH `/admin/partners/:partnerId`**: Updates partner contact/college/address.
- **PATCH `/admin/partners/:partnerId/block`**: Emergency freeze/unfreeze:
```json
{
  "is_blocked": true,
  "reason": "Unresolved cash hold discrepancy > ₹500"
}
```

### Partner Onboarding Credentials & Live Fleet *(Sub-Backend 3 — Auth: Admin JWT or Shared Secret)*
- **POST `/admin/partners/:identifier/approve`**: Generates sequential 6-digit `Pxxxxx` Partner ID + initial password, emails credentials, marks `APPROVED` in Google Sheet:
  `{ "initialPassword": "OptionalCustomPass#26" }`
- **POST `/admin/partners/:identifier/reject`**: `{ "reason": "Aadhaar number mismatch" }`
- **POST `/admin/partners/:identifier/suspend`** (`{ "reason": "..." }`) & **POST `/admin/partners/:identifier/reactivate`**
- **GET `/admin/fleet/live-map`**: Lists online partners, GPS coordinates, battery level, active orders, and live WebSocket socket connectivity.
- **POST `/admin/fleet/broadcast-order`**: Discovers eligible partners in 2.5km radius and pushes real-time `ORDER_OFFER` WebSocket rings:
```json
{
  "orderId": "ORD-20261203-8392",
  "latitude": 28.5458,
  "longitude": 77.1926,
  "subtotal": 299,
  "deliveryFee": 22,
  "totalAmount": 321,
  "deliveryAddress": "Nilgiri Hostel, IIT Delhi",
  "paymentMode": "ONLINE",
  "items": [{ "title": "Casio Scientific Calculator", "quantity": 1 }]
}
```
- **GET `/admin/google-sync-log`**: Audits latest synced Google Sheet rows & Drive KYC files.

---

## 3.6 Orders Management, Manual Assignment & 2-DB Bridge *(Sub-Backend 4, Main Backend & Sub-Backend 3)*

### Order Control *(Sub-Backend 4 — Auth: Admin JWT)*
- **GET `/admin/orders/stats`**, **GET `/admin/orders?status=pending&order_type=quick_commerce&limit=50`**, **GET `/admin/orders/:order_id`**
- **PATCH `/admin/orders/:order_id/status`**:
```json
{
  "status": "out_for_delivery",
  "notes": "Verified hub dispatch manually"
}
```
> **Valid `status`**: `pending` | `ringing` | `accepted` | `assigned` | `document_picked_up` | `dispatched` | `out_for_delivery` | `delivered` | `cancelled`.
- **POST `/admin/orders/:order_id/assign-partner`**:
```json
{
  "partner_id": "P10001"
}
```
> *(Sub-Backend 3 also supports `POST /admin/orders/:orderId/assign-partner` with `{ "partner_id": "P10001", "force": true }` which immediately pushes `ORDER_ASSIGNED` over WebSocket to the partner!)*
- **POST `/admin/orders/:order_id/cancel`**: `{ "reason": "Out of stock at hub" }`
- **2-DB Cross-Database Bridge**: `GET /admin/bridge/orders`, `GET /admin/bridge/order/:order_id/enriched`, `GET /admin/bridge/partner/:partner_id/dossier`, `GET /admin/bridge/stats`.

---

## 3.7 Payouts & Withdrawal Escrow Settlement *(Sub-Backend 4 & Sub-Backend 3)*

### Withdrawal Queue *(Sub-Backend 4 — Auth: Admin JWT)*
- **GET `/admin/withdrawals/stats`**, **GET `/admin/withdrawals/export/csv`**, **GET `/admin/withdrawals?status=pending`** *(alias: `/wallet/admin/withdrawals`)*
- **POST `/admin/withdrawals/:request_id/process`**:
```json
{
  "status": "completed",
  "transaction_reference": "UTR-432198765432",
  "admin_notes": "Transferred via IMPS"
}
```
> *(Also available as **PATCH `/admin/withdrawals/:request_id/approve`** and **PATCH `/admin/withdrawals/:request_id/reject`** `{ "reason": "Invalid IFSC code" }` which refunds funds back to `virtualBalance`.)*

### Wallet Escrow Settlement *(Sub-Backend 3 — Auth: Admin)*
- **GET `/admin/payouts/pending`**
- **POST `/admin/payouts/:transactionId/approve`**: `{ "transactionReference": "UTR-432198765432" }`
- **POST `/admin/payouts/:transactionId/reject`**: `{ "reason": "Incorrect UPI VPA" }`

---

## 3.8 Product Catalog, Categories & Inventory *(Main Backend & Sub-Backend 4)*

### Rich Catalog & Algorithm 3 Accessories *(Main Backend — Auth: Admin JWT)*
- **GET `/admin/products`**, **GET `/admin/products/:id`**, **DELETE `/admin/products/:id`**
- **POST `/admin/products`**:
```json
{
  "title": "Apple iPhone 15 Pro (128GB)",
  "sku": "IPH-15P-128",
  "description": "Titanium frame with A17 Pro chip and USB-C fast data port.",
  "category": "electronics",
  "subCategory": "smartphones",
  "brand": "Apple",
  "price": 129900,
  "discountPrice": 124900,
  "stock": 25,
  "images": ["https://cdn.helpingservices.com/products/iphone15pro.png"],
  "tags": ["apple", "smartphone", "5g"],
  "targetCourses": ["UG", "PG"],
  "targetDepartments": ["Computer Science", "Electrical"],
  "compatibleAccessories": [
    {
      "productId": "prod_20w_adapter",
      "title": "Apple 20W USB-C Power Adapter",
      "category": "chargers",
      "relationType": "essential",
      "priority": 1,
      "reason": "Charger not included in retail box"
    }
  ],
  "isActive": true,
  "isFeatured": true
}
```
- **PATCH `/admin/products/:id`**: Partial product update (`updateProductSchema`).
- **POST `/admin/products/:id/accessories`**: Links compatible accessories (`{ "accessories": [...] }`).
- **Categories CRUD**: `GET /admin/categories`, `POST /admin/categories` (`{ "name": "Lab Gear", "slug": "lab-gear", "description": "Engineering lab coats & drafters", "icon": "wrench", "accessoryCategories": ["safety"] }`), `PATCH /admin/categories/:id`, `DELETE /admin/categories/:id`.

### Inventory & Multipart Image Products *(Sub-Backend 4 — Auth: Admin JWT)*
- **GET `/products?category=...&available_only=true`**, **GET `/products/low-stock?threshold=10`**
- **POST `/products`** (`createProductSchema`):
```json
{
  "name": "Casio FX-991CW Scientific Calculator",
  "category": "stationery",
  "description": "High-resolution non-programmable engineering calculator",
  "price": 1595,
  "discount_price": 1399,
  "unit": "piece",
  "stock_quantity": 45,
  "is_available": true,
  "image_url": "https://cdn.helpingservices.com/calc.jpg",
  "tags": ["calculator", "exam", "engineering"]
}
```
- **POST `/products/with-image`**: `multipart/form-data` with image field `image`.
- **PUT `/products/:id`**, **PATCH `/products/:id/adjust-stock`** (`{ "delta": -5 }` or `{ "delta": 20 }`), **POST `/products/:id/upload-image`**, **DELETE `/products/:id`**, **POST `/products/categories`**.

---

## 3.9 Support Tickets, Ratings Moderation, Feedback, Mappls GPS & Notifications *(Sub-Backend 4 & Main Backend)*

### Support Tickets *(Sub-Backend 4 — Auth: Admin JWT)*
- **GET `/admin/support-tickets/stats`**, **GET `/admin/support-tickets?status=pending`**, **GET `/admin/support-tickets/:ticket_id`**
- **PATCH `/admin/support-tickets/:ticket_id/status`**: `{ "status": "in_progress", "admin_notes": "Partner contacted at gate" }` (`status`: `pending` | `in_progress` | `solved` | `closed`)
- **PATCH `/admin/support-tickets/:ticket_id/solve`**: `{ "admin_notes": "Refund issued to customer" }`

### Ratings & Feedback Moderation *(Sub-Backend 4 — Auth: Admin JWT)*
- **GET `/admin/ratings/stats`**, **GET `/admin/ratings`**
- **PATCH `/admin/ratings/:id/moderate`**: `{ "is_hidden": true, "admin_notes": "Flagged profanity/spam" }`
- **GET `/feedback/admin`**, **GET `/feedback/admin/summary`**, **DELETE `/feedback/admin/:feedback_id`**
- **PATCH `/feedback/admin/:feedback_id`**:
```json
{
  "status": "planned",
  "admin_notes": "Queued for sprint 4",
  "admin_response": "Dark shift theme is scheduled in the next update!"
}
```

### Live Telemetry, Mappls GPS & Device Analytics *(Sub-Backend 4 & Main Backend — Auth: Admin)*
- **B4 `GET /admin/locations/live`**, **GET `/admin/locations/config`** (Mappls SDK keys), **GET `/admin/locations/reverse-geocode?lat=28.5458&lng=77.1926`**, **GET `/admin/locations/eta?originLat=...&originLng=...&destLat=...&destLng=...`**
- **Main `GET /admin/locations/live?maxAgeMinutes=15&role=partner`**, **GET `/admin/locations/nearby?latitude=28.5458&longitude=77.1926&radiusMeters=2500`**, **GET `/admin/locations/users/:userId/history`**
- **Main `GET /admin/devices/analytics?timeframe=7d&role=user`**, **GET `/admin/devices/users/:userId/history`**

### Admin Push Notifications & Security Center *(Main Backend — Auth: Admin JWT)*
- **POST `/admin/notifications/send`**:
```json
{
  "userId": "6735c029486c4f0012a9b311",
  "title": "Order #ORD-8392 Delayed",
  "body": "Heavy rain near IIT main gate. Expect +5 mins.",
  "type": "order",
  "priority": "high",
  "sendPush": true
}
```
- **POST `/admin/notifications/broadcast`**:
```json
{
  "title": "Campus Night Delivery Live",
  "body": "Order stationery and adapters until 2:00 AM.",
  "type": "promo",
  "priority": "normal",
  "targetRole": "all",
  "targetPlatform": "all",
  "sendPush": true
}
```
- **GET `/admin/notifications/stats`**, **GET `/admin/notifications/devices?platform=android&isActive=true`**
- **GET `/admin/security/stats`**, **GET `/admin/security/events?severity=critical&limit=50`**, **GET `/admin/security/posture`**
