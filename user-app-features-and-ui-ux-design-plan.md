# Helping Services — User Mobile App
## Complete Features Specification & UI/UX Design Plan
### Tech Stack: Ionic Framework (v7/v8) + Angular (Standalone / Signals) + Capacitor (iOS & Android)

---

## Executive Summary & System Overview

The **Helping Services User App** is a next-generation on-demand hyper-local commerce and delivery mobile application. It connects students, campus residents, and local consumers to institutional essentials, electronics, accessories, and daily convenience items with ultra-fast fulfillment.

The frontend is architected on **Ionic Framework + Angular (Standalone Components + Signals) + Capacitor Native Plugins**, consuming the **Main Backend (Port 8000)** and interacting through the distributed ecosystem:
- **Port 8000 (Main Backend)**: Auth, Catalog, Feed (Algo 1 & 2), Search, Cart, Orders, Notifications, App Control.
- **Port 8001 (Telemetry & Analytics Engine)**: High-resolution telemetry ingestion, device security, behavioral intelligence overrides.
- **Port 8002 (Partner App & Logistics Portal)**: Delivery fleet dispatch, real-time location streaming, dual-phase OTP handshakes.
- **Port 8003 (Admin Panel & Governance)**: Operational killswitch status, catalog governance, customer support tickets.

---

# PART 1: Exhaustive Features Breakdown of User App

```mermaid
graph TD
    App[Helping Services User Mobile App]
    
    App --> Mod1[1. System Guard & Onboarding]
    App --> Mod2[2. Passwordless Auth & Profile]
    App --> Mod3[3. Smart Catalog & Feed Engine]
    App --> Mod4[4. Weighted Search & Faceting]
    App --> Mod5[5. Dwell-Time Cart & Checkout]
    App --> Mod6[6. Live Tracking & OTP Handshake]
    App --> Mod7[7. Notifications & Alerts Hub]
    App --> Mod8[8. Hardware Telemetry & Security]
    
    Mod1 --> F1_1[AppControl Killswitch Splash]
    Mod1 --> F1_2[Live Ping Keepalive]
    Mod1 --> F1_3[Offline Network Banner]
    
    Mod2 --> F2_1[6-Digit Email OTP Login]
    Mod2 --> F2_2[Academic Profile Onboarding]
    Mod2 --> F2_3[Multi-Address GPS Book]
    
    Mod3 --> F3_1[Algo 1: Academic Affinity Feed]
    Mod3 --> F3_2[Algo 2: Cart Dwell Urgency Boost]
    Mod3 --> F3_3[Algo 3: Chained Accessory Carousel]
    
    Mod4 --> F4_1[Damerau-Levenshtein Typo Fix]
    Mod4 --> F4_2[Dynamic Facet Aggregation]
    Mod4 --> F4_3[Recent & Trending Chips]
    
    Mod5 --> F5_1[Per-Item Dwell Time Tracker]
    Mod5 --> F5_2[Abandonment Discount Triggers]
    Mod5 --> F5_3[Instant Inventory Lock Checkout]
    
    Mod6 --> F6_1[Real-Time Mappls/Google Map Pin]
    Mod6 --> F6_2[Customer Delivery OTP Card]
    Mod6 --> F6_3[Partner Direct Call & Chat]
    
    Mod7 --> F7_1[Capacitor Push FCM/APNS]
    Mod7 --> F7_2[In-App Segmented Inbox]
    Mod7 --> F7_3[Post-Delivery Dual Rating]
    
    Mod8 --> F8_1[Hardware Fingerprinting]
    Mod8 --> F8_2[Root/Jailbreak Detection]
    Mod8 --> F8_3[Constant-Time Token Storage]
```

---

### Module 1: System Guard, Maintenance & Network Resilience
1. **Zero-Latency Splash Guard (`GET /api/v1/app-control?app=user`)**:
   - On app launch, before loading any view, verifies if the platform is active or under scheduled maintenance.
   - If `is_stopped: true`, presents a dedicated, unskippable maintenance modal with maintenance window countdown and contact support option.
2. **Cluster Heartbeat & Live Ping (`GET /api/v1/ping`)**:
   - Lightweight keepalive probe pinging port 8000 every 60 seconds when the app is foregrounded.
   - Measures device-to-cloud latency and warns user if high latency (>800ms) could impact checkout speed.
3. **Capacitor Network State Resilience**:
   - Uses `@capacitor/network` to detect offline transitions.
   - Displays a sleek offline toast banner (`ion-toast`), preserving cached product feeds in `@capacitor/preferences` / IndexedDB.
   - Enqueues background cart updates until connectivity resumes.

---

### Module 2: Authentication, Identity & Academic Profile
1. **Passwordless Email OTP Authentication**:
   - Zero-password sign-in reducing friction. Customer enters email -> receives 6-digit cryptographic OTP (`POST /api/v1/auth/login/request-otp`).
   - Rate-limiting protection UI (60-second cooldown timer before resend).
2. **Instant Registration with Academic Affinity Onboarding**:
   - For new users (`POST /api/v1/auth/register`), captures:
     - Full Name, Phone number
     - Academic Institution (e.g., IIT Delhi, DTU, NSUT)
     - Course & Major (e.g., Computer Science, Electrical)
     - Year of Study (1st to 4th / Postgrad)
   - Automatically primes the recommendation engine (**Algorithm 1**) with academic category affinity.
