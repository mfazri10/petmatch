# 🐾 PetMatch — Analisis Lengkap Hackathon

> Platform adopsi hewan peliharaan berbasis AI matching, menghubungkan shelter dengan calon adopter berdasarkan gaya hidup dan preferensi.

**Track:** 1 — Monetizable B2C  
**Industri:** Lifestyle / Pet Care / Social Impact  
**Tagline:** *"Find your perfect companion, not just a pet."*

---

## 1. Problem Statement

- **3.1 juta** hewan masuk shelter setiap tahun di AS saja (ASPCA)
- Banyak adopsi gagal karena mismatch antara gaya hidup owner dan kebutuhan hewan
- Proses adopsi masih manual — datang ke shelter, pilih asal, tanpa screening yang baik
- Shelter kesulitan mempromosikan hewan yang "sulit diadopsi" (tua, berkebutuhan khusus)
- Tidak ada platform mainstream yang menggabungkan **matching algorithm + adopsi + komunitas**

## 2. Solution

PetMatch adalah platform web yang:
1. **Quiz-based matching** — user mengisi kuis gaya hidup (ruang rumah, waktu luang, pengalaman, dll)
2. **AI matching engine** — menghitung kompatibilitas user dengan hewan di database shelter
3. **Virtual meet** — video call dengan shelter untuk bertemu hewan secara virtual
4. **Adoption tracker** — tracking proses dari apply → approve → post-adopsi
5. **Community** — forum & stories dari adopter lain

## 3. Tech Architecture

```
┌─────────────────────────────────────────────────┐
│                   FRONTEND                       │
│           Next.js 14 (App Router)                │
│              Deployed on Vercel                   │
├─────────────────────────────────────────────────┤
│                                                  │
│  ┌──────────┐  ┌──────────┐  ┌──────────────┐   │
│  │  Quiz    │  │  Search  │  │   Dashboard  │   │
│  │  Engine  │  │  & Match │  │   (User +    │   │
│  │          │  │          │  │   Shelter)   │   │
│  └────┬─────┘  └────┬─────┘  └──────┬───────┘   │
│       │              │               │            │
├───────┴──────────────┴───────────────┴────────────┤
│                   API LAYER                       │
│           Next.js API Routes / tRPC               │
├──────────────────────────────────────────────────┤
│                                                  │
│  ┌─────────────────────────────────────────────┐ │
│  │         Aurora PostgreSQL (AWS)              │ │
│  │                                              │ │
│  │  • users          • pets                     │ │
│  │  • shelters       • adoption_applications    │ │
│  │  • quiz_responses • matching_scores          │ │
│  │  • messages       • reviews                  │ │
│  │  • communities    • pet_medical_records      │ │
│  └─────────────────────────────────────────────┘ │
│                                                  │
│  ┌──────────────┐  ┌──────────────────────────┐  │
│  │  S3 (Images) │  │  Vercel Blob (uploads)   │  │
│  └──────────────┘  └──────────────────────────┘  │
│                                                  │
│  ┌──────────────┐  ┌──────────────────────────┐  │
│  │  OpenAI API  │  │  Stripe (payments)       │  │
│  │  (matching)  │  │                          │  │
│  └──────────────┘  └──────────────────────────┘  │
└──────────────────────────────────────────────────┘
```

## 4. Database Schema (Aurora PostgreSQL)

