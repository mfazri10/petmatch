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

## 8. Competitive Analysis

| Feature | PetMatch | Petfinder | Adopt-a-Pet | BarkBuddy |
|---|---|---|---|---|
| AI Matching | ✅ | ❌ | ❌ | ✅ (basic) |
| Virtual Meet | ✅ | ❌ | ❌ | ❌ |
| Adoption Tracking | ✅ | ❌ | ❌ | ❌ |
| Community/Stories | ✅ | ❌ | ❌ | ❌ |
| Shelter Dashboard | ✅ | ✅ | ✅ | ❌ |
| Modern UX | ✅ | ❌ | ❌ | ✅ |

**Competitive Advantage:** PetMatch adalah satu-satunya platform yang menggabungkan AI matching + adoption lifecycle + community dalam satu platform modern.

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

## 12. Risk Mitigation

| Risk | Mitigation |
|---|---|
| Aurora PostgreSQL setup complexity | Use Vercel Postgres (backed by Aurora) for faster setup |
| No real shelter data | Seed with realistic mock data + images from Unsplash |
| AI matching accuracy | Start with rule-based scoring, iterate with OpenAI |
| Time constraint | Focus on P0 features, cut P1 if needed |

---

## 📌 Quick Reference

- **Stack:** Next.js 14 + Vercel + Aurora PostgreSQL + Tailwind CSS
- **Auth:** NextAuth.js (Google + Email)
- **ORM:** Prisma
- **AI:** OpenAI API (quiz analysis + matching explanation)
- **Payments:** Stripe (future)
- **Images:** Vercel Blob / S3

---

*Dokumen ini dibuat untuk keperluan hackathon AWS + Vercel.*
