# Dermalyze Server — Design Spec

## Context

Dermalyze is a "Personal Beauty & Skincare Advisor" that demystifies cosmetic product ingredient labels. Users scan or input product ingredients and receive a plain-language, traffic-light-coded analysis: what each ingredient does, whether it's safe, why it might be harmful, and what to use instead.

The server is a REST API consumed by a Kotlin Multiplatform (Compose Multiplatform) mobile app (iOS/Android).

Architecture mirrors the Sheba project: Express 5 + TypeScript + Prisma + PostgreSQL with a modular Service-Repository pattern.

---

## Tech Stack

| Component | Choice |
|-----------|--------|
| Runtime | Node.js + TypeScript (ES2020, strict) |
| Framework | Express 5 |
| Database | PostgreSQL + Prisma ORM |
| Auth | JWT (Bearer token + httpOnly cookie), bcrypt, Google/Apple social login |
| Validation | Zod |
| AI Analysis | Claude API (`@anthropic-ai/sdk`) |
| OCR | Google Cloud Vision (`@google-cloud/vision`) |
| Email | AWS SES |
| Security | Helmet, CORS, rate limiting |
| Image Upload | Multer (memory storage) |
| Payments | RevenueCat webhooks |
| i18n | Server-side: Claude generates localized responses + static system message translations |
| Languages | English, Spanish, Russian |

---

## Database Models

### Enums

- **Role**: `USER`, `ADMIN`
- **RatingLevel**: `BENEFICIAL`, `GOOD`, `NEUTRAL`, `CAUTION`, `HARMFUL`, `DANGEROUS`
- **ScanMethod**: `OCR`, `MANUAL`, `SEARCH`
- **SubscriptionPlan**: `FREE`, `PREMIUM`
- **SubscriptionStatus**: `ACTIVE`, `EXPIRED`, `CANCELLED`
- **SkinType**: `OILY`, `DRY`, `COMBINATION`, `SENSITIVE`, `NORMAL`

### Models

**User**
- id, email (unique), name, hashPassword (nullable for social login), role, skinType, allergies (string[]), languagePreference, isActive, isEmailVerified, createdAt, updatedAt
- Relations: scans, subscription, otpCodes

**OtpCode**
- id, userId (FK), code, token (unique), type (VERIFY_EMAIL | RESET_PASSWORD), expiresAt, used, createdAt

**Product**
- id, name, brand, barcode (unique, nullable), category, imageUrl, isVerified, createdAt, updatedAt
- Relations: ingredients (via ProductIngredient), scans

**Ingredient**
- id, name (unique), ratingLevel, descriptionEn, descriptionEs, descriptionRu, concerns (string[]), category, isAiGenerated, createdAt, updatedAt
- Relations: products (via ProductIngredient), alternatives

**ProductIngredient**
- id, productId (FK), ingredientId (FK), orderIndex
- Unique: [productId, ingredientId]

**Scan**
- id, userId (FK, nullable for anonymous), productId (FK, nullable), method, rawInput (original text/image URL), deviceFingerprint (for anonymous limits), createdAt
- Relations: user, product, results

**ScanResult**
- id, scanId (FK), ingredientId (FK, nullable), ingredientName, ratingLevel, description, concerns, createdAt
- Relations: scan, ingredient

**AlternativeProduct**
- id, ingredientId (FK), productId (FK), reason, isAiGenerated, createdAt
- Relations: ingredient, product

**Subscription**
- id, userId (FK, unique), plan, status, revenuecatId, currentPeriodStart, currentPeriodEnd, createdAt, updatedAt
- Relations: user

**UsageLimit**
- id, userId (FK, nullable), deviceFingerprint (nullable), scanCount, periodStart, periodEnd, createdAt, updatedAt

**AuditLog**
- id, userId (FK), action, entityType, entityId, details (JSON), createdAt

---

## Module Structure