```sql
-- Users (adopter & shelter admin)
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'adopter', -- adopter | shelter_admin | admin
    avatar_url TEXT,
    location_city VARCHAR(100),
    location_state VARCHAR(50),
    lifestyle_data JSONB, -- quiz results stored here
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Shelters
CREATE TABLE shelters (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    address TEXT,
    city VARCHAR(100),
    state VARCHAR(50),
    phone VARCHAR(20),
    email VARCHAR(255),
    logo_url TEXT,
    verified BOOLEAN DEFAULT FALSE,
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Pets
CREATE TABLE pets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    shelter_id UUID REFERENCES shelters(id),
    name VARCHAR(100) NOT NULL,
    species VARCHAR(50) NOT NULL, -- dog, cat, rabbit, bird, etc
    breed VARCHAR(100),
    age_months INT,
    gender VARCHAR(10),
    size VARCHAR(20), -- small, medium, large, xlarge
    weight_kg DECIMAL(5, 2),
    color VARCHAR(100),
    description TEXT,
    personality_tags TEXT[], -- {friendly, playful, calm, energetic, ...}
    good_with TEXT[], -- {kids, dogs, cats, apartment, ...}
    medical_notes TEXT,
    is_vaccinated BOOLEAN DEFAULT FALSE,
    is_neutered BOOLEAN DEFAULT FALSE,
    special_needs BOOLEAN DEFAULT FALSE,
    status VARCHAR(20) DEFAULT 'available', -- available, pending, adopted
    photos TEXT[], -- array of URLs
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Quiz Responses
CREATE TABLE quiz_responses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    answers JSONB NOT NULL, -- full quiz answers
    lifestyle_profile JSONB, -- computed profile: {activity_level, space, experience, ...}
    completed_at TIMESTAMPTZ DEFAULT NOW()
);

-- Matching Scores
CREATE TABLE matching_scores (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    pet_id UUID REFERENCES pets(id),
    score DECIMAL(5, 4) NOT NULL, -- 0.0000 to 1.0000
    reasons JSONB, -- {match_reasons: [...], concerns: [...]}
    computed_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, pet_id)
);

-- Adoption Applications
CREATE TABLE adoption_applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    pet_id UUID REFERENCES pets(id),
    shelter_id UUID REFERENCES shelters(id),
    status VARCHAR(20) DEFAULT 'pending', -- pending, reviewing, approved, rejected, completed
    message TEXT,
    reviewed_by UUID REFERENCES users(id),
    reviewed_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Messages (shelter <-> adopter)
CREATE TABLE messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    application_id UUID REFERENCES adoption_applications(id),
    sender_id UUID REFERENCES users(id),
    content TEXT NOT NULL,
    read_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Reviews & Stories
CREATE TABLE adoption_stories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    pet_id UUID REFERENCES pets(id),
    title VARCHAR(255),
    content TEXT,
    photos TEXT[],
    likes_count INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
```

## 5. Key Features Breakdown

### 🧠 AI Matching Algorithm
```
Input: User quiz answers + Pet profile
Process:
  1. Extract lifestyle_vector dari quiz (activity_level, space, time, experience, budget)
  2. Extract pet_vector dari pet data (energy_level, size, needs, temperament)
  3. Cosine similarity + weighted scoring
  4. Generate reasons: "Cocok karena Anda aktif dan memiliki halaman"
  5. Generate concerns: "Perlu perhatian: butuh grooming rutin"
Output: Score 0-100 + explanation
```

### 📋 Quiz Flow
1. **Tipe hewan** → Dog / Cat / Any / Other
2. **Ruang** → Apartment kecil / Apartment besar / Rumah dengan halaman
3. **Gaya hidup** → Sangat aktif / Aktif / Santai / Homebody
4. **Pengalaman** → Pertama kali / Pernah punya / Expert
5. **Waktu** → Banyak di rumah / Sibuk tapi bisa / Sering traveling
6. **Anggaran** → Low / Medium / High / No limit
7. **Preferensi** → Anak-anak / Hewan lain / Kebutuhan khusus OK

### 🏠 Shelter Dashboard
- Upload & manage hewan (CRUD + photos)
- Review aplikasi adopsi
- Chat dengan calon adopter
- Analytics: views, applications, conversion rate

### 👤 Adopter Dashboard
- Quiz & rekomendasi personal
- Simpan favorit
- Track aplikasi
- Cerita adopsi & komunitas

## 6. User Flow

```
[Homepage] → [Take Quiz] → [View Matches] → [Pet Detail]
     ↓                                        ↓
[Browse All] ←─────────────────── [Save to Favorites]
                                           ↓
                                    [Apply to Adopt]
                                           ↓
                                    [Chat with Shelter]
                                           ↓
                                    [Application Approved]
                                           ↓
                                    [Post-Adoption Story]
```

## 7. Monetization Strategy

