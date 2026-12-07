# RideCare API Contract (`v1`)

Multi-tenant SaaS API for local 2-wheeler garages (India, INR, IST).

---

## 1. Global Conventions

### 1.1 Base URL & Versioning
- All endpoints are prefixed with **`/api/v1`**.
- Example: `POST /api/v1/auth/login`.

### 1.2 Authentication & Multi-Tenancy
- **Auth**: `Authorization: Bearer <accessToken>` (JWT).
- **Owner & Staff (`GARAGE_OWNER`, `STAFF`)**: Every `/api/v1/garage/*` and `/api/v1/rider/*` route derives `garage_id` strictly from the authenticated user's JWT (`req.user.garageId`). Never read or trust `garage_id` from the request body or query string.
- **Clients (`CLIENT`)**: Garage-scoped client routes carry `:slug` in the path (e.g., `/api/v1/garages/:slug/slots`, `/api/v1/garages/:slug/services`, `/api/v1/garages/:slug/bookings`). The server resolves `garage_id` from `:slug` and verifies active membership via `client_garage_links` (except `GET /api/v1/garages/:slug` and `POST /api/v1/garages/:slug/join`).
- **Platform Admin (`PLATFORM_ADMIN`)**: Cross-tenant access restricted to `/api/v1/admin/*` endpoints.

### 1.3 Cross-Tenant ID Verification (Anti-Probing)
For every endpoint that accepts the ID of another resource (`staffId`, `bayId`, `vehicleId`, `serviceId`, `bookingId`, `workerId`, `riderId`, `inventoryId`, `itemId`, `paymentId`, `complaintId`), the server **MUST** verify that the referenced resource belongs to the same `garage_id` (or to the calling `CLIENT`) and return **`404 NOT_FOUND`** — never `403 FORBIDDEN` — when it does not, so cross-tenant IDs cannot be probed.

Affected endpoints:
- `GET/PATCH/DELETE /api/v1/vehicles/:id`, `GET /api/v1/vehicles/:id/history`, `GET /api/v1/vehicles/:id/guidance`, `POST /api/v1/vehicles/:id/parts/:partId/issue`
- `POST /api/v1/garages/:slug/bookings` (`vehicleId`, `serviceId`, `slotId`)
- `GET /api/v1/bookings/:id`, `POST /api/v1/bookings/:id/cancel`, `POST /api/v1/bookings/:id/reschedule`, `POST /api/v1/bookings/:id/estimate/approve`, `GET /api/v1/bookings/:id/tracking`, `POST /api/v1/bookings/:id/pickup-request`
- `PATCH /api/v1/garage/bookings/:id/pickup-drop/assign` (`bookingId`, `riderId`), `POST /api/v1/garage/bookings/:id/pickup-drop/reissue-otp` (`bookingId`)
- `PATCH /api/v1/rider/jobs/:id/status`, `POST /api/v1/rider/jobs/:id/verify-otp`
- `POST /api/v1/garage/bookings/walk-in` (`serviceId`, `slotId`), `PATCH /api/v1/garage/bookings/:id/status` (`bookingId`, `assignedBayId`), `PATCH /api/v1/garage/bookings/:id/tracking`, `PATCH /api/v1/garage/bookings/:id/worker` (`bookingId`, `staffId`)
- `POST /api/v1/garage/bookings/:id/items`, `PATCH/DELETE /api/v1/garage/bookings/:id/items/:itemId` (`bookingId`, `itemId`)
- `PATCH /api/v1/garage/staff/:id`, `PATCH /api/v1/garage/staff/:id/deactivate`
- `PATCH/DELETE /api/v1/garage/bays/:id` (`bayId`, `currentBookingId`)
- `PATCH /api/v1/garage/inventory/:id`, `POST /api/v1/garage/inventory/:id/adjust`
- `PATCH/DELETE /api/v1/garage/services/:id`
- `POST /api/v1/payments/razorpay/order` (`bookingId`), `POST /api/v1/payments/razorpay/verify` (`paymentId`), `POST /api/v1/payments/manual` (`bookingId`), `GET /api/v1/bookings/:id/payments`, `POST /api/v1/garage/payments/:id/refund` (`paymentId`)
- `POST /api/v1/garage/bookings/:id/invoice/finalize`, `GET /api/v1/bookings/:id/invoice`, `GET /api/v1/bookings/:id/invoice/pdf`
- `POST /api/v1/bookings/:id/feedback`, `POST /api/v1/complaints` (`bookingId`), `PATCH /api/v1/garage/complaints/:id`, `POST /api/v1/complaints/:id/messages`
- `PATCH /api/v1/notifications/:id/read`

### 1.4 Money, Dates & Status Enums
- **Money**: Stored and transmitted as **integer paise** (`100` paise = ₹1 INR). *(Note: the legacy frontend mock in `frontend/src/services/api.js` currently uses integer rupees; backend and migrated frontend use integer paise.)*
- **Dates & Times**: Stored and transmitted in **UTC ISO-8601** (`YYYY-MM-DDTHH:mm:ss.sssZ`). Date-only filters use `YYYY-MM-DD` (interpreted in `Asia/Kolkata` IST by the garage schedule). All display formatting in IST is handled by the client.
- **Status Enums**: All status values are uppercase enums; the frontend maps them to human-readable display labels:
  - **Booking status**: `REQUESTED`, `CONFIRMED`, `IN_SERVICE`, `COMPLETED`, `DELIVERED`, `CANCELLED`
  - **Tracking stage**: `INSPECTION`, `PARTS_ORDERED`, `REPAIR`, `QC`, `READY`
  - **Complaint status**: `OPEN`, `IN_REVIEW`, `RESOLVED`

### 1.5 Pagination & Filtering
List endpoints support standard query parameters:
- `page` (integer, default `1`, min `1`)
- `limit` (integer, default `20`, max `100`)
- `sort` (string, e.g. `createdAt:desc`, `date:asc`)
- `status` (enum string, resource-specific)
- `from`, `to` (UTC ISO-8601 or `YYYY-MM-DD` date range)
- `q` (search string)

Paginated responses use the envelope:
```json
{
  "data": [],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 42,
    "totalPages": 3
  }
}
```

### 1.6 Idempotency
- **`Idempotency-Key`** header (UUID v4) is **required** on:
  - `POST /api/v1/garages/:slug/bookings`
  - `POST /api/v1/garage/bookings/walk-in`
  - `POST /api/v1/bookings/:id/cancel`
  - `POST /api/v1/bookings/:id/reschedule`
  - `POST /api/v1/bookings/:id/estimate/approve`
  - `POST /api/v1/bookings/:id/pickup-request`
  - `POST /api/v1/garage/bookings/:id/items`
  - `POST /api/v1/garage/inventory/:id/adjust`
  - `POST /api/v1/garage/bookings/:id/invoice/finalize`
  - `POST /api/v1/payments/razorpay/order`
  - `POST /api/v1/payments/razorpay/verify`
  - `POST /api/v1/payments/manual`
  - `POST /api/v1/garage/payments/:id/refund`
- Duplicate requests with the same key and caller return the original response without re-executing side effects. Keys expire after 24 hours.
- `POST /api/v1/payments/razorpay/webhook` deduplicates retries using `X-Razorpay-Event-Id` / `razorpayPaymentId`.

### 1.7 Rate Limits
| Scope | Limit | Window |
| --- | --- | --- |
| General authenticated API | 120 req | 1 min / IP+user |
| Auth (`/auth/login`, `/auth/signup`, `/auth/refresh`, `/auth/forgot-password`, `/auth/reset-password`) | 10 req | 15 min / IP |
| OTP endpoints (phone verification, pickup OTP verify) | 5 req | 10 min / user+phone |
| OTP reissue (`POST /garage/bookings/:id/pickup-drop/reissue-otp`) | 3 req | 15 min / booking+owner |
| Public garage lookup & onboard | 20 req | 15 min / IP |
| Razorpay webhook | 100 req | 1 min / IP |

### 1.8 Standard Error Format
All errors return JSON matching:
```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable explanation"
  }
}
```
Common error codes: `VALIDATION_ERROR` (`400`), `UNAUTHORIZED` (`401`), `FORBIDDEN` (`403`), `NOT_FOUND` (`404`), `CONFLICT` (`409`), `INVALID_TRANSITION` (`409`), `IDEMPOTENCY_CONFLICT` (`409`), `LOCKED` (`423`), `RATE_LIMITED` (`429`), `INTERNAL_ERROR` (`500`).

