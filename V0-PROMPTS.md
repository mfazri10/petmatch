# 🐾 PetMatch — V0 Prompt Guide

> Step-by-step prompts untuk generate fitur PetMatch menggunakan V0 (v0.dev)
> 
> **Cara pakai:** Copy prompt di bawah ke V0 satu per satu, sesuai urutan. Setiap prompt menghasilkan satu komponen/halaman yang bisa di-compose menjadi aplikasi utuh.

---

## 📋 Daftar Prompt

| # | Module | Halaman/Komponen | Estimasi |
|---|--------|-------------------|----------|
| 1 | Landing | Homepage | 1 prompt |
| 2 | Quiz | Quiz Flow (7 steps) | 1 prompt |
| 3 | Search | Pet Search & Browse | 1 prompt |
| 4 | Pet Detail | Pet Detail Page | 1 prompt |
| 5 | Match | Match Result Page | 1 prompt |
| 6 | Auth | Login & Register | 1 prompt |
| 7 | Adopter | Adopter Dashboard | 1 prompt |
| 8 | Shelter | Shelter Dashboard | 1 prompt |
| 9 | Application | Adoption Application | 1 prompt |
| 10 | Chat | Messaging | 1 prompt |
| 11 | Community | Adoption Stories | 1 prompt |
| 12 | Layout | Shared Layout & Navbar | 1 prompt |

---

## Prompt 1 — Landing Page

```
Create a modern, warm, and inviting landing page for "PetMatch" — an AI-powered pet adoption platform.

Requirements:
- Hero section with headline "Find Your Perfect Companion" and subtitle "AI-powered matching connects you with pets that fit your lifestyle"
- CTA buttons: "Take the Quiz" (primary) and "Browse Pets" (secondary)
- Animated illustration or image of happy pets and owners (use placeholder images)
- Stats section: "10,000+ Pets Adopted", "500+ Partner Shelters", "95% Match Success"
- How it works section with 3 steps: (1) Take the Quiz, (2) Get Matched, (3) Adopt & Love
- Featured pets section showing 6 pet cards with photo, name, breed, age, and a "Meet Me" button
- Testimonials section with 3 adoption stories
- Footer with links, social media, and newsletter signup

Design system:
- Primary color: #FF6B35 (warm orange)
- Secondary color: #4ECDC4 (teal)
- Background: white with soft gray sections
- Font: Inter
- Rounded corners, soft shadows, playful but professional
- Fully responsive (mobile-first)
- Use Tailwind CSS + shadcn/ui components
- Next.js 14 App Router format
```

---

## Prompt 2 — Quiz Flow

```
Create a multi-step quiz flow for "PetMatch" — an AI-powered pet adoption platform that matches users with pets based on their lifestyle.

Requirements:
- 7-step quiz with progress bar at the top
- Animated transitions between steps (slide/fade)
- Back button to go to previous step
- Each step has a question, description, and selectable options (cards with icons)

Quiz questions:
1. "What type of pet are you looking for?" — Options: Dog, Cat, Rabbit, Bird, Any / Surprise Me
2. "What's your living space?" — Options: Small Apartment, Large Apartment, House with Small Yard, House with Large Yard
3. "How active is your lifestyle?" — Options: Very Active (daily exercise), Active (regular walks), Moderate (occasional outings), Relaxed (prefer staying home)
4. "What's your pet experience level?" — Options: First-time Owner, Had Pets Before, Experienced Owner, Pet Expert
5. "How much time can you dedicate daily?" — Options: Lots of Time (work from home), Moderate (few hours), Limited (mostly weekends), Variable Schedule
6. "What's your budget for pet care?" — Options: Budget-Friendly, Moderate, Comfortable, No Limit
7. "Any preferences?" — Multi-select: Good with Kids, Good with Other Pets, Low Shedding, Apartment Friendly, Senior Pet OK, Special Needs OK

After completion, show a loading animation with text "Finding your perfect match..." then display top 3 matched pets with match percentage and reasons.

Design: Same design system as landing page. Use Tailwind CSS + shadcn/ui. Next.js 14 App Router. Store quiz state with Zustand or React context.
```

---

## Prompt 3 — Pet Search & Browse

