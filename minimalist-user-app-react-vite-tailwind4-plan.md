# Helping Services — Minimalist User App Design Plan
## Tech Stack: React 19 + Vite 6 + TypeScript + Tailwind CSS v4

---

## 1. Design Philosophy: Radical Functional Minimalism

> *"Good design is as little design as possible. Less, but better — because it concentrates on the essential aspects, and the products are not burdened with non-essentials."* — Dieter Rams

The **Helping Services Minimalist User App** rejects the visual noise, neon banners, and gamified pop-ups typical of quick-commerce apps. Instead, it adopts the refined, typography-first, high-precision aesthetic of platforms like **Linear.app**, **Vercel**, **Apple Store**, and **Teenage Engineering**.

```
┌─────────────────────────────────────────────────────────────┐
│                    MINIMALIST PRINCIPLES                    │
├─────────────────────────────────────────────────────────────┤
│ 1. Monochrome-First Base : 95% Neutral / 5% Purposeful Color│
│ 2. Border-Driven Surfaces: Hairline 1px borders over shadows│
│ 3. Content Over Ornaments: Whitespace & typography are visual│
│ 4. Monospace Precision   : SKUs, OTPs, timer, coordinates   │
│ 5. Instant Micro-Feedback: Subtle outline rings, zero lag   │
└─────────────────────────────────────────────────────────────┘
```

---

## 2. Color System & Tailwind CSS v4 `@theme`

Tailwind CSS v4 introduces CSS-first configuration via `@import "tailwindcss";` and `@theme`. We use native CSS custom properties and the `light-dark()` function, adhering to `color-scheme: light dark` to ensure automatic browser element adaptation (scrollbars, form controls) with zero FOUC.

### Semantic Color Matrix

| Token | Light Theme | Dark Theme (OLED) | Intent / Semantic Purpose |
| :--- | :---: | :---: | :--- |
| **`--bg-canvas`** | `#FAFAFA` (Zinc 50) | `#09090B` (Zinc 950) | The primary viewport surface. Clean, glare-free. |
| **`--bg-surface`** | `#FFFFFF` (Pure White) | `#121215` (Zinc 900) | Elevated cards, drawers, modal sheets. |
| **`--bg-subtle`** | `#F4F4F5` (Zinc 100) | `#18181B` (Zinc 900/60) | Search bar, tag chips, secondary buttons. |
| **`--border-hairline`** | `rgba(0, 0, 0, 0.08)` | `rgba(255, 255, 255, 0.08)` | 1px razor-sharp structural divider. |
| **`--border-focus`** | `#09090B` (Zinc 950) | `#FAFAFA` (Zinc 50) | High-contrast focus state (WCAG 1.4.11). |
| **`--text-primary`** | `#09090B` (Zinc 950) | `#F4F4F5` (Zinc 100) | Product names, prices, primary headlines. |
| **`--text-muted`** | `#71717A` (Zinc 500) | `#A1A1AA` (Zinc 400) | Timestamps, stock numbers, secondary details. |
| **`--accent-action`** | `#09090B` (Inverted) | `#FAFAFA` (Inverted) | Primary Action Buttons (Black in Light, White in Dark). |
| **`--accent-live`** | `#10B981` (Emerald 500) | `#34D399` (Emerald 400) | Live tracking radar, in-stock badge, verified check. |
| **`--accent-urgency`**| `#F59E0B` (Amber 500) | `#FBBF24` (Amber 400) | Cart dwell timer (>30m), low inventory warning. |

### Tailwind v4 Configuration (`src/index.css`)

```css
@import "tailwindcss";

@theme {
  --font-sans: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  --font-mono: "JetBrains Mono", "SF Mono", Menlo, Consolas, monospace;

  --color-canvas: light-dark(#fafafa, #09090b);
  --color-surface: light-dark(#ffffff, #121215);
  --color-surface-subtle: light-dark(#f4f4f5, #18181b);
  --color-hairline: light-dark(rgba(0, 0, 0, 0.08), rgba(255, 255, 255, 0.08));
  --color-hairline-strong: light-dark(rgba(0, 0, 0, 0.16), rgba(255, 255, 255, 0.16));
  
  --color-fg: light-dark(#09090b, #f4f4f5);
  --color-fg-muted: light-dark(#71717a, #a1a1aa);
  --color-fg-subtle: light-dark(#a1a1aa, #52525b);

  --color-emerald-live: light-dark(#059669, #34d399);
  --color-amber-dwell: light-dark(#d97706, #fbbf24);
  --color-rose-alert: light-dark(#e11d48, #fb7185);

  --radius-subtle: 8px;
  --radius-card: 14px;
  --radius-pill: 9999px;
}

:root {
  color-scheme: light dark;
}

body {
  background-color: var(--color-canvas);
  color: var(--color-fg);
  font-family: var(--font-sans);
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

/* Custom scrollbar matching dark/light mode */
:root {
  scrollbar-color: var(--color-fg-subtle) transparent;
}
```