3. **7-Day Session Lifecycle & Blacklist Logout**:
   - Stores JWT securely via `@capacitor/preferences`.
   - Silent 401 interceptor automatically logs out expired sessions or blacklists tokens via `POST /api/v1/auth/logout`.
4. **Multi-Address Book with Geolocation Map Pin**:
   - Multiple saved delivery addresses tagged as `Home`, `Work`, or `Campus/Hostel`.
   - Integrated GPS location picker using `@capacitor/geolocation` + Map interface with reverse geocoding to auto-fill street, postal code, and lat/lng coordinates.

---

### Module 3: Intelligent Personalized Feed & Category Taxonomy
1. **Multi-Algorithm Personalized Feed (`GET /api/v1/products/feed`)**:
   - **Algorithm 1 (User Academic Affinity)**: Boosts academic stationery, lab essentials, electronics, or dorm gear based on profile.
   - **Algorithm 2 (Cart Dwell Urgency Boost)**: If an item sits in the cart for 5+ minutes, the feed prominently features related companion items and upgrades.
   - **Algorithm 4 (Cold-Start Popularity/Rating Boost)**: For new or guest users, ranks items by weighted review score ($W_R = 0.7 \cdot \text{rating} + 0.3 \cdot \log_{10}(\text{reviews})$).
2. **Interactive Category Taxonomy**:
   - Horizontal scrolling category bubble bar with high-res SVG icons.
   - Sub-category drawers with dynamic count badges.
3. **Hero Promotional Carousel**:
   - Auto-advancing promotional banners with custom CTA deep links (e.g., flash deals, campus bundles).

---

### Module 4: Weighted Universal Search & Dynamic Faceting
1. **Multi-Field Weighted Scoring (`GET /api/v1/products/search`)**:
   - Searches across Product Title (weight 4.0), SKU/Model (3.5), Brand (3.0), Category (2.5), and Tags (2.0).
2. **Damerau-Levenshtein Typo Tolerance**:
   - Automatically handles transposition and typing errors (e.g., `iphpne` -> `iphone`, `samusng` -> `samsung`).
   - Surfaces subtle "Showing results for **iphone** instead of *iphpne*" badge with 1-tap revert.
3. **Typeahead Auto-Suggest (`GET /api/v1/products/search/suggest`)**:
   - High-speed suggestions on 2+ characters typed, grouped by matching Products, Categories, and Brands.
4. **Dynamic Facet Aggregation**:
   - Real-time aggregation of available Brands, Categories, and In-Stock filters.
   - Dual-handle price range slider with instant count previews.
5. **Search History & Campus Trending Tags**:
   - Persisted recent search queries with 1-tap delete (`DELETE /api/v1/products/search/recent`).
   - Live trending campus searches (`GET /api/v1/products/search/trending`).

---

### Module 5: Dynamic Product Details & Chained Cross-Sell (Algorithm 3)
1. **Hero Media Gallery**:
   - High-resolution product images with pinch-to-zoom and pagination dots.
   - Full-bleed image modal on tap.
2. **Contextual Chained Accessories Carousel (`GET /api/v1/products/:id/suggestions`)**:
   - **Algorithm 3 Implementation**: When viewing a flagship item (e.g., iPhone 15 Pro), dynamically recommends verified compatible accessories (e.g., 20W USB-C Adapter, MagSafe Case, Tempered Glass).
   - When the user adds an accessory to their cart, the algorithm chains further to suggest cleaning kits or cable protectors.
   - **"Add Bundle in 1-Tap" Button**: Discounts bundle total by 5% and adds all companion accessories instantly.
3. **Live Inventory & Stock Warning**:
   - Color-coded availability: "In Stock" (green), "Only 3 left!" (urgent amber with pulse), "Out of Stock" (gray with notify-me button).

---

### Module 6: Dwell-Time Cart Management & Abandonment Mitigation
1. **Per-Item Dwell Time Tracker (`GET /api/v1/cart`)**:
   - Measures exact seconds elapsed since each item was added to the cart.
   - Categorizes dwell urgency into:
     - `fresh` (< 15 mins)
     - `medium_dwell` (15 - 60 mins)
     - `high_dwell` (> 60 mins)
2. **Cart Abandonment Urgency Banners**:
   - If an item enters `high_dwell`, a soft incentive banner appears in the cart: *"High demand for this item! Complete checkout to reserve your stock."*
3. **In-Cart Contextual Cross-Sell (`GET /api/v1/cart/recommendations`)**:
   - Bottom slider within the cart tray recommending small add-on items (e.g., batteries, adapters, snacks) that fit within the delivery weight.
4. **Item Quantity Stepper with Haptic Feedback**:
   - Smooth `- 1 +` quantity control with `@capacitor/haptics` impact feedback. Setting quantity to 0 prompts confirmation swipe.

---