### 1.9 Role Permission Matrix
| Capability | `PLATFORM_ADMIN` | `GARAGE_OWNER` | `STAFF` | `CLIENT` |
| --- | :---: | :---: | :---: | :---: |
| Approve / reject / suspend garages & view platform stats | ✅ | ❌ | ❌ | ❌ |
| Garage settings, service catalog, staff management (create/edit/deactivate) | ❌ | ✅ | ❌ | ❌ |
| View garage revenue & financial analytics (`/garage/analytics`) | ❌ | ✅ | ❌ | ❌ |
| Bays & inventory management | ❌ | ✅ | ✅ | ❌ |
| View garage bookings, customers, complaints, feedback, payment status | ❌ | ✅ | ✅ | ❌ |
| Create walk-in booking, assign worker/bay, update tracking, add/remove work items | ❌ | ✅ | ✅ | ❌ |
| Edit work item prices (`unitPricePaise`), record manual cash/UPI payment, issue refund | ❌ | ✅ | ❌ | ❌ |
| Finalize invoice | ❌ | ✅ | ✅ | ❌ |
| Reissue locked pickup OTP | ❌ | ✅ | ❌ | ❌ |
| View assigned pickup/drop jobs & verify pickup/drop handover OTP | ❌ | ❌ | ✅ (Rider) | ❌ |
| Join garage via slug/QR, manage own vehicles, create/cancel/reschedule bookings | ❌ | ❌ | ❌ | ✅ |
| Approve estimate, pay via Razorpay, read pickup OTP, submit feedback/complaints | ❌ | ❌ | ❌ | ✅ |

---

## 2. Legacy Mock Path Mapping (`api.js` → `/api/v1`)

| Legacy Mock Path (`frontend/src/services/api.js`) | New `/api/v1` Path | Notes |
| --- | --- | --- |
| `POST /auth/signup` | `POST /api/v1/auth/signup` | Client signup only (owners use `/garages/onboard`) |
| `POST /auth/login` | `POST /api/v1/auth/login` | Unchanged semantics |
| `GET /auth/me` | `GET /api/v1/auth/me` | Returns user + linked garages |
| `GET /api/vehicles` | `GET /api/v1/vehicles` | Client-owned vehicles |
| `POST /api/vehicles` | `POST /api/v1/vehicles` | Client-owned vehicles |
| `GET /api/vehicles/:id` | `GET /api/v1/vehicles/:id` | Client-owned or garage-authorized |
| `GET /api/vehicles/:id/guidance` | `GET /api/v1/vehicles/:id/guidance` | Service intervals & tips |
| `POST /api/vehicles/:id/parts/:partId/issue` | `POST /api/v1/vehicles/:id/parts/:partId/issue` | Report part issue |
| `GET /api/slots?date=YYYY-MM-DD` | `GET /api/v1/garages/:slug/slots?date=YYYY-MM-DD` | Scoped by garage slug |
| `GET /api/bookings` | `GET /api/v1/bookings` | Client's bookings across linked garages |
| `POST /api/bookings` | `POST /api/v1/garages/:slug/bookings` | Scoped by garage slug; prices in paise |
| `GET /api/bookings/:id` | `GET /api/v1/bookings/:id` | Includes pickup OTP for `CLIENT` only |
| `POST /api/bookings/:id/pickup-request` | `POST /api/v1/bookings/:id/pickup-request` | Requests pickup/drop |
| `GET /api/bookings/:id/tracking` | `GET /api/v1/bookings/:id/tracking` | Live stage & history |
| `PATCH /api/bookings/:id/tracking` | `PATCH /api/v1/garage/bookings/:id/tracking` | Moved under `/garage/*` |
| `PATCH /api/bookings/:id/worker` | `PATCH /api/v1/garage/bookings/:id/worker` | Moved under `/garage/*` |
| `GET /api/dealer/workers` | `GET /api/v1/garage/staff` | Replaced `/dealer/*` with `/garage/*` |
| `GET /api/dealer/bays` | `GET /api/v1/garage/bays` | Replaced `/dealer/*` |
| `PATCH /api/dealer/bays/:id` | `PATCH /api/v1/garage/bays/:id` | Replaced `/dealer/*` |
| `GET /api/dealer/bookings` | `GET /api/v1/garage/bookings` | Replaced `/dealer/*` |
| `PATCH /api/dealer/bookings/:id/status` | `PATCH /api/v1/garage/bookings/:id/status` | Replaced `/dealer/*` |
| `GET /api/dealer/inventory` | `GET /api/v1/garage/inventory` | Replaced `/dealer/*` |
| `GET /api/dealer/analytics` | `GET /api/v1/garage/analytics` | Replaced `/dealer/*`; `GARAGE_OWNER` only |
| `GET /api/dealer/complaints` | `GET /api/v1/garage/complaints` | Replaced `/dealer/*` |
| `GET /api/notifications` | `GET /api/v1/notifications` | User-scoped |
| `PATCH /api/notifications/:id/read` | `PATCH /api/v1/notifications/:id/read` | User-scoped |
| `PATCH /api/notifications/read-all` | `PATCH /api/v1/notifications/read-all` | User-scoped |
| `GET /api/notifications/preferences` | `GET /api/v1/notifications/preferences` | User-scoped |
| `PATCH /api/notifications/preferences` | `PATCH /api/v1/notifications/preferences` | User-scoped |

---

## 3. Auth & Account Endpoints

### `POST /api/v1/auth/signup`
- **Role**: `PUBLIC`
- **Request Body**:
  ```json
  {
    "name": "Rahul Sharma",
    "email": "rahul@example.com",
    "phone": "+919876543210",
    "password": "StrongPassword123!"
  }
  ```
- **Response (`201`)**:
  ```json
  {
    "accessToken": "jwt...",
    "refreshToken": "jwt...",
    "user": {
      "id": "usr_01",
      "name": "Rahul Sharma",
      "email": "rahul@example.com",
      "phone": "+919876543210",
      "phoneVerified": false,
      "role": "CLIENT",
      "createdAt": "2026-12-07T10:00:00.000Z"
    }
  }
  ```
- **Errors**: `400 VALIDATION_ERROR`, `409 CONFLICT` (email or phone already exists), `429 RATE_LIMITED`.

### `POST /api/v1/auth/login`
- **Role**: `PUBLIC`
- **Request Body**:
  ```json
  {
    "email": "rahul@example.com",
    "password": "StrongPassword123!"
  }
  ```
- **Response (`200`)**: `{ "accessToken": "jwt...", "refreshToken": "jwt...", "user": { ... } }`
- **Errors**: `400 VALIDATION_ERROR`, `401 UNAUTHORIZED` (invalid credentials), `403 FORBIDDEN` (user deactivated or garage suspended), `429 RATE_LIMITED`.

### `GET /api/v1/auth/me`
- **Role**: `PLATFORM_ADMIN`, `GARAGE_OWNER`, `STAFF`, `CLIENT`
- **Response (`200`)**:
  ```json
  {
    "user": {
      "id": "usr_01",
      "name": "Rahul Sharma",
      "email": "rahul@example.com",
      "phone": "+919876543210",
      "phoneVerified": true,
      "role": "CLIENT",
      "garageId": null,
      "linkedGarages": [{ "id": "gar_01", "name": "Apex Speed Moto Works", "slug": "apex-speed-moto" }]
    }
  }
  ```
- **Errors**: `401 UNAUTHORIZED`.

### `POST /api/v1/auth/refresh` `[NEW]`
- **Role**: `PUBLIC` (valid refresh token, rate-limited per §1.7)
- **Request Body**: `{ "refreshToken": "jwt..." }`
- **Response (`200`)**: `{ "accessToken": "jwt...", "refreshToken": "jwt..." }`
- **Errors**: `400 VALIDATION_ERROR`, `401 UNAUTHORIZED` (expired/revoked refresh token), `429 RATE_LIMITED`.

### `POST /api/v1/auth/logout` `[NEW]`
- **Role**: `PLATFORM_ADMIN`, `GARAGE_OWNER`, `STAFF`, `CLIENT`
- **Request Body**: `{ "refreshToken": "jwt..." }`
- **Response (`200`)**: `{ "success": true }`
- **Errors**: `401 UNAUTHORIZED`.

### `POST /api/v1/auth/forgot-password` `[NEW]`
- **Role**: `PUBLIC`
- **Request Body**: `{ "email": "rahul@example.com" }`
- **Response (`200`)**: `{ "success": true, "message": "If an account exists, a reset link has been sent." }`
- **Errors**: `400 VALIDATION_ERROR`, `429 RATE_LIMITED`.