| Revenue Stream | Model | Est. Revenue |
|---|---|---|
| **Shelter Listing** | Freemium: free basic, $29/mo premium | $29 × shelters |
| **Featured Pets** | $5/pet/day untuk boost visibility | Variable |
| **Pet Insurance Referral** | Affiliate commission $15-50/referral | $15-50 × referral |
| **Pet Supply Store** | Affiliate links ke Chewy, Petco, dll | 5-10% commission |
| **Sponsored Content** | Brand partnership (food, toys) | $500-2000/campaign |
| **Premium Adopter** | $4.99/mo: priority matching, advanced filters | $4.99 × users |

**Year 1 Target:** $50K-100K ARR (1000 shelters × $29/mo premium)

## 8. Competitive Analysis — Deep Dive

### 8.1 Petfinder (petfinder.com)

**Overview:** Platform adopsi hewan terbesar di AS, dimiliki oleh Mars Petcare. Database 250,000+ hewan dari 11,000+ shelter & rescue.

**Strengths:**
- Database terbesar — hampir semua shelter di AS terdaftar
- Search filters lengkap (species, breed, age, size, gender, location)
- Partnership dengan Shelter API (RescueGroups.org) untuk auto-sync data
- Educational content kuat (pet care guides, training tips)
- Brand recognition tinggi — "go-to" platform untuk adopsi

**Weaknesses:**
- ❌ **No AI matching** — hanya filter manual, tidak ada personalisasi berdasarkan gaya hidup
- ❌ **Outdated UI/UX** — desain kuno, tidak mobile-first
- ❌ **No adoption tracking** — user apply, lalu "black box" sampai shelter merespons
- ❌ **No community features** — tidak ada stories, forum, atau social elements
- ❌ **Slow response** — shelter manage sendiri, sering lambat merespons
- ❌ **Stale listings** — banyak hewan yang sudah diadopsi masih terdaftar

**User Complaints (dari review analysis):**
- "Applied for 5 pets, never heard back from any shelter"
- "Listings are outdated, pets already adopted"
- "No way to track my application status"
- "UI feels like it's from 2005"

**Revenue Model:** Shelter listing fees (premium placements), advertising, affiliate partnerships.

---

### 8.2 Adopt-a-Pet (adoptapet.com)

**Overview:** Nonprofit pet adoption platform terbesar #2 di AS. 15,000+ shelter partner. Mirip Petfinder tapi nonprofit.

**Strengths:**
- Nonprofit — user trust lebih tinggi
- Rehoming feature — owner bisa list pet sendiri untuk diadopsi ulang
- Search filters solid (breed, age, size, location)
- Educational content & adoption tips
- Verified shelter partnerships

**Weaknesses:**
- ❌ **No AI matching** — search-only, tidak ada rekomendasi personal
- ❌ **Outdated listings** — masalah sama dengan Petfinder
- ❌ **Slow shelter response** — user sering tidak dapat balasan
- ❌ **Limited mobile experience** — app kurang smooth
- ❌ **Inconsistent policies** — setiap shelter punya aturan berbeda-beda
- ❌ **No virtual meet** — harus datang langsung ke shelter

**User Complaints (dari Trustpilot & review analysis):**
- "Fell in love with a dog online, went to adopt, already gone"
- "No response from shelter after 2 weeks"
- "Each rescue has completely different requirements"
- "Mobile app is clunky"

**Revenue Model:** Nonprofit — donations, shelter listing fees, affiliate partnerships.

---

### 8.3 BarkBuddy

**Overview:** "Tinder for dogs" — mobile-first app oleh BarkBox. Swipe-based UI untuk adopsi anjing.

**Strengths:**
- **Innovative UX** — swipe-based (familiar untuk Gen Y/Z)
- 2,500+ shelter network
- Location-based discovery
- Fun, engaging, gamified experience
- Strong brand (BarkBox backing)

**Weaknesses:**
- ❌ **Dogs only** — tidak support kucing atau hewan lain
- ❌ **Shallow matching** — swipe based on looks, bukan compatibility
- ❌ **No adoption workflow** — hanya discovery, tidak ada end-to-end process
- ❌ **Limited features** — no chat, no tracking, no community
- ❌ **iOS only** — tidak ada Android atau web
- ❌ **Discontinued** — app sudah tidak aktif dikembangkan