### Module 7: Checkout & Fulfillment Lifecycle
1. **Instant Checkout Flow (`POST /api/v1/orders/checkout`)**:
   - Step 1: Select or confirm delivery address.
   - Step 2: Payment method selector (UPI Apps: GPay / PhonePe / Paytm deep-link, Credit/Debit Cards, Netbanking, Cash on Delivery).
   - Step 3: Special delivery instructions (e.g., "Leave with guard", "Call on arrival").
   - Step 4: Swipe to Pay button preventing accidental double-taps.
2. **Instant Inventory Locking**:
   - Atomically locks item inventory and generates confirmed order ID (e.g., `ORD-20261114-8392`).

---

### Module 8: Real-Time Live Order Tracking & Dual-Phase Handshake
1. **Live GPS Radar & Partner Marker**:
   - Real-time map displaying:
     - Store/Hub location (pickup)
     - Customer location pin (drop-off)
     - Delivery Partner live vehicle icon moving smoothly along the route.
2. **4-Digit Customer Delivery OTP Handshake Card**:
   - Prominently displays the secure 4-digit OTP (e.g., `8371`) with copy button.
   - Clear helper text: *"Share this code with delivery partner only after receiving your package."*
   - Partner verifies OTP in Partner App (Port 8002) to unlock payment and mark order delivered.
3. **Live Status Stepper**:
   - 5 milestones: `Order Placed` ➔ `Partner Assigned` ➔ `Order Picked Up` ➔ `Out for Delivery` ➔ `Delivered`.
   - Real-time ETA pill updating dynamically (e.g., *"Arriving in 8 mins"*).
4. **Direct Partner Communication**:
   - One-tap VoIP or masked cellular call to assigned partner.
   - Quick pre-set chat messages (*"I am waiting at the gate"*, *"Please ring bell"*).

---

### Module 9: In-App Notifications & Device Push System
1. **Capacitor Push Notifications Plugin (`@capacitor/push-notifications`)**:
   - Automatically requests OS notification permissions during onboarding.
   - Registers device hardware token (`POST /api/v1/notifications/device-token`) with device model and OS version.
   - Handles background and foreground push alerts with deep-linking to order tracking or flash deals.
2. **In-App Notification Inbox (`GET /api/v1/notifications`)**:
   - Tabbed filtering: `All`, `Orders`, `Offers`, `Security`.
   - Unread badge counter on top navbar bell icon.
   - Swipe to mark read / swipe to archive (`PATCH /api/v1/notifications/:id/read`).

---

### Module 10: Ratings, Reviews & Service Feedback
1. **Post-Delivery Rating Trigger (`GET /api/v1/ratings/prompt`)**:
   - On opening the app after a delivery, an aesthetic bottom sheet prompts the user.
2. **Dual-Aspect Feedback**:
   - Product quality rating (1 to 5 stars).
   - Delivery partner speed & behavior rating (1 to 5 stars + optional tip via UPI).
   - Quick tag pills (e.g., *"Fast Delivery"*, *"Well Packaged"*, *"Polite Partner"*).

---

### Module 11: Security Telemetry & Device Protection
1. **Hardware Integrity Check (`@capacitor/device`)**:
   - Streams device telemetry to Sub-Backend 2 (`POST /api/v1/internal/devices/stream`):
     - OS version, device model, memory
     - Root / Jailbreak check
     - Emulator detection
2. **Sub-Backend 2 Behavioral Overrides**:
   - Listens for personalized category boost overrides from Backend 2 (`POST /api/v1/internal/user-analysis/sync`) to refine feed recommendations.

---

# PART 2: UI/UX Design System & Specification

```mermaid
graph LR
    subgraph UI_UX_Foundations [Design Foundations]
        Color[Color Palette: Electric Violet & Emerald]
        Type[Typography: Inter & SF Pro Display]
        Elevation[Elevation & Glassmorphism]
        Haptics[Haptic Feedback Engine]
    end
    
    subgraph Layout_System [App Shell & Navigation]
        Tabs[5-Tab Root Shell]
        Header[Sticky Dynamic App Bar]
        Sheets[Interactive Bottom Sheets]
        Modals[Full-Screen Immersive Modals]
    end
    
    UI_UX_Foundations --> Layout_System
```

---

### 1. Color Palette & Visual Theme
The design language is inspired by **Apple Human Interface Guidelines (HIG)** combined with **Material 3 (M3)** dynamics, tuned for maximum contrast, modern hyper-local speed, and visual delight.

| Semantic Token | Hex Code (Light Mode) | Hex Code (Dark Mode) | Purpose |
| :--- | :---: | :---: | :--- |
| **Primary (Brand Accent)** | `#6366F1` (Indigo 500) | `#818CF8` (Indigo 400) | Primary CTA buttons, active tab indicators, selected radio chips. |
| **Primary Dark / Surface** | `#4F46E5` (Indigo 600) | `#1E1B4B` (Indigo 950) | Gradient headers, hero banners. |
| **Secondary (Success/Fresh)** | `#10B981` (Emerald 500) | `#34D399` (Emerald 400) | "In Stock" badges, delivery completed states, savings amounts. |
| **Urgency / Dwell Accent** | `#F59E0B` (Amber 500) | `#FBBF24` (Amber 400) | Cart dwell timer alerts, "Only 2 left" stock chips, flash sales. |
| **Critical / SOS Accent** | `#EF4444` (Rose 500) | `#F87171` (Rose 400) | Cancel order, emergency alerts, invalid input borders. |
| **Background (Canvas)** | `#F8FAFC` (Slate 50) | `#0B0F19` (Deep Obsidian) | Root view background, zero-eye-strain canvas. |
| **Surface Card** | `#FFFFFF` (Pure White) | `#161E2E` (Card Dark) | Elevated product cards, modal sheets, list containers. |
| **Border Stroke** | `rgba(15, 23, 42, 0.08)` | `rgba(255, 255, 255, 0.08)` | Subtle 1px crisp separation strokes. |
| **Text Primary** | `#0F172A` (Slate 900) | `#F8FAFC` (Slate 50) | Main titles, pricing, bold labels. |
| **Text Muted** | `#64748B` (Slate 500) | `#94A3B8` (Slate 400) | Subtitles, SKU details, timestamps, helper descriptions. |