```
Create a pet search and browse page for "PetMatch" — an AI-powered pet adoption platform.

Requirements:
- Search bar at the top with placeholder "Search by name, breed, or location..."
- Filter sidebar (collapsible on mobile) with:
  - Species: Dog, Cat, Rabbit, Bird, Other (checkboxes)
  - Size: Small, Medium, Large, Extra Large (toggle buttons)
  - Age: Puppy/Kitten, Young, Adult, Senior (range slider or buttons)
  - Gender: Male, Female, Any
  - Good With: Kids, Dogs, Cats, Apartment (checkboxes)
  - Location: City/State input with autocomplete
- Sort dropdown: "Most Relevant", "Newest", "Nearest", "Most Compatible" (if user has quiz results)
- Pet cards grid (responsive: 1 col mobile, 2 col tablet, 3 col desktop):
  - Photo with favorite/heart button overlay
  - Pet name, breed, age, size
  - Shelter name & distance
  - Match percentage badge (if user completed quiz)
  - Quick tags: "Good with Kids", "House Trained", etc.
- Pagination or infinite scroll
- "No results" empty state with illustration and suggestions
- "AI Recommended" section at top if user has quiz results

Design: Same design system. Tailwind CSS + shadcn/ui. Next.js 14 App Router. Use URL params for filters (shareable links).
```

---

## Prompt 4 — Pet Detail Page

```
Create a pet detail page for "PetMatch" — an AI-powered pet adoption platform.

Requirements:
- Image gallery at top (main image + thumbnails, lightbox on click)
- Pet info section:
  - Name, species, breed, age (calculated from months), gender, size, weight
  - Status badge: Available / Pending / Adopted (color-coded)
  - Match percentage with current user (if quiz completed)
  - Personality tags as colorful chips: "Playful", "Gentle", "Energetic", etc.
  - "Good With" icons: kids, dogs, cats, apartment
  - Medical info: Vaccinated ✅, Neutered ✅, Special Needs ⚠️
- Description section with full pet story
- "AI Match Analysis" card showing:
  - Compatibility score with visual gauge/meter
  - Match reasons: "✓ You're active and this dog loves walks"
  - Considerations: "⚠ Needs daily grooming"
  - "Retake Quiz" link
- Shelter info card:
  - Shelter name, verified badge, location, rating
  - "View Shelter Profile" link
- Action buttons:
  - "Adopt Me" (primary, large)
  - "Save to Favorites" (outline)
  - "Ask About [Pet Name]" (outline, opens chat)
- Similar pets section (3 cards)

Design: Same design system. Tailwind CSS + shadcn/ui. Next.js 14 App Router. Responsive layout.
```

---

## Prompt 5 — Match Result Page

```
Create a match results page for "PetMatch" — shown after a user completes the lifestyle quiz.

Requirements:
- Header with congratulations message: "Great news! We found X pets that match your lifestyle"
- User's lifestyle summary card showing their quiz answers as visual badges
- Top match highlighted in a large hero card:
  - Pet photo (large), name, breed, age
  - Match percentage as animated circular progress (e.g., 94%)
  - AI-generated summary: "Based on your active lifestyle and house with a yard, [Pet Name] would thrive with you!"
  - Match reasons list with green checkmarks
  - Considerations list with amber warnings
  - CTA buttons: "Start Adoption Process", "View Full Profile", "Save"
- Grid of other matches (2-3 cards) with:
  - Pet photo, name, breed, age
  - Match percentage badge
  - Brief reason: "Great match for apartment living"
  - "View Profile" button
- "Not finding the right match?" section with:
  - "Browse All Pets" button
  - "Retake Quiz" button
  - "Set Up Alerts" — get notified when new matching pets arrive

Design: Celebratory feel, confetti or sparkle animations on load. Same color system. Tailwind + shadcn/ui. Next.js 14.
```

---

## Prompt 6 — Authentication (Login & Register)

```
Create authentication pages for "PetMatch" — an AI-powered pet adoption platform.

Requirements:

**Login Page:**
- Clean centered card layout
- Email + password fields with validation
- "Remember me" checkbox
- "Forgot password?" link
- Social login buttons: Google, GitHub (with icons)
- "Don't have an account? Sign up" link
- Illustration or image on the side (desktop only)

**Register Page:**
- Role selection at top: "I want to adopt" / "I represent a shelter" (toggle/tab)
- Fields: Full Name, Email, Password, Confirm Password
- For shelter role: Additional fields for Shelter Name, City, Phone
- Password strength indicator
- Terms & conditions checkbox
- Social signup buttons: Google, GitHub
- "Already have an account? Log in" link

**Shared:**
- Form validation with error messages
- Loading states on submit
- Responsive: full-width on mobile, centered card with side illustration on desktop
- Password visibility toggle
- Same design system (colors, fonts, rounded corners)

Tech: Next.js 14 App Router, NextAuth.js compatible form structure, Tailwind CSS + shadcn/ui, React Hook Form + Zod validation patterns.
```

---

## Prompt 7 — Adopter Dashboard