**What We Can Learn:**
- Swipe/gamified UX sangat engaging untuk discovery
- Location-based browsing = higher conversion
- Visual-first approach cocok untuk pet adoption

**Revenue Model:** Freemium (BarkBox ecosystem integration).

---

### 8.4 Shelterluv / RescueGroups.org

**Overview:** B2B shelter management software, bukan consumer-facing.

**Strengths:**
- Comprehensive shelter management (intake, medical, adoption, fosters)
- API untuk integrasi dengan Petfinder/Adopt-a-Pet
- Real-time inventory management

**Weaknesses:**
- ❌ **B2B only** — tidak ada consumer discovery
- ❌ **Complex** — overkill untuk shelter kecil
- ❌ **No AI** — data management, bukan matching

**What We Can Learn:**
- Shelter management workflow yang baik = higher adoption rates
- Real-time status sync critical (23% higher adoption completion — Shelter Animals Count 2023)

---

### 8.5 Competitive Summary Matrix

| Feature | Petfinder | Adopt-a-Pet | BarkBuddy | Shelterluv | **PetMatch** |
|---|---|---|---|---|---|
| AI Matching | ❌ | ❌ | ❌ (visual only) | ❌ | ✅ |
| Lifestyle Quiz | ❌ | ❌ | ❌ | ❌ | ✅ |
| Virtual Meet | ❌ | ❌ | ❌ | ❌ | ✅ |
| Adoption Tracking | ❌ | ❌ | ❌ | ✅ (B2B) | ✅ |
| Community/Stories | ❌ | ❌ | ❌ | ❌ | ✅ |
| Mobile-first | ❌ | ❌ | ✅ | ❌ | ✅ |
| Multi-species | ✅ | ✅ | ❌ (dogs only) | ✅ | ✅ |
| Real-time Status | ❌ | ❌ | ❌ | ✅ | ✅ |
| Shelter Dashboard | ✅ | ✅ | ❌ | ✅ | ✅ |
| Modern UI/UX | ❌ | ❌ | ✅ | ❌ | ✅ |

**Key Insight:** Tidak ada satu platform pun yang menggabungkan **AI matching + adoption lifecycle + community + modern UX**. Ini adalah gap pasar yang PetMatch isi.

### 8.6 Lessons Learned dari Kompetitor

1. **Dari Petfinder:** Database besar penting, tapi tanpa personalisasi = overwhelming. → PetMatch: AI matching menyaring noise.
2. **Dari Adopt-a-Pet:** Trust matters (nonprofit model). → PetMatch: verified shelters + transparency.
3. **Dari BarkBuddy:** Gamified UX = engagement. → PetMatch: quiz-based matching yang fun.
4. **Dari Shelterluv:** Real-time status critical. → PetMatch: live adoption tracking.
5. **Dari semua:** Outdated listings & slow response = #1 complaint. → PetMatch: real-time sync + automated notifications.

## 9. MVP Scope (Hackathon)

### Must Have (P0)
- [ ] Landing page dengan hero + CTA
- [ ] Quiz flow (7 pertanyaan)
- [ ] Pet listing & search (filter by species, size, location)
- [ ] Pet detail page dengan photos
- [ ] AI matching score & explanation
- [ ] Adoption application flow
- [ ] Shelter admin dashboard (add/manage pets)
- [ ] AWS Aurora PostgreSQL connection proof

### Nice to Have (P1)
- [ ] User authentication (NextAuth.js)
- [ ] Chat messaging
- [ ] Adoption stories/community
- [ ] Favorites/bookmarks
- [ ] Email notifications

### Future (P2)
- [ ] Virtual meet integration (video call)
- [ ] Pet insurance referral
- [ ] Mobile app (React Native)
- [ ] Push notifications

## 10. Development Timeline (4 weeks)

| Week | Tasks |
|---|---|
| **Week 1** | Setup: Next.js + Vercel + Aurora PostgreSQL. Schema design. Seed data (10-20 sample pets). Landing page. Quiz flow UI. |
| **Week 2** | Core: Pet listing + search + filters. Pet detail page. AI matching algorithm. Matching results UI. |
| **Week 3** | Features: Shelter dashboard. Adoption application flow. Auth (NextAuth). Basic chat. |
| **Week 4** | Polish: Responsive design. Performance optimization. Demo video recording. Submission prep. |