---

### 2. Typography Hierarchy
System font: `Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`.

- **Display Headline**: 28px / Bold (700) / Line-height: 34px (Onboarding, Hero promo).
- **Section Heading (H1)**: 20px / SemiBold (600) / Line-height: 26px (Feed section titles).
- **Card Title (H2)**: 16px / SemiBold (600) / Line-height: 22px (Product card titles).
- **Body Regular**: 14px / Regular (400) / Line-height: 20px (Descriptions, reviews).
- **Price Large**: 18px / Bold (700) / Line-height: 22px (Product pricing, checkout totals).
- **Micro Caption**: 11px / Medium (500) / Line-height: 14px (Stock chips, tag badges).

---

### 3. Spacing, Corners & Glassmorphism
- **Base Grid**: 4px / 8px / 12px / 16px / 24px / 32px.
- **Corner Radii**:
  - Buttons & Input fields: `14px`
  - Product Cards: `18px`
  - Bottom Drawers & Modals: `28px 28px 0 0`
  - Chips & Badges: `9999px` (Fully rounded pill)
- **Glassmorphism Spec**:
  - `background: rgba(255, 255, 255, 0.75)` (Light) or `rgba(22, 30, 46, 0.75)` (Dark).
  - `backdrop-filter: blur(16px) saturate(180%)`.
  - Applied to the Sticky Top Header and Floating Bottom Cart Bar.

---

### 4. Navigation Architecture & Tabs Layout
The root app layout uses `ion-tabs` with 5 primary persistent tabs:

```
┌─────────────────────────────────────────────────────────────┐
│                       TOP APP BAR                           │
│  [📍 Campus: Nilgiri Block, IIT ▾]         [🔔 (3)] [🔍]    │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│                                                             │
│                      PAGE VIEWPORT                          │
│                (Router Outlet Navigation)                   │
│                                                             │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│  [🛍️ 1 Item | ₹1,24,900  •  View Cart ➔]   (Floating Bar)   │
├─────────────────────────────────────────────────────────────┤
│   [🏠 Home]   [🔍 Explore]   [🛍️ Cart]   [📦 Orders]   [👤] │
└─────────────────────────────────────────────────────────────┘
```

1. **🏠 Home (`/tabs/home`)**: Personalized Feed (Algos 1 & 2), Quick Categories, Banners.
2. **🔍 Explore (`/tabs/explore`)**: Search with instant typo correction, category browsing, filters.
3. **🛍️ Cart (`/tabs/cart`)**: Dwell-time tracker, coupon input, accessory cross-sell, checkout CTA.
4. **📦 Orders (`/tabs/orders`)**: Active live-tracking orders, order history, invoice download.
5. **👤 Profile (`/tabs/profile`)**: Academic info, saved addresses, notification toggles, dark mode switch.

---

# PART 3: Screen-by-Screen UI/UX Wireframe & Design Specifications

---

### Screen 1: App Launch & Maintenance Splash
- **Trigger**: App cold start (`app.component.ts`).
- **Logic**: Immediately checks `GET /api/v1/app-control?app=user`.
- **Wireframe**:

```
┌───────────────────────────────────────┐
│                                       │
│                [LOGO]                 │
│           HELPING SERVICES            │
│         Campus Express Delivery       │
│                                       │
│          ───────────────────          │
│                                       │
│         ⚠️ Scheduled Upgrade           │
│    We are upgrading our servers to    │
│    bring you 10-minute deliveries!    │
│                                       │
│        Estimated Return: 02:00 AM     │
│                                       │
│         [ Refresh Status 🔄 ]         │
│         [ Contact Support 💬 ]        │
│                                       │
└───────────────────────────────────────┘
```
- **UX States**:
  - `Normal`: Auto-transitions to Home in <400ms without showing the warning.
  - `Maintenance Mode`: Shows lock screen with countdown timer and pulse animation.

---

### Screen 2: Passwordless OTP Authentication Flow
- **Wireframe (Two States)**:

```
      STATE A: Email Entry                 STATE B: 6-Digit OTP Verify
┌───────────────────────────────────┐    ┌───────────────────────────────────┐
│ [← Back]                          │    │ [← Change Email]                  │
│                                   │    │                                   │
│ Welcome to Helping Services 👋   │    │ Enter 6-Digit Code 🔑             │
│ Enter your email for instant sign │    │ Sent to: aarav.sharma@example.com │
│ in or account creation.           │    │                                   │
│                                   │    │   ┌───┐ ┌───┐ ┌───┐ ┌───┐ ┌───┐ ┌───┐ │
│ Email Address                     │    │   │ 4 │ │ 9 │ │ 2 │ │ 8 │ │ 1 │ │ 7 │ │
│ ┌───────────────────────────────┐ │    │   └───┘ └───┘ └───┘ └───┘ └───┘ └───┘ │
│ │ ✉️  aarav.sharma@iitd.ac.in    │ │    │                                   │
│ └───────────────────────────────┘ │    │ Resend code in 42s                │
│                                   │    │                                   │
│ ┌───────────────────────────────┐ │    │ ┌───────────────────────────────┐ │
│ │        Continue  ➔            │ │    │ │       Verify & Sign In        │ │
│ └───────────────────────────────┘ │    │ └───────────────────────────────┘ │
│                                   │    │                                   │
│ By continuing, you agree to our   │    │  [1]   [2]   [3]                  │
│ Terms & Campus Safety Policy.     │    │  [4]   [5]   [6]   (Custom NumPad)│
└───────────────────────────────────┘    │  [7]   [8]   [9]                  │
                                         │        [0]   [⌫]                  │
                                         └───────────────────────────────────┘
```

- **Micro-Interactions**:
  - Auto-advance cursor to next digit input box upon typing.
  - On 6th digit entered, triggers `@capacitor/haptics` notification success and auto-submits request.
  - Error shake animation on invalid OTP code.

---

### Screen 3: Home Screen (Personalized Feed & Dwell Boost)
- **Wireframe**:

```
┌─────────────────────────────────────────────────────────────┐
│ 📍 Delivery in 12 Mins                                      │
│ Nilgiri Hostel, IIT Campus, New Delhi ▾         [🔔 (2)]    │
├─────────────────────────────────────────────────────────────┤
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ 🔍  Search "electronics, adapters, notebooks..."        │ │
│ └─────────────────────────────────────────────────────────┘ │
│                                                             │
│ Categories                                                  │
│ ┌─────┐   ┌─────┐   ┌─────┐   ┌─────┐   ┌─────┐             │
│ │ 📱  │   │ 💻  │   │ 🔌  │   │ 📚  │   │ 🍔  │    (Scroll) │
│ │Phone│   │Laptop│  │Cable│   │Books│   │Snack│             │
│ └─────┘   └─────┘   └─────┘   └─────┘   └─────┘             │
│                                                             │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ ⚡ CAMPUS EXCLUSIVE FLASH DEAL                           │ │
│ │ Up to 35% off on Fast Chargers & Screen Guards!        │ │
│ └─────────────────────────────────────────────────────────┘ │
│                                                             │
│ 🔥 Recommended For You (Based on CS 3rd Year)              │
│ ┌───────────────────────────┐ ┌───────────────────────────┐ │
│ │ [Image]       [In Stock]  │ │ [Image]      [⚡ 4 Left]  │ │
│ │ Apple iPhone 15 Pro       │ │ Keychron K2 V2 Wireless   │ │
│ │ ★ 4.9 (42)                │ │ ★ 4.8 (118)               │ │
│ │ ₹1,24,900  ~~₹1,29,900~~  │ │ ₹7,499  ~~₹8,999~~        │ │
│ │ ┌───────────────────────┐ │ │ ┌───────────────────────┐ │ │
│ │ │      + ADD TO CART    │ │ │ │      + ADD TO CART    │ │ │
│ │ └───────────────────────┘ │ │ └───────────────────────┘ │ │
│ └───────────────────────────┘ └───────────────────────────┘ │
│                                                             │
│ ⏳ Still Thinking About These? (Cart Dwell Urgency)         │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ [Image] Apple 20W USB-C Adapter                         │ │
│ │ Added 18 mins ago  •  High Demand!                      │ │
│ │ ₹1,899                  [ Complete Checkout ➔ ]         │ │
│ └─────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

- **UX Highlights**:
  - Sticky glassmorphic header with user address pill. Tapping opens the Address Selector Drawer.
  - Algorithm 1 section clearly highlights academic personalization (*"Based on CS 3rd Year"*).
  - Algorithm 2 urgency card triggers for items lingering in the user's cart.

---

### Screen 4: Intelligent Search & Dynamic Faceting
- **Wireframe**:

```
┌─────────────────────────────────────────────────────────────┐
│ [←] ┌───────────────────────────────────────────────┐ [X]   │
│     │ 🔍 iphpne|                                    │       │
│     └───────────────────────────────────────────────┘       │
├─────────────────────────────────────────────────────────────┤
│ 💡 Did you mean: iphone? [Apply]                            │
│                                                             │
│ Filters: [Sort: Popularity ▾] [In Stock ☑] [Price: <₹1.5L ▾]│
├─────────────────────────────────────────────────────────────┤
│ 18 Results Found                                            │
│                                                             │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ ┌──────────┐  Apple iPhone 15 Pro (128GB, Natural)      │ │
│ │ │  [Image] │  ★ 4.9 (84)  •  In Stock                   │ │
│ │ │          │  ₹1,24,900  ~~₹1,29,900~~                  │ │
│ │ └──────────┘  [ + ADD IN 1-TAP ]                        │ │
│ └─────────────────────────────────────────────────────────┘ │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ ┌──────────┐  Apple iPhone 15 (128GB, Blue)             │ │
│ │ │  [Image] │  ★ 4.8 (210)  •  In Stock                  │ │
│ │ │          │  ₹71,999  ~~₹79,900~~                      │ │
│ │ └──────────┘  [ + ADD IN 1-TAP ]                        │ │
│ └─────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