```
Create an adopter dashboard for "PetMatch" — an AI-powered pet adoption platform.

Requirements:
- Welcome header: "Welcome back, [Name]! 🐾" with profile avatar
- Quick stats cards row:
  - "Your Matches" — number of matched pets
  - "Applications" — active applications count
  - "Favorites" — saved pets count
  - "Messages" — unread messages count

- "Your Top Matches" section:
  - Horizontal scroll of pet cards with match percentage
  - "View All Matches" link

- "Your Applications" section:
  - Table/card list of adoption applications
  - Columns: Pet (photo + name), Shelter, Date Applied, Status (Pending/Reviewing/Approved/Rejected with color badges), Actions
  - Click to view application detail modal/page

- "Saved Pets" section:
  - Grid of favorited pet cards with remove button
  - Empty state: "No saved pets yet. Start browsing!"

- "Recent Activity" timeline:
  - "Your application for Luna was approved! 🎉"
  - "New match found: Max (92% compatible)"
  - "Shelter replied to your message"

- Sidebar or top nav: Dashboard, My Applications, Favorites, Messages, Profile Settings, Quiz Results

Design: Same design system. Cards with soft shadows. Responsive. Tailwind + shadcn/ui. Next.js 14 App Router.
```

---

## Prompt 8 — Shelter Dashboard

```
Create a shelter admin dashboard for "PetMatch" — an AI-powered pet adoption platform.

Requirements:
- Header with shelter name, verified badge, and quick actions
- Overview stats cards:
  - "Total Pets" — active listings count
  - "Applications" — pending review count
  - "Adopted This Month" — number with trend arrow
  - "Profile Views" — this week

- "Manage Pets" section:
  - Table with columns: Photo, Name, Species, Breed, Status (Available/Pending/Adopted), Views, Applications, Actions (Edit/Archive)
  - "Add New Pet" button → opens form/modal with:
    - Name, Species, Breed, Age (months), Gender, Size, Weight, Color
    - Personality tags (multi-select chips)
    - Good With (checkboxes)
    - Medical info: Vaccinated, Neutered, Special Needs
    - Description (rich text)
    - Photo upload (multiple, drag & drop)
    - Status dropdown
  - Bulk actions: Archive selected, Export CSV

- "Applications" section:
  - Filterable table: All / Pending / Approved / Rejected
  - Each row: Applicant name, Pet applied for, Date, Quiz match score, Status
  - Click to expand: Full application details, quiz results, message thread
  - Action buttons: Approve / Reject / Request More Info

- "Analytics" mini-section:
  - Line chart: Views over time (last 30 days)
  - Pie chart: Application status breakdown
  - Top viewed pets list

- "Messages" section:
  - Conversation list with applicants
  - Unread indicators

Design: Professional but warm. Same color system. Data tables with sorting. Responsive. Tailwind + shadcn/ui + Recharts for charts. Next.js 14.
```

---

## Prompt 9 — Adoption Application Form

```
Create an adoption application form/page for "PetMatch" — an AI-powered pet adoption platform.

Requirements:
- Header showing the pet being applied for: photo, name, breed, shelter name
- Multi-step form (3 steps with progress indicator):

**Step 1 — About You:**
- Full name, phone number, email (pre-filled if logged in)
- Address (street, city, state, zip)
- Housing type: Own / Rent (with "Landlord allows pets?" checkbox if Rent)
- Household info: Number of adults, children, other pets
- Yard: Yes/No, Fenced/Unfenced

**Step 2 — Pet Experience:**
- Previous pet ownership experience (textarea)
- Current veterinarian name & phone (optional)
- What happened to previous pets? (dropdown: Still have, Passed away, Rehomed, First pet)
- Hours pet will be alone daily
- Where will pet sleep? (Indoors, Outdoors, Crate, Bed, Other)
- Emergency plan if you can't keep the pet

**Step 3 — Why This Pet:**
- Why are you interested in this specific pet? (textarea, min 50 chars)
- How did you hear about PetMatch? (dropdown)
- Anything else the shelter should know? (optional textarea)
- Agreement checkbox: "I certify all information is accurate and consent to a home check if required"

- Review page showing all answers before submit
- Success page: "Application Submitted! 🎉" with:
  - What happens next timeline
  - Expected response time
  - "Track Application" button
  - "Browse More Pets" button

Design: Friendly, reassuring. Progress saves on back. Same design system. Tailwind + shadcn/ui + React Hook Form + Zod. Next.js 14.
```

---

## Prompt 10 — Messaging / Chat

```
Create a messaging/chat interface for "PetMatch" — between adopters and shelters.

Requirements:
- Conversation list (left sidebar on desktop, full page on mobile):
  - Avatar, name (shelter name or pet name context), last message preview, timestamp
  - Unread message count badge
  - Filter: All / Unread / Adoption Related
  - Search conversations

- Chat window (right side on desktop):
  - Header: Recipient name, avatar, "About [Pet Name]" context link
  - Message bubbles:
    - Sent (right, orange background)
    - Received (left, white/gray background)
    - Timestamps
    - Read indicators (double checkmarks)
  - Auto-generated system messages: "Luna's adoption application was approved! 🎉"
  - Image/file sharing support (attach button)
  - Quick replies: "When can I visit?", "Is [pet] still available?", "Thank you!"

- Message input area:
  - Text input with placeholder "Type a message..."
  - Send button (arrow icon)
  - Attachment button (image icon)
  - Emoji picker button
  - Enter to send, Shift+Enter for new line

- Empty state for no conversations

Design: Clean, WhatsApp-like feel. Same color system. Real-time ready (but static for V0). Responsive. Tailwind + shadcn/ui. Next.js 14.
```