---

## 3. Minimalist Layout Architecture

```
┌─────────────────────────────────────────────────────────────┐
│ 📍 Nilgiri · IIT Delhi ▾                       [Ping: 4ms]  │ ← Header (H: 52px)
├─────────────────────────────────────────────────────────────┤
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ ⌘ Search catalog, SKU or companion accessories...       │ │ ← Minimal Search (H: 42px)
│ └─────────────────────────────────────────────────────────┘ │
├─────────────────────────────────────────────────────────────┤
│ All · Electronics · Computing · Lab Gear · Stationery       │ ← Text Filter Tabs
├─────────────────────────────────────────────────────────────┤
│                                                             │
│                                                             │
│                   CONTENT VIEWPORT                          │
│                                                             │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│ [ 🛍️  1 Item · ₹1,24,900                     Checkout ➔ ]   │ ← Floating Bar (H: 50px)
├─────────────────────────────────────────────────────────────┤
│   [Discover]       [Search]       [Orders]       [Profile]  │ ← Dock Bar (H: 56px)
└─────────────────────────────────────────────────────────────┘
```

---

## 4. Screen-by-Screen Minimalist UI/UX Blueprint

---

### Screen 1: Ambient Splash & Guard (`GET /api/v1/app-control?app=user`)

- **Design Intent**: Sub-millisecond startup. If operational, no loader is displayed. If maintenance mode is active, surfaces a distraction-free, terminal-inspired alert.

```
┌───────────────────────────────────────┐
│                                       │
│                                       │
│                ●                      │
│         helping services              │
│                                       │
│                                       │
│     System Upgrade in Progress        │
│     Target return: 02:00 AM IST       │
│                                       │
│     ┌───────────────────────────┐     │
│     │   Refresh status (15s)    │     │
│     └───────────────────────────┘     │
│                                       │
│            ping: offline              │
│                                       │
└───────────────────────────────────────┘
```

- **Tailwind v4 Classes**:
  ```tsx
  <div className="flex min-h-dvh flex-col items-center justify-center bg-canvas px-6 text-center">
    <div className="h-2 w-2 rounded-full bg-emerald-live animate-ping mb-4" />
    <h1 className="font-mono text-sm tracking-widest uppercase text-fg-muted">Helping Services</h1>
    <p className="mt-6 text-lg font-medium text-fg">Scheduled Maintenance</p>
    <p className="mt-1 font-mono text-xs text-fg-muted">Target resume: 02:00 AM IST</p>
    <button className="mt-8 rounded-pill border border-hairline-strong bg-surface px-6 py-2.5 text-xs font-medium hover:bg-surface-subtle transition">
      Refresh connection
    </button>
  </div>
  ```

---

### Screen 2: Passwordless OTP Authentication

- **Design Intent**: Zero passwords, zero social login noise. Clean, auto-advancing 6-digit cryptographic verification.

```
┌───────────────────────────────────────┐
│ [←]                                   │
│                                       │
│ Authenticate                          │
│ Enter your email address to receive   │
│ a single-use verification code.       │
│                                       │
│ Email                                 │
│ ┌───────────────────────────────────┐ │
│ │ aarav.sharma@iitd.ac.in           │ │
│ └───────────────────────────────────┘ │
│                                       │
│ ┌───────────────────────────────────┐ │
│ │ Continue                          │ │
│ └───────────────────────────────────┘ │
│                                       │
│ ───────────────────────────────────── │
│ Verification                          │
│ Code sent to aarav.sharma@iitd.ac.in  │
│                                       │
│ [ 4 ] [ 9 ] [ 2 ]   [ 8 ] [ 1 ] [ 7 ] │
│                                       │
│ Resend code (0:45)                    │
└───────────────────────────────────────┘
```