- **Micro-Interactions**:
  - Debounced keystroke input (250ms).
  - Damerau-Levenshtein typo correction chip appears with a gentle slide-in animation.
  - "+ ADD IN 1-TAP" turns into a quantity stepper without leaving the search screen.

---

### Screen 5: Product Detail & Chained Accessory Carousel (Algorithm 3)
- **Wireframe**:

```
┌─────────────────────────────────────────────────────────────┐
│ [← Back]                                   [❤️] [↗ Share]    │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│                     [ HERO IMAGE GALLERY ]                  │
│                     [ iPhone 15 Pro Titanium ]              │
│                           • ○ ○ ○                           │
│                                                             │
│ Apple iPhone 15 Pro (128GB, Natural Titanium)              │
│ SKU: IPH-15P-128-NAT  •  ★ 4.9 (42 Verified Reviews)       │
│                                                             │
│ ₹1,24,900  ~~₹1,29,900~~  (₹5,000 OFF)                      │
│ 🟢 In Stock (Ships in 10 mins from Sector 12 Hub)           │
│                                                             │
│ ─────────────────────────────────────────────────────────── │
│ ⚡ Frequently Bought Together (Algorithm 3 Chained Bundle)   │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ [iPhone 15 Pro]  +  [20W Adapter]  +  [MagSafe Case]    │ │
│ │ Bundle Price: ₹1,27,999 (Save extra ₹500!)              │ │
│ │ ┌─────────────────────────────────────────────────────┐ │ │
│ │ │             + ADD 3-ITEM BUNDLE TO CART             │ │ │
│ │ └─────────────────────────────────────────────────────┘ │ │
│ └─────────────────────────────────────────────────────────┘ │
│                                                             │
│ Compatible Accessories for this Device                      │
│ ┌──────────────┐  ┌──────────────┐  ┌──────────────┐        │
│ │ [Image]      │  │ [Image]      │  │ [Image]      │        │
│ │ Apple 20W    │  │ Spigen Case  │  │ Anker Cable  │(Scroll)│
│ │ ₹1,899       │  │ ₹1,499       │  │ ₹799         │        │
│ │ [+ Add]      │  │ [+ Add]      │  │ [+ Add]      │        │
│ └──────────────┘  └──────────────┘  └──────────────┘        │
├─────────────────────────────────────────────────────────────┤
│ [ 🛍️ Add to Cart - ₹1,24,900 ]        [ Buy Now ⚡ ]        │
└─────────────────────────────────────────────────────────────┘
```

- **Key Highlights**:
  - Explicit Algorithm 3 accessory bundling. When user taps "+ Add" on the Spigen Case, the carousel dynamically refreshes to reveal screen guards specifically tailored for that case!

---

### Screen 6: Cart & Checkout Drawer
- **Wireframe**:

```
┌─────────────────────────────────────────────────────────────┐
│ [← Back]  My Cart (2 Items)                     [Clear All] │
├─────────────────────────────────────────────────────────────┤
│ ⏳ 1 item has high demand! Complete order to reserve.       │
│                                                             │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ ┌─────────┐  Apple iPhone 15 Pro (128GB)                │ │
│ │ │ [Image] │  ₹1,24,900                                  │ │
│ │ └─────────┘  Dwell time: 22m (Reserved)   [ -  1  + ]   │ │
│ └─────────────────────────────────────────────────────────┘ │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ ┌─────────┐  Apple 20W USB-C Adapter                    │ │
│ │ │ [Image] │  ₹1,899                                     │ │
│ │ └─────────┘  Added just now               [ -  1  + ]   │ │
│ └─────────────────────────────────────────────────────────┘ │
│                                                             │
│ 🎁 Apply Campus Coupon Code                                 │
│ ┌───────────────────────────────────┐ ┌─────────────────┐   │
│ │  CAMPUSFIRST                      │ │  [ Apply ]      │   │
│ └───────────────────────────────────┘ └─────────────────┘   │
│                                                             │
│ Bill Summary                                                │
│ Item Total:                                       ₹1,26,799 │
│ Delivery Fee (10-Min Express):                         FREE │
│ Packaging & Handling:                                   ₹29 │
│ Campus Student Discount:                             - ₹500 │
│ Total Payable:                                    ₹1,26,328 │
├─────────────────────────────────────────────────────────────┤
│ Delivering to: Nilgiri Hostel, Room 402 [Change]            │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │       >>> SWIPE TO CONFIRM ORDER & PAY ₹1,26,328 >>>    │ │
│ └─────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

- **Interactive Gesture**:
  - "Swipe to Confirm" prevents accidental single-click checkouts while providing satisfying haptic progression as the user slides across the screen.

---

### Screen 7: Live Order Tracking & Customer Delivery OTP
- **Wireframe**:

```
┌─────────────────────────────────────────────────────────────┐
│ [← Back]          Order #ORD-20261114-8392      [Need Help?]│
├─────────────────────────────────────────────────────────────┤
│                                                             │
│                    [ INTERACTIVE MAP VIEW ]                 │
│                                                             │
│                   📍 Store (Picked Up)                      │
│                           │                                 │
│                           ▼                                 │
│                      🛵 [Partner Pin: Moving]               │
│                           │                                 │
│                           ▼                                 │
│                   🏠 Your Campus Location                   │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│ ⚡ Arriving in 7 Minutes!                                   │
│ Your delivery partner is on the way.                        │
│                                                             │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │  SHARE THIS CODE ON DELIVERY ONLY:                      │ │
│ │                                                         │ │
│ │                🔑  OTP:  8 3 7 1                        │ │
│ │                                                         │ │
│ │  Do NOT share until you have inspected your package.    │ │
│ └─────────────────────────────────────────────────────────┘ │
│                                                             │
│ Delivery Partner Details                                    │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ 👤 Vikram Singh (★ 4.9 • 1,240 Deliveries)             │ │
│ │ 🛵 Bajaj Pulsar (DL 01 AB 1234)                         │ │
│ │                                   [📞 Call] [💬 Chat]   │ │
│ └─────────────────────────────────────────────────────────┘ │
│                                                             │
│ Tracking Status:                                            │
│  ● 17:50 - Order Placed & Confirmed                         │
│  ● 17:52 - Assigned to Partner Vikram Singh                 │
│  ● 17:58 - Package Picked Up from Hub                       │
│  ○ On the Way to Nilgiri Hostel                             │
│  ○ Delivered                                                │
└─────────────────────────────────────────────────────────────┘
```

- **Security Feature**:
  - The 4-digit Delivery OTP card is rendered in large, high-contrast monospace font. The partner cannot mark the order delivered without entering this exact OTP.

---

### Screen 8: Post-Delivery Rating & Tip Modal
- **Wireframe**:

```
┌─────────────────────────────────────────────────────────────┐
│                       [✓ DELIVERED]                         │
│                                                             │
│ How was your delivery experience?                           │
│ Order #ORD-20261114-8392  •  Delivered in 11 Mins           │
│                                                             │
│ Rate your delivery partner (Vikram Singh)                   │
│                    ★ ★ ★ ★ ★                                │
│                                                             │
│ What did you like?                                          │
│ [⚡ Super Fast]  [📦 Great Packaging]  [🤝 Polite Behavior] │
│                                                             │
│ Add a Tip for Vikram? (100% goes to partner)                │
│ ┌───────┐   ┌───────┐   ┌───────┐   ┌─────────┐             │
│ │  ₹20  │   │  ₹30  │   │  ₹50  │   │ Custom  │             │
│ └───────┘   └───────┘   └───────┘   └─────────┘             │
│                                                             │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │                  Submit Feedback                        │ │
│ └─────────────────────────────────────────────────────────┘ │
│ [ Maybe Later ]                                             │
└─────────────────────────────────────────────────────────────┘
```

---

# PART 4: Frontend Technical Architecture (Ionic + Angular + Capacitor)

```mermaid
graph TD
    subgraph Angular_App [Angular 18+ App Core]
        Store[Signal Store: AppState]
        Routes[Standalone Router with Lazy Loading]
        Interceptors[HTTP Interceptors: Auth, Error, Retry]
    end
    
    subgraph Capacitor_Bridge [Capacitor Native Layer]
        CapPush[@capacitor/push-notifications]
        CapGeo[@capacitor/geolocation]
        CapHaptic[@capacitor/haptics]
        CapNet[@capacitor/network]
        CapStorage[@capacitor/preferences]
        CapDev[@capacitor/device]
    end
    
    subgraph Backend_Ecosystem [Distributed Cluster]
        B1[Main Backend :8000]
        B2[Telemetry Engine :8001]
        B3[Partner Portal :8002]
        B4[Admin Governance :8003]
    end
    
    Routes --> Store
    Store --> Interceptors
    Interceptors --> B1
    Store --> CapPush
    Store --> CapGeo
    Store --> CapHaptic
    Store --> CapNet
    Store --> CapStorage
    Store --> CapDev
    CapDev --> B2
    B1 <--> B2
    B1 <--> B3
    B1 <--> B4