```
server/
├── src/
│   ├── index.ts                          # Express app entry point
│   ├── lib/
│   │   └── prisma.ts                     # Prisma client singleton
│   ├── modules/
│   │   ├── auth/
│   │   │   ├── auth.routes.ts
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.service.ts
│   │   │   ├── auth.repository.ts
│   │   │   └── auth.schema.ts
│   │   ├── user/
│   │   │   ├── user.routes.ts
│   │   │   ├── user.controller.ts
│   │   │   ├── user.service.ts
│   │   │   ├── user.repository.ts
│   │   │   └── user.schema.ts
│   │   ├── scan/
│   │   │   ├── scan.routes.ts
│   │   │   ├── scan.controller.ts
│   │   │   ├── scan.service.ts
│   │   │   ├── scan.repository.ts
│   │   │   └── scan.schema.ts
│   │   ├── product/
│   │   │   ├── product.routes.ts
│   │   │   ├── product.controller.ts
│   │   │   ├── product.service.ts
│   │   │   ├── product.repository.ts
│   │   │   └── product.schema.ts
│   │   ├── ingredient/
│   │   │   ├── ingredient.routes.ts
│   │   │   ├── ingredient.controller.ts
│   │   │   ├── ingredient.service.ts
│   │   │   ├── ingredient.repository.ts
│   │   │   └── ingredient.schema.ts
│   │   ├── analysis/
│   │   │   ├── analysis.service.ts        # Orchestrates DB lookup + AI fallback
│   │   │   └── analysis.types.ts
│   │   ├── recommendation/
│   │   │   ├── recommendation.routes.ts
│   │   │   ├── recommendation.controller.ts
│   │   │   ├── recommendation.service.ts
│   │   │   ├── recommendation.repository.ts
│   │   │   └── recommendation.schema.ts
│   │   ├── subscription/
│   │   │   ├── subscription.routes.ts
│   │   │   ├── subscription.controller.ts
│   │   │   ├── subscription.service.ts
│   │   │   ├── subscription.repository.ts
│   │   │   └── subscription.schema.ts
│   │   └── admin/
│   │       ├── admin.routes.ts
│   │       ├── admin.controller.ts
│   │       ├── admin.service.ts
│   │       ├── admin.repository.ts
│   │       └── admin.schema.ts
│   └── shared/
│       ├── middlewares/
│       │   ├── authenticate.ts            # JWT from cookie OR Bearer header
│       │   ├── authorize.ts               # Role-based access
│       │   ├── validateRequest.ts         # Zod schema validation
│       │   ├── rateLimiter.ts             # Scan limit enforcement
│       │   └── errorHandler.ts            # Global error handler
│       ├── errors/
│       │   ├── AppError.ts
│       │   └── AnalysisError.ts           # AI/OCR failure errors
│       ├── services/
│       │   ├── claude.ts                  # Claude API client
│       │   ├── googleVision.ts            # Google Cloud Vision OCR
│       │   └── email.ts                   # AWS SES email service
│       └── utils/
│           ├── cookie.ts
│           └── i18n.ts                    # Response language helpers
├── prisma/
│   ├── schema.prisma
│   ├── seed.ts
│   └── migrations/
├── .env.example
├── tsconfig.json
├── nodemon.json
├── package.json
└── README.md
```

---

## API Endpoints

### Auth `/api/auth`
- `POST /register` — email + password signup
- `POST /login` — email + password → JWT
- `POST /social` — Google/Apple token → verify → JWT
- `POST /forgot-password` — send OTP
- `POST /reset-password` — OTP + new password
- `POST /verify-email` — verify email OTP
- `GET /me` — current user
- `POST /logout` — clear token

### User `/api/users`
- `PATCH /profile` — update name, skin type, allergies, language
- `GET /scan-history` — paginated scan history
- `DELETE /scan-history/:id` — delete scan record

### Scan `/api/scans`
- `POST /ocr` — upload image → OCR → analyze
- `POST /manual` — paste text → analyze
- `GET /:id` — full scan result with per-ingredient breakdown
- `GET /:id/summary` — lightweight traffic light summary