- **Minimalist OTP Input Component**:
  - Automatically advances focus across inputs via native `useRef` array.
  - Border transitions from `border-hairline` to `border-fg` with no cartoon glow.
  - On 6th digit, triggers instant background verification.

---

### Screen 3: Personalized Feed (Algorithm 1 & 2 Synergy)

- **Design Intent**: Content-first grid. High information density, border-delineated cards, unobtrusive algorithm tags.

```
┌─────────────────────────────────────────────────────────────┐
│ 📍 Nilgiri Hostel, IIT Campus ▾               ● Live (8ms)  │
├─────────────────────────────────────────────────────────────┤
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ ⌘ Search items, categories, SKUs...                     │ │
│ └─────────────────────────────────────────────────────────┘ │
│                                                             │
│ Curated Feed · Based on Computer Science (Year 3)           │
│                                                             │
│ ┌───────────────────────────┐ ┌───────────────────────────┐ │
│ │ [Image: White background] │ │ [Image: White background] │ │
│ │ Apple iPhone 15 Pro       │ │ Keychron K2 V2            │ │
│ │ 128GB · Natural Titanium  │ │ Wireless Mechanical       │ │
│ │                           │ │                           │ │
│ │ ₹1,24,900       [+ Add]   │ │ ₹7,499          [+ Add]   │ │
│ └───────────────────────────┘ └───────────────────────────┘ │
│                                                             │
│ ─────────────────────────────────────────────────────────── │
│ Dwell Alert (Algo 2)                                        │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ Apple 20W USB-C Power Adapter · In cart 22m             │ │
│ │ High demand on campus. Stock reserved.   [ Checkout ➔ ] │ │
│ └─────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

- **Tailwind v4 Product Card**:
  ```tsx
  <div className="group flex flex-col rounded-card border border-hairline bg-surface p-3 transition hover:border-hairline-strong">
    <div className="aspect-square w-full rounded-subtle bg-surface-subtle p-4 flex items-center justify-center">
      <img src={product.thumbnail} alt={product.title} className="max-h-full object-contain mix-blend-multiply dark:mix-blend-normal" />
    </div>
    <div className="mt-3 flex flex-col flex-1 justify-between">
      <div>
        <span className="font-mono text-[10px] uppercase text-fg-muted">{product.brand}</span>
        <h3 className="line-clamp-1 text-sm font-medium text-fg">{product.title}</h3>
      </div>
      <div className="mt-3 flex items-center justify-between">
        <span className="font-mono text-sm font-semibold text-fg">₹{product.price.toLocaleString("en-IN")}</span>
        <button 
          onClick={() => addToCart(product)}
          className="rounded-subtle border border-hairline px-3 py-1 text-xs font-medium text-fg hover:bg-fg hover:text-canvas transition"
        >
          + Add
        </button>
      </div>
    </div>
  </div>
  ```

---

### Screen 4: Weighted Search & Typo Correction

- **Design Intent**: Instant, keyboard-friendly (`Cmd+K`) search modal with fuzzy matching and facet pills.

```
┌─────────────────────────────────────────────────────────────┐
│ 🔍 iphpne|                                          [ Esc ] │
├─────────────────────────────────────────────────────────────┤
│ Did you mean iphone? [Apply]                                │
│                                                             │
│ Filter: [In Stock Only]  [Brand: Apple]  [Price: < ₹1.5L]   │
├─────────────────────────────────────────────────────────────┤
│ RESULTS (18)                                                │
│                                                             │
│ • Apple iPhone 15 Pro (128GB)             ₹1,24,900  [+ Add]│
│   SKU: IPH-15P-128 · Match: 9.4 · In Stock                  │
│                                                             │
│ • Apple iPhone 15 (128GB)                   ₹71,999  [+ Add]│
│   SKU: IPH-15-128 · Match: 8.8 · In Stock                   │
│                                                             │
│ • Spigen Ultra Hybrid MagSafe Case           ₹1,499  [+ Add]│
│   SKU: SPG-15P-MAG · Companion accessory                    │
└─────────────────────────────────────────────────────────────┘
```

---

### Screen 5: Product Detail & Chained Accessory Bundle (Algorithm 3)

- **Design Intent**: Clear specifications, companion recommendations displayed as a compact bundle rather than a bloated carousel.

```
┌─────────────────────────────────────────────────────────────┐
│ [← Back]                                      [Share] [Fav] │
├─────────────────────────────────────────────────────────────┤
│                     [ PRODUCT IMAGE ]                       │
│                         (1 of 4)                            │
│                                                             │
│ Apple iPhone 15 Pro                                         │
│ SKU: IPH-15P-128-NAT · ★ 4.9 (42 reviews)                   │
│                                                             │
│ ₹1,24,900  ~~₹1,29,900~~                                    │
│ 🟢 Ships from Sector 12 Hub · Estimated arrival: 14 mins    │
│                                                             │
│ ─────────────────────────────────────────────────────────── │
│ COMPANION BUNDLE (Algo 3)                                   │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ ☑ Apple iPhone 15 Pro                   ₹1,24,900       │ │
│ │ ☑ 20W USB-C Power Adapter                  ₹1,899       │ │
│ │ ☑ Spigen MagSafe Protective Case           ₹1,499       │ │
│ │                                                         │ │
│ │ Bundle Price: ₹1,27,798 (Save ₹500)     [Add Bundle ➔]  │ │
│ └─────────────────────────────────────────────────────────┘ │
├─────────────────────────────────────────────────────────────┤
│ [ Add Single Item · ₹1,24,900 ]                             │
└─────────────────────────────────────────────────────────────┘
```

---

### Screen 6: Minimalist Cart & Checkout

- **Design Intent**: Clean mathematical ledger. No cartoon discounts. Honest pricing breakdown.

```
┌─────────────────────────────────────────────────────────────┐
│ Cart (2)                                      [Clear Items] │
├─────────────────────────────────────────────────────────────┤
│ Apple iPhone 15 Pro · 128GB                                 │
│ Added 22m ago · Dwell State: Reserved                       │
│ ₹1,24,900                                        [ -  1  + ]│
│                                                             │
│ Apple 20W USB-C Adapter                                     │
│ Added just now                                              │
│ ₹1,899                                           [ -  1  + ]│
│                                                             │
│ ─────────────────────────────────────────────────────────── │
│ Item Subtotal                                     ₹1,26,799 │
│ Campus Delivery (10-Min Express)                       FREE │
│ Packaging Fee                                           ₹29 │
│ Academic Benefit Applied                             - ₹500 │
│ Total                                             ₹1,26,328 │
├─────────────────────────────────────────────────────────────┤
│ Deliver to: Nilgiri Hostel, Room 402 [Change]               │
│ [ Confirm Order & Pay ₹1,26,328 ➔ ]                         │
└─────────────────────────────────────────────────────────────┘
```

---

### Screen 7: Live Radar Tracking & Handshake Delivery OTP

- **Design Intent**: High contrast delivery security card. Monochrome map with clear partner location.

```
┌─────────────────────────────────────────────────────────────┐
│ [← Back]           Order #ORD-20261114-8392                 │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│               [ MONOCHROME ROUTE MAP ]                      │
│                                                             │
│              Store ──────● Partner ───────🏠 You            │
│                         (7 mins)                            │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│ DELIVERY HANDSHAKE CODE                                     │
│ Share with partner only upon receiving goods:               │
│                                                             │
│   ┌───────┐   ┌───────┐   ┌───────┐   ┌───────┐             │
│   │   8   │   │   3   │   │   7   │   │   1   │             │
│   └───────┘   └───────┘   └───────┘   └───────┘             │
│                                                             │
│ Partner: Vikram Singh · Bajaj Pulsar (DL 01 AB 1234)        │
│ [ Call Partner ]                          [ Text Message ]  │
│                                                             │
│ Status:                                                     │
│ ● 17:50 Order placed                                        │
│ ● 17:52 Partner assigned (Vikram)                           │
│ ● 17:58 Package picked up from hub                          │
│ ○ Out for delivery                                          │
│ ○ Delivered                                                 │
└─────────────────────────────────────────────────────────────┘
```

---

## 5. Technical Implementation: React + Vite + TS + Tailwind v4

### Directory Structure

```
helping-services-user-app/
├── index.html                   # Contains <meta name="color-scheme" content="light dark">
├── vite.config.ts              # Vite 6 config with @tailwindcss/vite plugin
├── tsconfig.json
├── package.json
└── src/
    ├── index.css               # Tailwind v4 @import "tailwindcss" and @theme
    ├── main.tsx
    ├── App.tsx                 # Router & System Guard provider
    ├── components/
    │   ├── ui/
    │   │   ├── Button.tsx
    │   │   ├── Input.tsx
    │   │   ├── Modal.tsx
    │   │   ├── Badge.tsx
    │   │   └── OtpInput.tsx
    │   ├── layout/
    │   │   ├── Header.tsx      # Address pill, live ping badge
    │   │   ├── BottomNav.tsx   # 4-item minimalist dock
    │   │   └── CartBar.tsx     # Floating checkout summary
    │   ├── product/
    │   │   ├── ProductCard.tsx
    │   │   ├── CompanionBundle.tsx  # Algorithm 3
    │   │   └── DwellBanner.tsx      # Algorithm 2
    │   └── order/
    │       ├── DeliveryOtpCard.tsx  # Handshake card
    │       └── TrackingTimeline.tsx
    ├── hooks/
    │   ├── useLivePing.ts      # GET /api/v1/ping
    │   ├── useAppControl.ts    # GET /api/v1/app-control
    │   ├── useCart.ts          # Dwell time tracking
    │   ├── useFeed.ts          # Algo 1 & 2 integration
    │   └── useSearch.ts        # Typo correction & debouncing
    ├── services/
    │   └── api.ts              # Axios client with bearer token injection
    └── types/
        ├── product.ts
        ├── order.ts
        └── user.ts