## 11. Submission Checklist

- [ ] Working app deployed on Vercel
- [ ] Aurora PostgreSQL connected (screenshot of AWS Console)
- [ ] 3-min demo video
- [ ] Text description (500+ words)
- [ ] Architecture diagram
- [ ] GitHub repo (clean code + README)
- [ ] Blog post on dev.to / Medium (bonus)

## 13. Recommended Tech Stack — Detail

### 13.1 Frontend

| Layer | Technology | Alasan |
|---|---|---|
| **Framework** | Next.js 14 (App Router) | SSR/SSG untuk SEO (pet listing perlu di-index Google), Server Components untuk performa, Vercel-native |
| **Styling** | Tailwind CSS + shadcn/ui | Rapid development, consistent design system, accessible components |
| **State** | Zustand + React Query | Zustand untuk client state (quiz progress, favorites), React Query untuk server state (pets, applications) |
| **Forms** | React Hook Form + Zod | Type-safe validation, performant form handling untuk quiz & application forms |
| **Animation** | Framer Motion | Smooth transitions untuk quiz flow, card animations, page transitions |
| **Icons** | Lucide React | Consistent icon set, tree-shakeable |

### 13.2 Backend & API

| Layer | Technology | Alasan |
|---|---|---|
| **API** | Next.js Server Actions + API Routes | Colocated dengan frontend, type-safe, no separate backend needed |
| **ORM** | Prisma | Type-safe queries, auto-generated types, migration management, Aurora PostgreSQL support |
| **Auth** | NextAuth.js (Auth.js v5) | OAuth (Google, GitHub) + email/password, session management, Vercel-optimized |
| **Validation** | Zod | Shared schemas antara frontend & backend, runtime validation |
| **File Upload** | Vercel Blob | Integrated dengan Vercel, simple API, auto CDN |

### 13.3 Database

| Layer | Technology | Alasan |
|---|---|---|
| **Primary DB** | Amazon Aurora PostgreSQL | Requirement hackathon, relational data (pets, shelters, applications), full-text search, JSON support |
| **Connection** | @vercel/postgres (Aurora Serverless) | Vercel-native integration, connection pooling, zero-config |
| **Caching** | Vercel KV (Redis) | Cache popular searches, session data, rate limiting |
| **Search** | PostgreSQL Full-Text Search | ts_vector + ts_query, GIN index. Cukup untuk MVP tanpa Elasticsearch |

### 13.4 AI & Matching

| Layer | Technology | Alasan |
|---|---|---|
| **LLM** | OpenAI GPT-4o-mini | Matching explanations, quiz analysis. Cost-effective ($0.15/1M input tokens) |
| **Embeddings** | OpenAI text-embedding-3-small | Vectorize quiz responses & pet profiles untuk cosine similarity |
| **Matching Engine** | Custom TypeScript | Rule-based scoring (70%) + AI similarity (30%) hybrid |

### 13.5 Infrastructure & Deployment

| Layer | Technology | Alasan |
|---|---|---|
| **Hosting** | Vercel | Requirement hackathon, zero-config Next.js deployment, edge functions |
| **Database** | AWS Aurora PostgreSQL (Serverless v2) | Requirement hackathon, auto-scaling, pay-per-use |
| **CDN** | Vercel Edge Network | Global distribution, image optimization (next/image) |
| **Monitoring** | Vercel Analytics + Sentry | Performance monitoring, error tracking |

### 13.6 Third-Party Services

| Service | Technology | Alasan |
|---|---|---|
| **Payments** | Stripe | Industry standard, webhook support, subscription billing |
| **Email** | Resend (React Email) | Modern transactional email, React-based templates |
| **Images** | Vercel Blob / AWS S3 | Auto CDN, simple API |
| **Analytics** | Vercel Analytics + Plausible | Privacy-friendly, no cookie consent needed |

### 13.7 Development Tools