### Product `/api/products`
- `GET /search` — search by name, brand, barcode
- `GET /:id` — product detail with ingredients
- `GET /:id/analysis` — full analysis for known product
- `POST /` — admin: add product
- `PATCH /:id` — admin: update product
- `DELETE /:id` — admin: delete product

### Ingredient `/api/ingredients`
- `GET /search` — search by name
- `GET /:id` — detail with rating, description, alternatives
- `POST /` — admin: add ingredient
- `PATCH /:id` — admin: update ingredient
- `DELETE /:id` — admin: delete ingredient

### Recommendation `/api/recommendations`
- `GET /for-scan/:scanId` — alternatives for harmful ingredients in a scan
- `GET /for-ingredient/:ingredientId` — alternatives for a specific ingredient

### Subscription `/api/subscriptions`
- `GET /status` — current plan, remaining scans
- `POST /webhook` — RevenueCat webhook (signature verified, no auth)

### Admin `/api/admin`
- `GET /users` — list users
- `PATCH /users/:id` — update user role/status
- `GET /stats` — platform statistics

### Health
- `GET /api/health` — server status

---

## Core Flows

### Scan & Analysis
1. Request hits `rateLimiter` → checks usage (anonymous: 3 total, free: 10/month, premium: unlimited)
2. **OCR path**: image → Multer → Google Vision → extract text → parse ingredients
3. **Manual path**: parse ingredient text directly
4. **Search path**: lookup product in DB → get ingredient list
5. For each ingredient:
   - Lookup in local ingredient DB
   - If found → use stored rating + description
   - If NOT found → Claude API analyzes → save result to DB for future lookups
6. Build scan result: per-ingredient breakdown, overall score, traffic light counts
7. Localize response to user's language preference
8. Save to scan history (if authenticated)

### Authentication
- Email signup: register → send verification OTP → verify → JWT
- Email login: credentials → JWT (Bearer token for mobile, cookie for web)
- Social login: provider token → verify with Google/Apple → find or create user → JWT
- Password reset: email → OTP → verify + new password

### Subscription Enforcement
- `rateLimiter` middleware on scan endpoints
- Anonymous: device fingerprint → 3 scans total
- Free user: monthly scan count → 10/month
- Premium: unlimited
- RevenueCat webhook → update subscription status in DB

### Recommendation
1. Scan completes with CAUTION/HARMFUL/DANGEROUS ingredients
2. Query AlternativeProduct DB for curated replacements
3. If gaps → Claude API generates suggestions
4. Return combined list, curated first

---

## Error Handling

- **AppError** — base class with statusCode + isOperational
- **AnalysisError** — extends AppError for AI/OCR failures (503 Service Unavailable)
- Global `errorHandler` catches all, returns structured JSON
- AI failures gracefully degrade: return partial results with "analysis unavailable" for failed ingredients

---

## Usage Limits

| Tier | Scans | Features |
|------|-------|----------|
| Anonymous | 3 total | Scan only, no history, no recommendations |
| Free (registered) | 10/month | Scan history, basic recommendations |
| Premium | Unlimited | Full history, personalized recommendations, priority analysis |

---

## Environment Variables

```
DATABASE_URL=postgresql://...
PORT=3001
JWT_SECRET=...
CLIENT_URL=http://localhost:5173

# Claude API
ANTHROPIC_API_KEY=...

# Google Cloud Vision
GOOGLE_APPLICATION_CREDENTIALS=path/to/service-account.json

# AWS SES
AWS_SES_ACCESS_KEY_ID=...
AWS_SES_SECRET_ACCESS_KEY=...
AWS_SES_REGION=...
SMTP_FROM=noreply@dermalyze.com

# RevenueCat
REVENUECAT_WEBHOOK_SECRET=...

# Social Auth
GOOGLE_CLIENT_ID=...
APPLE_CLIENT_ID=...
APPLE_TEAM_ID=...
APPLE_KEY_ID=...
```