```

### Vite 6 + Tailwind v4 Setup (`vite.config.ts`)

```typescript
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 3000,
    proxy: {
      "/api": {
        target: "http://localhost:8000",
        changeOrigin: true,
      },
    },
  },
});
```

### Clean Delivery OTP Handshake Component (`DeliveryOtpCard.tsx`)

```tsx
import React from "react";

interface DeliveryOtpCardProps {
  otp: string;
  orderId: string;
}

export const DeliveryOtpCard: React.FC<DeliveryOtpCardProps> = ({ otp, orderId }) => {
  const digits = otp.split("");

  return (
    <div className="rounded-card border border-hairline bg-surface p-5 text-center">
      <div className="flex items-center justify-between">
        <span className="font-mono text-[11px] uppercase tracking-wider text-fg-muted">
          Delivery Handshake OTP
        </span>
        <span className="font-mono text-xs text-emerald-live font-medium flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-live" />
          Active
        </span>
      </div>

      <div className="mt-4 flex justify-center gap-2">
        {digits.map((digit, idx) => (
          <div
            key={idx}
            className="flex h-14 w-12 items-center justify-center rounded-subtle border border-hairline-strong bg-surface-subtle font-mono text-2xl font-bold text-fg shadow-xs"
          >
            {digit}
          </div>
        ))}
      </div>

      <p className="mt-3 text-xs text-fg-muted">
        Provide this 4-digit code to your delivery partner only after receiving package{" "}
        <span className="font-mono text-fg">{orderId}</span>.
      </p>
    </div>
  );
};
```

---

## 6. Minimalist UI/UX Checklist

| Pillar | Requirement | How It Is Achieved |
| :--- | :--- | :--- |
| **Monochrome Contrast** | Minimum 4.5:1 text, 3:1 non-text boundary | Verified with `color-scheme: light dark` and zinc tokens. |
| **Clutter Elimination** | Zero interstitial banners or gamified badges | High-information density typography replaces graphics. |
| **Algorithm Transparency** | User understands why products appear | Subtle chips: *"Based on CS Year 3"* (Algo 1), *"Companion"* (Algo 3). |
| **Instant Cart Dwell Urgency** | No aggressive pop-up countdown timers | Clean inline dwell bar: *"Reserved · In cart 22m"* (Algo 2). |
| **Delivery Security** | Tamper-proof handover | Large monospace OTP card requiring partner physical entry. |
| **Performance** | <100ms interaction latency | Tailwind v4 zero-runtime CSS + Vite 6 ESM build. |

---
*Blueprint saved for execution in `E:\helping-services-user-app`.*