### `POST /api/v1/auth/reset-password` `[NEW]`
- **Role**: `PUBLIC`
- **Request Body**: `{ "token": "reset_tok_...", "newPassword": "NewStrongPassword123!" }`
- **Response (`200`)**: `{ "success": true }`
- **Errors**: `400 VALIDATION_ERROR` (invalid/expired token), `429 RATE_LIMITED`.

### `POST /api/v1/auth/phone/send-otp` `[NEW]`
- **Role**: `CLIENT`, `GARAGE_OWNER`, `STAFF`
- **Request Body**: `{ "phone": "+919876543210" }`
- **Response (`200`)**: `{ "success": true, "expiresInSeconds": 300 }`
- **Errors**: `400 VALIDATION_ERROR`, `401 UNAUTHORIZED`, `429 RATE_LIMITED`.

### `POST /api/v1/auth/phone/verify` `[NEW]`
- **Role**: `CLIENT`, `GARAGE_OWNER`, `STAFF`
- **Request Body**: `{ "phone": "+919876543210", "otp": "482910" }`
- **Response (`200`)**: `{ "success": true, "phoneVerified": true }`
- **Errors**: `400 VALIDATION_ERROR` (wrong/expired OTP), `401 UNAUTHORIZED`, `429 RATE_LIMITED`.

---

## 4. Garage Onboarding, Settings & Client Join (`[NEW]`)

### `POST /api/v1/garages/onboard` `[NEW]`
- **Role**: `PUBLIC` only (creates a new `GARAGE_OWNER` user and a `PENDING` garage; not callable by already-logged-in users).
- **Request Body**:
  ```json
  {
    "ownerName": "Vikram Desai",
    "email": "vikram@apexmoto.in",
    "phone": "+919820011223",
    "password": "StrongPassword123!",
    "garageName": "Apex Speed Moto Works",
    "slug": "apex-speed-moto",
    "address": "Plot 14, Baner Road, Pune 411045",
    "city": "Pune",
    "gstin": "27AABCU9603R1ZM"
  }
  ```
- **Response (`201`)**:
  ```json
  {
    "garage": {
      "id": "gar_01",
      "name": "Apex Speed Moto Works",
      "slug": "apex-speed-moto",
      "status": "PENDING",
      "createdAt": "2026-12-07T10:00:00.000Z"
    },
    "owner": {
      "id": "usr_d01",
      "name": "Vikram Desai",
      "email": "vikram@apexmoto.in",
      "role": "GARAGE_OWNER"
    }
  }
  ```
- **Errors**: `400 VALIDATION_ERROR`, `409 CONFLICT` (slug, email, or phone already exists), `429 RATE_LIMITED`.

### `GET /api/v1/garage/settings` `[NEW]`
- **Role**: `GARAGE_OWNER`
- **Response (`200`)**:
  ```json
  {
    "id": "gar_01",
    "name": "Apex Speed Moto Works",
    "slug": "apex-speed-moto",
    "qrUrl": "https://app.ridecare.in/g/apex-speed-moto",
    "status": "ACTIVE",
    "phone": "+919820011223",
    "address": "Plot 14, Baner Road, Pune 411045",
    "gstin": "27AABCU9603R1ZM",
    "gstPercent": 18,
    "pickupDropFeePaise": 15000,
    "advanceBookingPercent": 20,
    "operatingHours": { "open": "09:00", "close": "19:00", "closedDays": ["SUN"] }
  }
  ```
- **Errors**: `401 UNAUTHORIZED`, `403 FORBIDDEN`.

### `PATCH /api/v1/garage/settings` `[NEW]`
- **Role**: `GARAGE_OWNER`
- **Request Body**: Partial of `{ name, phone, address, gstin, gstPercent, pickupDropFeePaise, advanceBookingPercent, operatingHours }`.
- **Response (`200`)**: Updated garage settings object.
- **Errors**: `400 VALIDATION_ERROR`, `401 UNAUTHORIZED`, `403 FORBIDDEN`.

### `GET /api/v1/garages/:slug` `[NEW]`
- **Role**: `PUBLIC`
- **Response (`200`)**:
  ```json
  {
    "id": "gar_01",
    "name": "Apex Speed Moto Works",
    "slug": "apex-speed-moto",
    "address": "Plot 14, Baner Road, Pune 411045",
    "city": "Pune",
    "phone": "+919820011223",
    "operatingHours": { "open": "09:00", "close": "19:00", "closedDays": ["SUN"] },
    "pickupDropFeePaise": 15000
  }
  ```
- **Errors**: `404 NOT_FOUND` (unknown or non-active garage), `429 RATE_LIMITED`.

### `POST /api/v1/garages/:slug/join` `[NEW]`
- **Role**: `CLIENT`
- **Request Body**: `{}` (optional `{ "referralSource": "QR" | "LINK" }`)
- **Response (`200` / `201`)**:
  ```json
  {
    "linked": true,
    "garage": { "id": "gar_01", "name": "Apex Speed Moto Works", "slug": "apex-speed-moto" },
    "joinedAt": "2026-12-07T10:05:00.000Z"
  }
  ```
- **Errors**: `401 UNAUTHORIZED`, `403 FORBIDDEN`, `404 NOT_FOUND` (garage not active).

---

## 5. Vehicles

### `GET /api/v1/vehicles`
- **Role**: `CLIENT`
- **Query**: `page`, `limit`
- **Response (`200`)**: `{ "data": [Vehicle], "meta": { ... } }`
- **Errors**: `401 UNAUTHORIZED`, `403 FORBIDDEN`.

### `POST /api/v1/vehicles`
- **Role**: `CLIENT`
- **Request Body**: `{ "make": "Royal Enfield", "model": "Hunter 350", "year": 2023, "regNumber": "MH-12-AB-1909", "color": "Rebel Blue", "odometer": 6400 }`
- **Response (`201`)**: Created `Vehicle` object (`id`, `userId`, `make`, `model`, `year`, `regNumber`, `color`, `odometer`, `status`, `healthScore`, `partStatuses`, `createdAt`).
- **Errors**: `400 VALIDATION_ERROR`, `401 UNAUTHORIZED`, `409 CONFLICT` (duplicate `regNumber` for user).