```

---

### 1. Recommended Directory Structure (Angular Standalone Architecture)

```
helping-services-user-app/
├── src/
│   ├── app/
│   │   ├── core/                        # Singletons, Guards, Interceptors
│   │   │   ├── guards/
│   │   │   │   ├── auth.guard.ts        # Protects Cart, Orders, Profile
│   │   │   │   └── maintenance.guard.ts # Checks /app-control status
│   │   │   ├── interceptors/
│   │   │   │   ├── auth.interceptor.ts  # Injects Bearer token
│   │   │   │   └── error.interceptor.ts # Handles 401s, 503s, and offline toasts
│   │   │   └── services/
│   │   │       ├── api.service.ts       # Unified HttpClient wrapper
│   │   │       ├── auth.service.ts      # OTP request/verify & token storage
│   │   │       ├── cart.service.ts      # Signals cart state & dwell tracker
│   │   │       ├── feed.service.ts      # Algorithm 1 & 2 feed ingestion
│   │   │       ├── search.service.ts    # Debounced fuzzy search & faceting
│   │   │       ├── order.service.ts     # Checkout & tracking
│   │   │       ├── native-push.service.ts # Capacitor push notifications
│   │   │       ├── native-haptic.service.ts # Capacitor vibration engine
│   │   │       └── telemetry.service.ts # Device specs & live ping
│   │   ├── shared/                      # Dumb/Presentational UI components
│   │   │   ├── components/
│   │   │   │   ├── product-card/
│   │   │   │   ├── accessory-carousel/  # Algorithm 3 chained bundle
│   │   │   │   ├── quantity-stepper/
│   │   │   │   ├── delivery-otp-card/   # Handshake display
│   │   │   │   ├── offline-banner/
│   │   │   │   └── skeleton-card/
│   │   │   └── pipes/
│   │   │       ├── currency-inr.pipe.ts
│   │   │       └── dwell-time.pipe.ts
│   │   ├── features/                    # Routed Views
│   │   │   ├── splash/
│   │   │   ├── auth/
│   │   │   ├── tabs/
│   │   │   │   ├── home/
│   │   │   │   ├── explore/
│   │   │   │   ├── cart/
│   │   │   │   ├── orders/
│   │   │   │   │   └── tracking/
│   │   │   │   └── profile/
│   │   │   └── product-detail/
│   │   ├── app.component.ts
│   │   └── app.routes.ts
│   ├── theme/
│   │   └── variables.scss               # Design tokens, dark mode overrides
│   └── main.ts
├── capacitor.config.ts                  # AppId, Plugins, Server URL
└── package.json
```

---

### 2. State Management with Angular Signals
The app utilizes Angular Signals (`signal()`, `computed()`, and `effect()`) for reactive, high-performance UI updates without the overhead of heavy external state libraries:

```typescript
// src/app/core/services/cart.service.ts
import { Injectable, signal, computed } from '@angular/core';

export interface CartItem {
  productId: string;
  title: string;
  price: number;
  quantity: number;
  addedAt: string;
}

@Injectable({ providedIn: 'root' })
export class CartService {
  private cartItemsSignal = signal<CartItem[]>([]);

  // Public read-only signals
  readonly items = this.cartItemsSignal.asReadonly();
  
  readonly totalQuantity = computed(() => 
    this.cartItemsSignal().reduce((sum, item) => sum + item.quantity, 0)
  );

  readonly subtotal = computed(() =>
    this.cartItemsSignal().reduce((sum, item) => sum + (item.price * item.quantity), 0)
  );

  readonly hasHighDwellItems = computed(() => {
    const now = Date.now();
    return this.cartItemsSignal().some(item => {
      const dwellSeconds = (now - new Date(item.addedAt).getTime()) / 1000;
      return dwellSeconds > 1800; // > 30 mins
    });
  });

  addItem(item: CartItem): void {
    const current = this.cartItemsSignal();
    const existingIndex = current.findIndex(i => i.productId === item.productId);
    if (existingIndex > -1) {
      const updated = [...current];
      updated[existingIndex].quantity += item.quantity;
      this.cartItemsSignal.set(updated);
    } else {
      this.cartItemsSignal.set([...current, item]);
    }
  }
}
```

---

### 3. Capacitor Native Configuration (`capacitor.config.ts`)

```typescript
import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'services.helping.userapp',
  appName: 'Helping Services',
  webDir: 'dist/helping-services-user-app',
  server: {
    androidScheme: 'https',
    cleartext: false, // Enforce HTTPS for production AppSec
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1500,
      launchAutoHide: true,
      backgroundColor: '#0B0F19',
      androidSplashResourceName: 'splash',
      showSpinner: false,
    },
    PushNotifications: {
      presentationOptions: ['badge', 'sound', 'alert'],
    },
    Keyboard: {
      resize: 'body',
      style: 'dark',
    },
    StatusBar: {
      style: 'dark',
      backgroundColor: '#0B0F19',
    },
  },
};

export default config;
```

---

# PART 5: Production Readiness & Quality Checklist

| Area | Requirement | Verification Method |
| :--- | :--- | :--- |
| **Startup Resilience** | Sub-300ms verification of `/app-control` before displaying splash | Cached response with 5s memory fallback |
| **Authentication** | Constant-time passwordless OTP with 60s cooldown | Verified against `/api/v1/auth/login/*` |
| **Recommendation** | Synergy of Algorithm 1 (Academic), Algo 2 (Dwell), and Algo 3 (Accessories) | Tested with mock campus user IDs |
| **Fulfillment Security** | Delivery OTP card rendered with copy-proof handshake | Verified against Partner App handshake |
| **Offline Handling** | Offline state alerts without app crash; local cart persistence | `@capacitor/network` + IndexedDB fallback |
| **Accessibility** | 48x48px tap targets, 4.5:1 color contrast, screen reader labels | WCAG 2.1 AA compliant |
| **Performance** | Virtual scrolling on product lists, 60fps animations | `@angular/cdk/scrolling` + OnPush change detection |

---
*Blueprint designed for immediate implementation in `E:\helping-services-user-app`.*