---

## Prompt 11 — Adoption Stories / Community

```
Create a community/adoption stories page for "PetMatch" — an AI-powered pet adoption platform.

Requirements:
- Page header: "Happy Tails 🐾" with subtitle "Stories from our adopted pets and their families"

- Story cards in masonry/grid layout:
  - Large featured photo
  - Story title
  - Author name + avatar + "Adopted [Pet Name]" badge
  - Story excerpt (2-3 lines)
  - "Read More" expand/link
  - Like/heart button with count
  - Comment count
  - Posted date
  - Tags: "#DogAdoption", "#HappyTails", etc.

- "Share Your Story" CTA button → opens submission form:
  - Pet name (pre-filled if linked to adoption)
  - Story title
  - Story content (rich text editor)
  - Photo upload (multiple)
  - Submit for review

- Filter/Sort: All, Dogs, Cats, Most Liked, Recent
- Featured story hero section at top (rotating)
- "Write Your Story" banner for users with completed adoptions

- Sidebar or section: Community stats
  - "1,234 stories shared"
  - "5,678 pets adopted through PetMatch"

Design: Warm, emotional, Instagram-like feel. Photo-forward. Same color system. Responsive. Tailwind + shadcn/ui. Next.js 14.
```

---

## Prompt 12 — Shared Layout, Navbar & Footer

```
Create a shared layout component for "PetMatch" — an AI-powered pet adoption platform.

Requirements:

**Navbar (sticky top):**
- Logo: "🐾 PetMatch" text logo on the left
- Navigation links: Browse Pets, Take Quiz, Community, About
- Right side:
  - If logged out: "Log In" (outline) + "Sign Up" (filled) buttons
  - If logged in: Notification bell with badge, User avatar dropdown with:
    - Dashboard, My Applications, Favorites, Messages, Profile Settings, Log Out
- Mobile: Hamburger menu with slide-out drawer
- Transparent on homepage hero, white background on scroll/other pages

**Footer:**
- 4 columns:
  1. Brand: Logo, tagline, social media icons (Twitter, Instagram, Facebook, TikTok)
  2. Adopt: Browse Pets, Take Quiz, How It Works, Success Stories
  3. Shelters: Partner With Us, Shelter Login, Resources, FAQ
  4. Company: About, Contact, Privacy Policy, Terms of Service
- Newsletter signup: "Get matched with your perfect pet" email input + subscribe button
- Bottom bar: "© 2026 PetMatch. Made with ❤️ for pets everywhere."

**Layout wrapper:**
- Max width container (1280px)
- Consistent padding
- Page transitions (fade)
- Skip to content link (accessibility)
- Dark mode toggle (optional)

Design: Clean, professional, warm. Same design system. Fully responsive. Tailwind + shadcn/ui. Next.js 14 App Router layout.tsx format.
```

---

## 🚀 Cara Penggunaan

1. **Buka** [v0.dev](https://v0.dev)
2. **Generate** satu prompt per satu, urut dari 1-12
3. **Download** kode yang dihasilkan V0 (Next.js + Tailwind)
4. **Compose** semua halaman ke dalam satu project Next.js
5. **Koneksi** ke backend (API routes, database, auth)
6. **Deploy** ke Vercel

### Tips V0:
- Setelah generate satu prompt, **refine** dengan feedback sebelum lanjut ke prompt berikutnya
- Gunakan "Make it more..." atau "Change the color to..." untuk iterasi
- Minta V0 untuk **export as Next.js** project
- Simpan setiap generate sebagai **component** yang bisa di-import

### Urutan Prioritas (jika waktu terbatas):
1. ✅ Landing Page (Prompt 1)
2. ✅ Quiz Flow (Prompt 2)
3. ✅ Pet Search (Prompt 3)
4. ✅ Pet Detail (Prompt 4)
5. ✅ Match Result (Prompt 5)
6. ✅ Auth (Prompt 6)
7. ✅ Adopter Dashboard (Prompt 7)
8. ⏳ Shelter Dashboard (Prompt 8)
9. ⏳ Application Form (Prompt 9)
10. ⏳ Chat (Prompt 10)
11. ⏳ Community (Prompt 11)
12. ✅ Layout (Prompt 12) — bisa dikerjakan paralel

---

*PetMatch Hackathon — V0 Prompt Guide*