### `GET /api/v1/vehicles/:id`
- **Role**: `CLIENT` (owner), `GARAGE_OWNER`, `STAFF` (if vehicle has booking at caller's garage)
- **Response (`200`)**: `Vehicle` object.
- **Errors**: `401 UNAUTHORIZED`, `404 NOT_FOUND`.

### `PATCH /api/v1/vehicles/:id` `[NEW]`
- **Role**: `CLIENT` (owner)
- **Request Body**: Partial of `{ make, model, year, regNumber, color, odometer }`.
- **Response (`200`)**: Updated `Vehicle` object.
- **Errors**: `400 VALIDATION_ERROR`, `401 UNAUTHORIZED`, `404 NOT_FOUND`.

### `DELETE /api/v1/vehicles/:id` `[NEW]`
- **Role**: `CLIENT` (owner)
- **Response (`200`)**: `{ "success": true, "deletedId": "veh_01" }` (soft-deleted if past bookings exist).
- **Errors**: `401 UNAUTHORIZED`, `404 NOT_FOUND`, `409 CONFLICT` (active booking in progress).

### `GET /api/v1/vehicles/:id/history` `[NEW]`
- **Role**: `CLIENT` (owner), `GARAGE_OWNER`, `STAFF` (scoped to caller's garage)
- **Query**: `page`, `limit`, `from`, `to`
- **Response (`200`)**: `{ "vehicleId": "veh_01", "data": [ { "bookingId": "...", "garageName": "...", "date": "...", "serviceType": "...", "odometer": 6400, "totalPaise": 220000, "status": "DELIVERED" } ], "meta": { ... } }`
- **Errors**: `401 UNAUTHORIZED`, `404 NOT_FOUND`.

### `GET /api/v1/vehicles/:id/guidance`
- **Role**: `CLIENT` (owner)
- **Response (`200`)**: `{ "vehicleId": "veh_01", "make": "...", "model": "...", "recommendedOil": "...", "tirePressure": { "front": "28-32 PSI", "rear": "32-36 PSI" }, "intervals": [...], "tips": [...] }`
- **Errors**: `401 UNAUTHORIZED`, `404 NOT_FOUND`.

### `POST /api/v1/vehicles/:id/parts/:partId/issue`
- **Role**: `CLIENT` (owner)
- **Request Body**: `{ "description": "Chain slack noise above 40 kmph" }`
- **Response (`200`)**: `{ "success": true, "partId": "chain", "status": "ISSUE_REPORTED", "healthScore": 82 }`
- **Errors**: `400 VALIDATION_ERROR`, `401 UNAUTHORIZED`, `404 NOT_FOUND`.

---

## 6. Service Catalog & Price List (`[NEW]`)

### `GET /api/v1/garages/:slug/services` `[NEW]`
- **Role**: `CLIENT` (verified via `client_garage_links`)
- **Query**: `category`, `activeOnly=true`, `page`, `limit`
- **Response (`200`)**:
  ```json
  {
    "data": [
      {
        "id": "svc_01",
        "name": "Periodic General Service",
        "category": "Maintenance",
        "description": "24-point check, oil change, chain lube & wash",
        "basePricePaise": 149900,
        "estimatedMinutes": 90,
        "isActive": true
      }
    ],
    "meta": { "page": 1, "limit": 20, "total": 1, "totalPages": 1 }
  }
  ```
- **Errors**: `401 UNAUTHORIZED`, `403 FORBIDDEN` (not linked to garage), `404 NOT_FOUND`.

### `GET /api/v1/garage/services` `[NEW]`
- **Role**: `GARAGE_OWNER`, `STAFF`
- **Query**: `category`, `activeOnly`, `page`, `limit`
- **Response (`200`)**: Same paginated service catalog list scoped to `req.user.garageId`.
- **Errors**: `401 UNAUTHORIZED`, `403 FORBIDDEN`.

### `POST /api/v1/garage/services` `[NEW]`
- **Role**: `GARAGE_OWNER`
- **Request Body**: `{ "name": "Periodic General Service", "category": "Maintenance", "description": "...", "basePricePaise": 149900, "estimatedMinutes": 90 }`
- **Response (`201`)**: Created service catalog item.
- **Errors**: `400 VALIDATION_ERROR`, `401 UNAUTHORIZED`, `403 FORBIDDEN`.

### `PATCH /api/v1/garage/services/:id` `[NEW]`
- **Role**: `GARAGE_OWNER`
- **Request Body**: Partial of `{ name, category, description, basePricePaise, estimatedMinutes, isActive }`.
- **Response (`200`)**: Updated service catalog item.
- **Errors**: `400 VALIDATION_ERROR`, `401 UNAUTHORIZED`, `403 FORBIDDEN`, `404 NOT_FOUND`.

### `DELETE /api/v1/garage/services/:id` `[NEW]`
- **Role**: `GARAGE_OWNER`
- **Response (`200`)**: `{ "success": true, "deletedId": "svc_01" }` (soft-deactivated if referenced by past bookings).
- **Errors**: `401 UNAUTHORIZED`, `403 FORBIDDEN`, `404 NOT_FOUND`.

---

## 7. Slots & Client Bookings

### `GET /api/v1/garages/:slug/slots`
- **Role**: `CLIENT` (verified via `client_garage_links`)
- **Query**: `date=YYYY-MM-DD` (IST date)
- **Response (`200`)**: `{ "date": "2026-12-08", "slots": [{ "id": "slot_01", "time": "09:00 AM - 10:30 AM", "period": "Morning", "available": true, "remainingCapacity": 2 }] }`
- **Errors**: `400 VALIDATION_ERROR`, `401 UNAUTHORIZED`, `403 FORBIDDEN`, `404 NOT_FOUND`.

### `GET /api/v1/bookings`
- **Role**: `CLIENT`
- **Query**: `page`, `limit`, `status`, `slug`, `from`, `to`
- **Response (`200`)**: `{ "data": [Booking], "meta": { ... } }`
- **Errors**: `401 UNAUTHORIZED`, `403 FORBIDDEN`.

### `POST /api/v1/garages/:slug/bookings`
- **Role**: `CLIENT` (verified via `client_garage_links`)
- **Headers**: `Idempotency-Key: <uuid>` (required)
- **Pricing Rule**: The client **never** sends prices or totals. The server computes `estimatedCostPaise` and `advanceRequiredPaise` strictly from the garage's service catalog and garage settings (`pickupDropFeePaise`, `advanceBookingPercent`).
- **Request Body**:
  ```json
  {
    "vehicleId": "veh_01",
    "serviceId": "svc_01",
    "date": "2026-12-08",
    "slotId": "slot_01",
    "customNotes": "Chain noise on acceleration",
    "pickupDrop": true,
    "pickupAddress": "Flat 302, Hillview Apts, Baner"
  }
  ```
- **Response (`201`)**:
  ```json
  {
    "id": "BK-2026-1042",
    "garageId": "gar_01",
    "userId": "usr_01",
    "vehicleId": "veh_01",
    "status": "REQUESTED",
    "estimatedCostPaise": 220000,
    "advanceRequiredPaise": 44000,
    "pickupDrop": true,
    "pickupAddress": "Flat 302, Hillview Apts, Baner",
    "pickupOtp": "7419",
    "estimateApproved": false,
    "createdAt": "2026-12-07T20:30:00.000Z"
  }
  ```
- **Errors**: `400 VALIDATION_ERROR`, `401 UNAUTHORIZED`, `403 FORBIDDEN`, `404 NOT_FOUND`, `409 CONFLICT` (slot full or duplicate `Idempotency-Key` with different payload).

### `GET /api/v1/bookings/:id`
- **Role**: `CLIENT` (own booking), `GARAGE_OWNER`, `STAFF` (caller's garage)
- **Response (`200`)**: Full `Booking` object including `estimatedCostPaise`, `paidPaise`, `balanceDuePaise`, `items` (`[{ id, name, type, quantity, unitPricePaise, totalPaise }]`), `timeline`, `tracking`, and `paymentsSummary`. **`pickupOtp` is returned ONLY to the owning `CLIENT`** (never to `STAFF` or `GARAGE_OWNER`).
- **Errors**: `401 UNAUTHORIZED`, `404 NOT_FOUND`.

### `POST /api/v1/bookings/:id/cancel` `[NEW]`
- **Role**: `CLIENT` (own booking), `GARAGE_OWNER`
- **Headers**: `Idempotency-Key: <uuid>` (required)
- **Request Body**: `{ "reason": "Travel plan changed" }`
- **Response (`200`)**: `{ "success": true, "status": "CANCELLED", "cancelledAt": "2026-12-07T20:35:00.000Z" }`
- **Errors**: `400 VALIDATION_ERROR`, `401 UNAUTHORIZED`, `404 NOT_FOUND`, `409 CONFLICT` (cannot cancel once `IN_SERVICE`, `COMPLETED`, or `DELIVERED`).

### `POST /api/v1/bookings/:id/reschedule` `[NEW]`
- **Role**: `CLIENT` (own booking), `GARAGE_OWNER`, `STAFF`
- **Headers**: `Idempotency-Key: <uuid>` (required)
- **Request Body**: `{ "date": "2026-12-09", "slotId": "slot_02" }`
- **Response (`200`)**: Updated `Booking` with new `date`, `slotId`, `slotTime`.
- **Errors**: `400 VALIDATION_ERROR`, `401 UNAUTHORIZED`, `404 NOT_FOUND`, `409 CONFLICT` (slot full or booking already `IN_SERVICE`).

### `POST /api/v1/bookings/:id/estimate/approve` `[NEW]`
- **Role**: `CLIENT` (own booking)
- **Headers**: `Idempotency-Key: <uuid>` (required)
- **Request Body**: `{ "approved": true, "notes": "Approved oil + brake pad replacement" }`
- **Response (`200`)**: `{ "success": true, "estimateApproved": true, "approvedAt": "2026-12-07T20:40:00.000Z", "approvedTotalPaise": 285000 }`
- **Errors**: `400 VALIDATION_ERROR`, `401 UNAUTHORIZED`, `404 NOT_FOUND`.

### `GET /api/v1/bookings/:id/tracking`
- **Role**: `CLIENT` (own booking), `GARAGE_OWNER`, `STAFF` (caller's garage)
- **Response (`200`)**: `{ "stage": "REPAIR", "worker": { "id": "stf_01", "name": "Amit K.", "specialization": "Master Tech" }, "eta": "45 mins", "delayReason": null, "updatedAt": "...", "history": [...] }`
- **Errors**: `401 UNAUTHORIZED`, `404 NOT_FOUND`.

---

## 8. Pickup/Drop Logistics & Rider Portal (`[NEW]`)

> **Pickup OTP Security & Delivery Rule**: `pickupOtp` is generated by the system and stored **hashed** in the database. It is shown to the owning `CLIENT` in the app (`POST /garages/:slug/bookings`, `POST /bookings/:id/pickup-request`, `GET /bookings/:id`) AND may be sent by **SMS/WhatsApp to the client's own verified phone only**. Walk-in clients without an app account receive `pickupOtp` by **SMS/WhatsApp** (on their `customerPhone`). It is **never** sent or returned to `GARAGE_OWNER` or `STAFF`, and **never** appears in garage or rider endpoints, Socket.IO realtime payloads, server logs, or audit logs.

### `POST /api/v1/bookings/:id/pickup-request`
- **Role**: `CLIENT` (own booking)
- **Headers**: `Idempotency-Key: <uuid>` (required)
- **Request Body**: `{ "address": "Flat 302, Hillview Apts, Baner", "notes": "Call on arrival" }`
- **Response (`200`)**: `{ "success": true, "booking": { ... }, "pickupOtp": "7419" }`
- **Errors**: `400 VALIDATION_ERROR`, `401 UNAUTHORIZED`, `404 NOT_FOUND`, `409 CONFLICT` (pickup already active or booking is past `CONFIRMED`).

### `PATCH /api/v1/garage/bookings/:id/pickup-drop/assign` `[NEW]`
- **Role**: `GARAGE_OWNER`, `STAFF`
- **Request Body**: `{ "riderId": "stf_04", "type": "PICKUP" }` (`"PICKUP"` | `"DROP"`)
- **Response (`200`)**: `{ "success": true, "rider": { "id": "stf_04", "name": "Karan S." }, "jobStatus": "ASSIGNED" }`
- **Errors**: `400 VALIDATION_ERROR`, `401 UNAUTHORIZED`, `403 FORBIDDEN`, `404 NOT_FOUND`.

### `POST /api/v1/garage/bookings/:id/pickup-drop/reissue-otp` `[NEW]`
- **Role**: `GARAGE_OWNER` (used when `pickupOtp` is locked after 5 failed verification attempts)
- **Side Effects**:
  - Generates a new hashed OTP and delivers it to the **client only** (visible in the owning `CLIENT`'s `GET /bookings/:id` and/or sent via SMS/WhatsApp to the client's verified phone or walk-in `customerPhone`).
  - Writes an **audit log entry** (`garageId`, `bookingId`, `actorUserId`, `action: "PICKUP_OTP_REISSUED"`, `timestamp` — never logging the OTP value).
- **Response (`200`)**: `{ "success": true, "otpReissued": true }` *(Response must **NOT** include the new OTP.)*
- **Errors**: `401 UNAUTHORIZED`, `403 FORBIDDEN`, `404 NOT_FOUND`, `429 RATE_LIMITED`.

### `GET /api/v1/rider/jobs` `[NEW]`
- **Role**: `STAFF` (returns only pickup/drop jobs assigned to the authenticated staff member within `req.user.garageId`)
- **Query**: `status`, `date`, `page`, `limit`
- **Response (`200`)**:
  ```json
  {
    "data": [
      {
        "jobId": "pj_01",
        "bookingId": "BK-2026-1042",
        "type": "PICKUP",
        "status": "ASSIGNED",
        "customerName": "Rahul Sharma",
        "customerPhone": "+919876543210",
        "address": "Flat 302, Hillview Apts, Baner",
        "vehicle": { "make": "Royal Enfield", "model": "Hunter 350", "regNumber": "MH-12-AB-1909" }
      }
    ],
    "meta": { "page": 1, "limit": 20, "total": 1, "totalPages": 1 }
  }
  ```
- **Errors**: `401 UNAUTHORIZED`, `403 FORBIDDEN`.

### `PATCH /api/v1/rider/jobs/:id/status` `[NEW]`
- **Role**: `STAFF` (assigned rider for operational statuses), `GARAGE_OWNER` (`CANCELLED` only)
- **Allowed Transitions**:
  - **`PICKUP` jobs**:
    - `ASSIGNED` → `EN_ROUTE` | `CANCELLED` (owner only)
    - `EN_ROUTE` → `ARRIVED` | `CANCELLED` (owner only)
    - `ARRIVED` → `PICKED_UP` (only via `POST /api/v1/rider/jobs/:id/verify-otp`) | `CANCELLED` (owner only)
    - `PICKED_UP` → `AT_GARAGE`
    - `AT_GARAGE` → *(terminal)*
  - **`DROP` jobs**:
    - `ASSIGNED` → `OUT_FOR_DELIVERY` | `CANCELLED` (owner only)
    - `OUT_FOR_DELIVERY` → `ARRIVED` | `CANCELLED` (owner only)
    - `ARRIVED` → `DELIVERED` (only via `POST /api/v1/rider/jobs/:id/verify-otp`) | `CANCELLED` (owner only)
    - `DELIVERED` → *(terminal)*
- **Socket.IO & Notification Triggers by Status**:
  - `ASSIGNED`: emits `pickup:job_assigned` (`rider:<staffId>`, `booking:<bookingId>`); notifies rider (`IN_APP`) and client (`IN_APP` / SMS / WhatsApp).
  - `EN_ROUTE` / `OUT_FOR_DELIVERY`: emits `pickup:status_updated` (`booking:<bookingId>`, `garage:<garageId>`); notifies client ("Rider is on the way").
  - `ARRIVED`: emits `pickup:status_updated` (`booking:<bookingId>`, `garage:<garageId>`); notifies client ("Rider has arrived; share pickup/drop OTP").
  - `PICKED_UP` / `DELIVERED` (via `verify-otp`): emits `pickup:handover_verified` (`booking:<bookingId>`, `garage:<garageId>`); notifies client & garage ("Handover verified").
  - `AT_GARAGE`: emits `pickup:status_updated` (`booking:<bookingId>`, `garage:<garageId>`); notifies client ("Vehicle reached garage").
  - `CANCELLED`: emits `pickup:status_updated` (`rider:<staffId>`, `booking:<bookingId>`, `garage:<garageId>`); notifies rider & client ("Pickup/drop job cancelled").
- **Request Body**: `{ "status": "EN_ROUTE" | "ARRIVED" | "AT_GARAGE" | "OUT_FOR_DELIVERY" | "CANCELLED", "notes": "Reached gate" }`
- **Response (`200`)**: `{ "success": true, "jobId": "pj_01", "status": "EN_ROUTE", "updatedAt": "..." }`
- **Errors**: `400 VALIDATION_ERROR`, `401 UNAUTHORIZED`, `403 FORBIDDEN` (non-owner attempting `CANCELLED`), `404 NOT_FOUND`, `409 INVALID_TRANSITION`.

### `POST /api/v1/rider/jobs/:id/verify-otp` `[NEW]`
- **Role**: `STAFF` (only the assigned `STAFF` rider can verify the system-generated OTP read from the `CLIENT`)
- **Attempt Limit**: Maximum **5** failed attempts per OTP. On the 5th failed attempt, the job's OTP is **locked** (`423 LOCKED`) and the `GARAGE_OWNER` must reissue it via `POST /api/v1/garage/bookings/:id/pickup-drop/reissue-otp`.
- **Transition**: Job must be in `ARRIVED` status; succeeds only for `ARRIVED` → `PICKED_UP` (`PICKUP` job) or `ARRIVED` → `DELIVERED` (`DROP` job). Emits `pickup:handover_verified` and triggers client/garage notifications.
- **Request Body**: `{ "otp": "7419" }`
- **Response (`200`)**: `{ "success": true, "verifiedAt": "2026-12-08T04:15:00.000Z", "jobStatus": "PICKED_UP" }` *(or `"DELIVERED"` for `DROP` jobs)*
- **Errors**: `400 VALIDATION_ERROR` (incorrect or expired OTP), `401 UNAUTHORIZED`, `404 NOT_FOUND`, `409 INVALID_TRANSITION` (job not in `ARRIVED` status), `423 LOCKED` (max attempts exceeded), `429 RATE_LIMITED`.

---

## 9. Garage Operations (`/api/v1/garage/*`)

All `/api/v1/garage/*` endpoints derive `garage_id` from `req.user.garageId`.

### `GET /api/v1/garage/bookings`
- **Role**: `GARAGE_OWNER`, `STAFF`
- **Query**: `page`, `limit`, `status`, `from`, `to`, `q`
- **Response (`200`)**: `{ "data": [Booking], "meta": { ... } }`
- **Errors**: `401 UNAUTHORIZED`, `403 FORBIDDEN`.

### `POST /api/v1/garage/bookings/walk-in` `[NEW]`
- **Role**: `GARAGE_OWNER`, `STAFF` (creates a booking for walk-in clients without an app account; server computes `estimatedCostPaise` from the service catalog)
- **Headers**: `Idempotency-Key: <uuid>` (required)
- **Request Body**:
  ```json
  {
    "customerName": "Suresh Patil",
    "customerPhone": "+919811122334",
    "vehicle": { "make": "Honda", "model": "Activa 6G", "year": 2022, "regNumber": "MH-12-XY-7788" },
    "serviceId": "svc_01",
    "slotId": "slot_01",
    "date": "2026-12-08",
    "customNotes": "Front brake squeak"
  }
  ```
- **Response (`201`)**: Created walk-in `Booking` (`isWalkIn: true`, `estimatedCostPaise`, `status: "CONFIRMED"`).
- **Errors**: `400 VALIDATION_ERROR`, `401 UNAUTHORIZED`, `403 FORBIDDEN`, `404 NOT_FOUND`, `409 CONFLICT`.

### `PATCH /api/v1/garage/bookings/:id/status`
- **Role**: `GARAGE_OWNER`, `STAFF`
- **Request Body**: `{ "status": "CONFIRMED" | "IN_SERVICE" | "COMPLETED" | "DELIVERED", "assignedBayId": "bay_01" }` *(Technician assignment is handled solely via `PATCH /api/v1/garage/bookings/:id/worker`.)*
- **Response (`200`)**: Updated `Booking`.
- **Errors**: `400 VALIDATION_ERROR`, `401 UNAUTHORIZED`, `403 FORBIDDEN`, `404 NOT_FOUND`.

### `PATCH /api/v1/garage/bookings/:id/tracking`
- **Role**: `GARAGE_OWNER`, `STAFF`
- **Status Sync**: Setting `stage: "READY"` automatically transitions booking `status` to `"COMPLETED"`, and setting `INSPECTION`, `PARTS_ORDERED`, `REPAIR`, or `QC` transitions booking `status` to `"IN_SERVICE"`. `"DELIVERED"` is set via `PATCH /api/v1/garage/bookings/:id/status`.
- **Request Body**: `{ "stage": "INSPECTION" | "PARTS_ORDERED" | "REPAIR" | "QC" | "READY", "eta": "30 mins", "delayReason": null, "notes": "Oil drained" }`
- **Response (`200`)**: `{ "success": true, "tracking": { ... }, "booking": { ... } }`
- **Errors**: `400 VALIDATION_ERROR`, `401 UNAUTHORIZED`, `403 FORBIDDEN`, `404 NOT_FOUND`.

### `PATCH /api/v1/garage/bookings/:id/worker`
- **Role**: `GARAGE_OWNER`, `STAFF`
- **Request Body**: `{ "staffId": "stf_01" }`
- **Response (`200`)**: `{ "success": true, "booking": { ... } }`
- **Errors**: `400 VALIDATION_ERROR`, `401 UNAUTHORIZED`, `403 FORBIDDEN`, `404 NOT_FOUND`.

### `POST /api/v1/garage/bookings/:id/items` `[NEW]`
- **Role**: `GARAGE_OWNER`, `STAFF` *(Only `GARAGE_OWNER` may supply a custom `unitPricePaise`; `STAFF` must reference catalog/inventory items whose price is server-derived.)*
- **Headers**: `Idempotency-Key: <uuid>` (required)
- **Request Body**: `{ "name": "Motul 7100 10W-50 1.7L", "type": "parts" | "labor" | "service", "quantity": 1, "unitPricePaise": 145000 }`
- **Response (`201`)**: Created work item + updated booking `estimatedCostPaise` (`estimateApproved` reset to `false` if total increased).
- **Errors**: `400 VALIDATION_ERROR`, `401 UNAUTHORIZED`, `403 FORBIDDEN`, `404 NOT_FOUND`.

### `PATCH /api/v1/garage/bookings/:id/items/:itemId` `[NEW]`
- **Role**: `GARAGE_OWNER` (price edits on work items are `GARAGE_OWNER` only)
- **Request Body**: Partial of `{ name, type, quantity, unitPricePaise }`.
- **Response (`200`)**: `{ "item": { ... }, "estimatedCostPaise": 285000 }`
- **Errors**: `400 VALIDATION_ERROR`, `401 UNAUTHORIZED`, `403 FORBIDDEN`, `404 NOT_FOUND`.

### `DELETE /api/v1/garage/bookings/:id/items/:itemId` `[NEW]`
- **Role**: `GARAGE_OWNER`, `STAFF`
- **Response (`200`)**: `{ "success": true, "deletedItemId": "itm_01", "estimatedCostPaise": 185000 }`
- **Errors**: `401 UNAUTHORIZED`, `403 FORBIDDEN`, `404 NOT_FOUND`.

### Staff Management (`GET` existing, `POST`/`PATCH`/deactivate `[NEW]`)
*(Staff are never hard-deleted; use deactivate so historical job assignments remain intact.)*
- **`GET /api/v1/garage/staff`**: `GARAGE_OWNER`, `STAFF` — Query: `isActive`, `page`, `limit`. Lists staff with live `activeJobs` count. (`STAFF` callers receive only operational fields `id`, `name`, `specialization`, `isRider`, `activeJobs`, `isActive` without `email` or `phone`.)
- **`POST /api/v1/garage/staff`** `[NEW]`: `GARAGE_OWNER` — Body: `{ "name": "Amit K.", "email": "amit@apexmoto.in", "phone": "+9198...", "password": "...", "specialization": "Engine & Suspension", "isRider": false }`. Response (`201`): Staff profile.
- **`PATCH /api/v1/garage/staff/:id`** `[NEW]`: `GARAGE_OWNER` — Body: Partial of `{ name, phone, specialization, isRider }`. Response (`200`).
- **`PATCH /api/v1/garage/staff/:id/deactivate`** `[NEW]`: `GARAGE_OWNER` — Body: `{ "isActive": false }`. Response (`200`): `{ "id": "stf_01", "isActive": false }`.

### Bays (`GET`/`PATCH` existing, `POST`/`DELETE` `[NEW]`)
- **`GET /api/v1/garage/bays`**: `GARAGE_OWNER`, `STAFF` — Query: `status`, `page`, `limit`. Lists garage service bays.
- **`POST /api/v1/garage/bays`** `[NEW]`: `GARAGE_OWNER`, `STAFF` — Body: `{ "name": "Bay 4", "type": "EV & Diagnostics" }`. Response (`201`).
- **`PATCH /api/v1/garage/bays/:id`**: `GARAGE_OWNER`, `STAFF` — Body: Partial of `{ name, status, currentBookingId }`. Response (`200`).
- **`DELETE /api/v1/garage/bays/:id`** `[NEW]`: `GARAGE_OWNER`, `STAFF` — Response (`200`). `409 CONFLICT` if bay is currently `OCCUPIED`.

### Inventory (`GET` existing, `POST`/`PATCH`/stock adjust `[NEW]`)
- **`GET /api/v1/garage/inventory`**: `GARAGE_OWNER`, `STAFF` — Query: `q`, `lowStockOnly`, `page`, `limit`. Paginated parts & consumables list (prices in integer paise).
- **`POST /api/v1/garage/inventory`** `[NEW]`: `GARAGE_OWNER`, `STAFF` — Body: `{ "sku": "OIL-MOT-10W50", "name": "Motul 7100 10W-50", "stock": 24, "reorderLevel": 5, "unitPricePaise": 145000 }`. Response (`201`).
- **`PATCH /api/v1/garage/inventory/:id`** `[NEW]`: `GARAGE_OWNER`, `STAFF` — Body: Partial of `{ name, reorderLevel, unitPricePaise }`. Response (`200`).
- **`POST /api/v1/garage/inventory/:id/adjust`** `[NEW]`: `GARAGE_OWNER`, `STAFF` — Headers: `Idempotency-Key: <uuid>` (required). Body: `{ "delta": -2, "reason": "Used on BK-2026-1042" }`. Response (`200`): Updated stock (`409 CONFLICT` if stock would go negative).

### Customers & Analytics
- **`GET /api/v1/garage/customers`** `[NEW]`: `GARAGE_OWNER`, `STAFF` — Query: `q` (matches customer name, phone, or vehicle `regNumber`), `page`, `limit`. Response (`200`): Paginated list of linked & walk-in customers with their vehicles.
- **`GET /api/v1/garage/analytics`**: `GARAGE_OWNER` only — Query: `from`, `to`. Response (`200`): `{ "revenuePaise": 4850000, "activeRepairs": 6, "totalBays": 4, "bayUtilization": 75.0, "openComplaints": 1, "completedBookings": 38 }`.

---

## 10. Payments & Invoices (`[NEW]`)

All monetary amounts are in **integer paise**.

### `POST /api/v1/payments/razorpay/order` `[NEW]`
- **Role**: `CLIENT`
- **Headers**: `Idempotency-Key: <uuid>` (required)
- **Request Body**: `{ "bookingId": "BK-2026-1042", "purpose": "ADVANCE" | "FINAL" }`
- **Response (`201`)**:
  ```json
  {
    "paymentId": "pay_01",
    "razorpayOrderId": "order_P9xK2...",
    "amountPaise": 44000,
    "currency": "INR",
    "keyId": "rzp_test_..."
  }
  ```
- **Errors**: `400 VALIDATION_ERROR`, `401 UNAUTHORIZED`, `404 NOT_FOUND`, `409 CONFLICT` (already paid).

### `POST /api/v1/payments/razorpay/verify` `[NEW]`
- **Role**: `CLIENT`
- **Headers**: `Idempotency-Key: <uuid>` (required)
- **Request Body**: `{ "paymentId": "pay_01", "razorpayOrderId": "order_P9xK2...", "razorpayPaymentId": "pay_P9xL8...", "razorpaySignature": "hmac_sha256..." }`
- **Response (`200`)**: `{ "success": true, "paymentId": "pay_01", "status": "CAPTURED", "amountPaise": 44000 }`
- **Errors**: `400 VALIDATION_ERROR` (invalid signature), `401 UNAUTHORIZED`, `404 NOT_FOUND`.

### `POST /api/v1/payments/razorpay/webhook` `[NEW]`
- **Role**: `PUBLIC` (verified via `X-Razorpay-Signature` HMAC-SHA256 header; deduplicated by `X-Razorpay-Event-Id` / `razorpayPaymentId`)
- **Request Body**: Raw Razorpay webhook event (`payment.captured`, `payment.failed`, `refund.processed`).
- **Response (`200`)**: `{ "received": true }`
- **Errors**: `400 VALIDATION_ERROR` (invalid signature), `429 RATE_LIMITED`.

### `POST /api/v1/payments/manual` `[NEW]`
- **Role**: `GARAGE_OWNER` only (for cash/UPI collected at garage)
- **Headers**: `Idempotency-Key: <uuid>` (required)
- **Request Body**: `{ "bookingId": "BK-2026-1042", "method": "CASH" | "UPI", "purpose": "ADVANCE" | "FINAL", "amountPaise": 220000, "reference": "UPI-432198" }`
- **Response (`201`)**: `{ "paymentId": "pay_02", "status": "CAPTURED", "method": "UPI", "amountPaise": 220000, "recordedAt": "..." }`
- **Errors**: `400 VALIDATION_ERROR`, `401 UNAUTHORIZED`, `403 FORBIDDEN`, `404 NOT_FOUND`.

### `GET /api/v1/bookings/:id/payments` `[NEW]`
- **Role**: `CLIENT` (own booking), `GARAGE_OWNER`, `STAFF` (view-only payment status for caller's garage)
- **Response (`200`)**: `{ "bookingId": "BK-2026-1042", "totalPaise": 220000, "paidPaise": 44000, "balanceDuePaise": 176000, "payments": [{ "paymentId": "pay_01", "method": "RAZORPAY", "purpose": "ADVANCE", "status": "CAPTURED", "amountPaise": 44000, "createdAt": "..." }] }`
- **Errors**: `401 UNAUTHORIZED`, `404 NOT_FOUND`.

### `POST /api/v1/garage/payments/:id/refund` `[NEW]`
- **Role**: `GARAGE_OWNER` only
- **Headers**: `Idempotency-Key: <uuid>` (required)
- **Request Body**: `{ "amountPaise": 44000, "reason": "Booking cancelled" }`
- **Response (`201`)**: `{ "refundId": "rfnd_01", "paymentId": "pay_01", "amountPaise": 44000, "status": "PROCESSED" }`
- **Errors**: `400 VALIDATION_ERROR`, `401 UNAUTHORIZED`, `403 FORBIDDEN`, `404 NOT_FOUND`, `409 CONFLICT` (exceeds captured amount).

### `POST /api/v1/garage/bookings/:id/invoice/finalize` `[NEW]`
- **Role**: `GARAGE_OWNER`, `STAFF`
- **Headers**: `Idempotency-Key: <uuid>` (required)
- **Request Body**: `{ "discountPaise": 0, "notes": "Thank you for riding with Apex Speed" }`
- **Response (`200`)**: Finalized `Invoice` (`invoiceNumber`, `subtotalPaise`, `gstPaise`, `discountPaise`, `grandTotalPaise`, `finalizedAt`).
- **Errors**: `400 VALIDATION_ERROR`, `401 UNAUTHORIZED`, `403 FORBIDDEN`, `404 NOT_FOUND`, `409 CONFLICT` (already finalized).

### `GET /api/v1/bookings/:id/invoice` `[NEW]`
- **Role**: `CLIENT` (own booking), `GARAGE_OWNER`, `STAFF` (caller's garage)
- **Response (`200`)**: Structured `Invoice` JSON with line items (`unitPricePaise`, `totalPaise`), GST breakdown (`gstPaise`), and totals (`subtotalPaise`, `discountPaise`, `grandTotalPaise`).
- **Errors**: `401 UNAUTHORIZED`, `404 NOT_FOUND`.

### `GET /api/v1/bookings/:id/invoice/pdf` `[NEW]`
- **Role**: `CLIENT` (own booking), `GARAGE_OWNER`, `STAFF` (caller's garage)
- **Response (`200`)**: `Content-Type: application/pdf` binary stream (`Content-Disposition: attachment; filename="invoice-BK-2026-1042.pdf"`).
- **Errors**: `401 UNAUTHORIZED`, `404 NOT_FOUND`.

---

## 11. Feedback, Complaints & File Uploads

### `POST /api/v1/bookings/:id/feedback` `[NEW]`
- **Role**: `CLIENT` (own `DELIVERED` booking)
- **Request Body**: `{ "rating": 5, "comment": "Smooth delivery and clean work." }`
- **Response (`201`)**: `{ "id": "fb_01", "bookingId": "BK-2026-1042", "rating": 5, "comment": "...", "createdAt": "..." }`
- **Errors**: `400 VALIDATION_ERROR`, `401 UNAUTHORIZED`, `404 NOT_FOUND`, `409 CONFLICT` (already submitted or booking not `DELIVERED`).

### `GET /api/v1/garage/feedback` `[NEW]`
- **Role**: `GARAGE_OWNER`, `STAFF`
- **Query**: `rating`, `from`, `to`, `page`, `limit`
- **Response (`200`)**: `{ "averageRating": 4.8, "data": [...], "meta": { ... } }`
- **Errors**: `401 UNAUTHORIZED`, `403 FORBIDDEN`.

### `POST /api/v1/complaints` `[NEW]`
- **Role**: `CLIENT`
- **Request Body**: `{ "bookingId": "BK-2026-1042", "subject": "Brake noise persists", "description": "Still squeaking after delivery", "attachmentUrls": [] }`
- **Response (`201`)**: Created `Complaint` (`status: "OPEN"`).
- **Errors**: `400 VALIDATION_ERROR`, `401 UNAUTHORIZED`, `404 NOT_FOUND`.

### `GET /api/v1/complaints` `[NEW]`
- **Role**: `CLIENT`
- **Query**: `status`, `page`, `limit`
- **Response (`200`)**: `{ "data": [Complaint], "meta": { ... } }`
- **Errors**: `401 UNAUTHORIZED`, `403 FORBIDDEN`.

### `GET /api/v1/garage/complaints`
- **Role**: `GARAGE_OWNER`, `STAFF`
- **Query**: `status`, `page`, `limit`
- **Response (`200`)**: `{ "data": [Complaint], "meta": { ... } }`
- **Errors**: `401 UNAUTHORIZED`, `403 FORBIDDEN`.

### `PATCH /api/v1/garage/complaints/:id` `[NEW]`
- **Role**: `GARAGE_OWNER`, `STAFF`
- **Request Body**: `{ "status": "IN_REVIEW" | "RESOLVED", "resolutionNotes": "Replaced pads under warranty" }`
- **Response (`200`)**: Updated `Complaint`.
- **Errors**: `400 VALIDATION_ERROR`, `401 UNAUTHORIZED`, `403 FORBIDDEN`, `404 NOT_FOUND`.

### `POST /api/v1/complaints/:id/messages` `[NEW]`
- **Role**: `CLIENT` (own complaint), `GARAGE_OWNER`, `STAFF` (caller's garage)
- **Request Body**: `{ "message": "Can you bring the bike in tomorrow at 10 AM?", "attachmentUrls": [] }`
- **Response (`201`)**: `{ "id": "cmsg_01", "complaintId": "cmp_01", "senderId": "usr_d01", "senderRole": "GARAGE_OWNER", "message": "...", "createdAt": "..." }`
- **Errors**: `400 VALIDATION_ERROR`, `401 UNAUTHORIZED`, `404 NOT_FOUND`.

### `POST /api/v1/uploads` `[NEW]`
- **Role**: `CLIENT`, `GARAGE_OWNER`, `STAFF`
- **Request**: `multipart/form-data` with `file` and `purpose` (`"VEHICLE_ISSUE"` | `"COMPLAINT"` | `"INSPECTION"`).
- **Limits**: Max **5 MB** per file; allowed MIME types: `image/jpeg`, `image/png`, `image/webp`, `application/pdf`.
- **Response (`201`)**: `{ "url": "https://cdn.ridecare.in/uploads/...", "mimeType": "image/jpeg", "sizeBytes": 412890 }`
- **Errors**: `400 VALIDATION_ERROR` (unsupported type or file > 5 MB), `401 UNAUTHORIZED`.

---

## 12. Notifications

### `GET /api/v1/notifications`
- **Role**: `CLIENT`, `GARAGE_OWNER`, `STAFF`, `PLATFORM_ADMIN`
- **Query**: `unreadOnly=true`, `page`, `limit`
- **Response (`200`)**: `{ "data": [Notification], "meta": { ... } }`
- **Errors**: `401 UNAUTHORIZED`.

### `PATCH /api/v1/notifications/:id/read`
- **Role**: `CLIENT`, `GARAGE_OWNER`, `STAFF`, `PLATFORM_ADMIN`
- **Response (`200`)**: `{ "success": true, "notification": { "id": "ntf_01", "read": true } }`
- **Errors**: `401 UNAUTHORIZED`, `404 NOT_FOUND`.

### `PATCH /api/v1/notifications/read-all`
- **Role**: `CLIENT`, `GARAGE_OWNER`, `STAFF`, `PLATFORM_ADMIN`
- **Response (`200`)**: `{ "success": true, "count": 5 }`
- **Errors**: `401 UNAUTHORIZED`.

### `GET /api/v1/notifications/preferences`
- **Role**: `CLIENT`, `GARAGE_OWNER`, `STAFF`
- **Response (`200`)**: `{ "inApp": true, "email": true, "sms": false, "whatsapp": true }`
- **Errors**: `401 UNAUTHORIZED`.

### `PATCH /api/v1/notifications/preferences`
- **Role**: `CLIENT`, `GARAGE_OWNER`, `STAFF`
- **Request Body**: Partial of `{ inApp, email, sms, whatsapp }`.
- **Response (`200`)**: `{ "success": true, "preferences": { ... } }`
- **Errors**: `400 VALIDATION_ERROR`, `401 UNAUTHORIZED`.

---

## 13. Platform Admin (`/api/v1/admin/*`) `[NEW]`

### `GET /api/v1/admin/garages` `[NEW]`
- **Role**: `PLATFORM_ADMIN`
- **Query**: `status` (`PENDING` | `ACTIVE` | `REJECTED` | `SUSPENDED`), `q`, `page`, `limit`
- **Response (`200`)**: `{ "data": [GarageSummary], "meta": { ... } }`
- **Errors**: `401 UNAUTHORIZED`, `403 FORBIDDEN`.

### `PATCH /api/v1/admin/garages/:id/approve` `[NEW]`
- **Role**: `PLATFORM_ADMIN`
- **Response (`200`)**: `{ "id": "gar_01", "status": "ACTIVE", "approvedAt": "..." }`
- **Errors**: `401 UNAUTHORIZED`, `403 FORBIDDEN`, `404 NOT_FOUND`, `409 CONFLICT`.

### `PATCH /api/v1/admin/garages/:id/reject` `[NEW]`
- **Role**: `PLATFORM_ADMIN`
- **Request Body**: `{ "reason": "Invalid GSTIN / missing address" }`
- **Response (`200`)**: `{ "id": "gar_01", "status": "REJECTED", "rejectedAt": "..." }`
- **Errors**: `400 VALIDATION_ERROR`, `401 UNAUTHORIZED`, `403 FORBIDDEN`, `404 NOT_FOUND`.

### `PATCH /api/v1/admin/garages/:id/suspend` `[NEW]`
- **Role**: `PLATFORM_ADMIN`
- **Request Body**: `{ "reason": "Repeated policy violations" }`
- **Response (`200`)**: `{ "id": "gar_01", "status": "SUSPENDED", "suspendedAt": "..." }`
- **Errors**: `400 VALIDATION_ERROR`, `401 UNAUTHORIZED`, `403 FORBIDDEN`, `404 NOT_FOUND`.

### `PATCH /api/v1/admin/garages/:id/reactivate` `[NEW]`
- **Role**: `PLATFORM_ADMIN`
- **Response (`200`)**: `{ "id": "gar_01", "status": "ACTIVE", "reactivatedAt": "..." }`
- **Errors**: `401 UNAUTHORIZED`, `403 FORBIDDEN`, `404 NOT_FOUND`, `409 CONFLICT`.

### `GET /api/v1/admin/stats` `[NEW]`
- **Role**: `PLATFORM_ADMIN`
- **Response (`200`)**: `{ "totalGarages": 48, "pendingGarages": 3, "activeGarages": 42, "suspendedGarages": 3, "totalBookings": 1240, "gmvPaise": 284500000 }`
- **Errors**: `401 UNAUTHORIZED`, `403 FORBIDDEN`.

---

## 14. Realtime Events (Socket.IO)

Clients authenticate on the Socket.IO handshake using `auth: { token: "<accessToken>" }`. The server joins sockets into rooms based on verified role & ownership:
- `garage:<garageId>` — joined by `GARAGE_OWNER` and `STAFF` of that garage.
- `booking:<bookingId>` — joined by the booking's `CLIENT` and the garage's `GARAGE_OWNER` / `STAFF`.
- `user:<userId>` — joined by the authenticated user.
- `rider:<staffId>` — joined by `STAFF` riders.
- `admin:platform` — joined by `PLATFORM_ADMIN`.

*(Note: `pickupOtp` is never included in any realtime event payload.)*

| Event Name | Target Room(s) | Payload Summary |
| --- | --- | --- |
| `booking:created` | `garage:<garageId>` | `{ bookingId, status, date, slotTime, isWalkIn }` |
| `booking:status_updated` | `booking:<bookingId>`, `garage:<garageId>` | `{ bookingId, status, updatedAt }` |
| `booking:tracking_updated` | `booking:<bookingId>`, `garage:<garageId>` | `{ bookingId, stage, eta, delayReason, updatedAt }` |
| `booking:worker_assigned` | `booking:<bookingId>`, `garage:<garageId>` | `{ bookingId, staffId, staffName }` |
| `booking:estimate_updated` | `booking:<bookingId>` | `{ bookingId, estimatedCostPaise, estimateApproved }` |
| `pickup:job_assigned` | `rider:<staffId>`, `booking:<bookingId>` | `{ jobId, bookingId, type, riderName }` |
| `pickup:status_updated` | `booking:<bookingId>`, `garage:<garageId>`, `rider:<staffId>` (on `CANCELLED`) | `{ jobId, bookingId, type, status, updatedAt }` |
| `pickup:handover_verified` | `booking:<bookingId>`, `garage:<garageId>` | `{ jobId, bookingId, type, status, verifiedAt }` |
| `payment:captured` | `booking:<bookingId>`, `garage:<garageId>` | `{ paymentId, bookingId, amountPaise, method, purpose }` |
| `complaint:updated` | `user:<clientId>`, `garage:<garageId>` | `{ complaintId, status, updatedAt }` |
| `notification:new` | `user:<userId>` | `{ id, title, message, type, createdAt }` |
| `garage:onboard_submitted` | `admin:platform` | `{ garageId, name, slug, city }` |

---

## 15. Open Questions

1. **Payment Settlement Model**: Should Razorpay payments settle into a **single RideCare platform account** (with periodic manual/automated payouts to garages) or use **Razorpay Route (per-garage linked accounts)** for instant split settlements?
2. **WhatsApp Opt-In & Consent Storage**: When sending WhatsApp updates (booking confirmation, pickup OTP, invoice), how should explicit opt-in consent be captured and audited (timestamp, channel, IP/source in `user_notification_consents`) to comply with Meta/TRAI rules, and should walk-in customers receive an SMS/WhatsApp opt-in prompt?
3. **Multi-Garage Client Vehicle Sharing**: If a `CLIENT` joins two garages, should both garages see the vehicle's service history from other garages, or only services performed at their own `garage_id`? (Current contract scopes `GET /vehicles/:id/history` for garage staff to `req.user.garageId` only.)