| Tool | Purpose |
|---|---|
| **TypeScript** | Type safety across full stack |
| **ESLint + Prettier** | Code quality & consistency |
| **Husky + lint-staged** | Pre-commit hooks |
| **Vitest** | Unit testing |
| **Playwright** | E2E testing (quiz, apply, dashboard flows) |
| **Docker** | Local Aurora PostgreSQL development |

### 13.8 Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                        VERCEL EDGE                          │
│                                                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐   │
│  │ Static Pages  │  │  SSR Pages   │  │  API Routes      │   │
│  │ (Landing)     │  │ (Pet Detail) │  │ (Server Actions) │   │
│  └──────┬───────┘  └──────┬───────┘  └────────┬─────────┘   │
│         └─────────────────┴────────────────────┘              │
│                           │                                   │
│  ┌──────────────────────────────────────────────────────┐    │
│  │              Next.js 14 (App Router)                  │    │
│  │  ┌─────────┐ ┌──────────┐ ┌─────────┐ ┌───────────┐ │    │
│  │  │  Quiz   │ │  Search  │ │ Shelter │ │  Adopter  │ │    │
│  │  │  Flow   │ │  & Match │ │Dashboard│ │ Dashboard │ │    │
│  │  └─────────┘ └──────────┘ └─────────┘ └───────────┘ │    │
│  └──────────────────────────┬───────────────────────────┘    │
├─────────────────────────────┼─────────────────────────────────┤
│  ┌──────────────────────────┴───────────────────────────┐    │
│  │                    AWS Services                       │    │
│  │  ┌──────────────────┐  ┌────────────────────────┐   │    │
│  │  │ Aurora PostgreSQL │  │  S3 (Pet Images)       │   │    │
│  │  │ (Serverless v2)   │  │  + CloudFront CDN      │   │    │
│  │  └──────────────────┘  └────────────────────────┘   │    │
│  │  ┌────────────────────────┐                          │    │
│  │  │  Vercel KV (Redis)     │                          │    │
│  │  │  Cache + Rate Limit    │                          │    │
│  │  └────────────────────────┘                          │    │
│  └──────────────────────────────────────────────────────┘    │
│  ┌──────────────────────────────────────────────────────┐    │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌────────┐ │    │
│  │  │ OpenAI   │ │  Stripe  │ │  Resend  │ │NextAuth│ │    │
│  │  │ GPT-4o   │ │ Payments │ │  Email   │ │  (SSO) │ │    │
│  │  └──────────┘ └──────────┘ └──────────┘ └────────┘ │    │
│  └──────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────┘
```

### 13.9 Cost Estimation (Monthly)

| Service | Tier | Est. Cost |
|---|---|---|
| Vercel | Hobby (free) → Pro ($20) | $0-20 |
| Aurora PostgreSQL | Serverless v2 (min 0.5 ACU) | ~$45-90 |
| OpenAI API | GPT-4o-mini | ~$10-30 |
| Vercel Blob | Free tier (5GB) → Pro | $0-20 |
| Vercel KV | Free tier (3000 req/day) | $0 |
| Stripe | 2.9% + $0.30 per tx | Per transaction |
| Resend | Free (100/day) → Pro ($20) | $0-20 |
| Domain (.com) | Annual | ~$1/mo |
| **Total (MVP)** | | **~$50-180/mo** |

### 13.10 Tech Stack Decision Rationale

**Mengapa bukan alternatif lain?**

| Alternatif | Alasan Tidak Dipilih |
|---|---|
| **Supabase** | Aurora PostgreSQL adalah requirement hackathon |
| **MongoDB** | Data relasional lebih cocok RDBMS |
| **Django/Rails** | Next.js full-stack lebih cocok (1 codebase, Vercel-native) |
| **Firebase Auth** | NextAuth.js lebih fleksibel, self-hosted |
| **Elasticsearch** | PostgreSQL FTS cukup untuk MVP |
| **tRPC** | Server Actions Next.js 14 sudah type-safe |
| **Prisma vs Drizzle** | Prisma lebih mature, migration tools lebih baik |

---

*Dokumen ini dibuat untuk keperluan hackathon AWS + Vercel.*
