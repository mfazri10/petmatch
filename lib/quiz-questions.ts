import type { LucideIcon } from "lucide-react"
import {
  Dog,
  Cat,
  Rabbit,
  Bird,
  Sparkles,
  Home,
  Building2,
  Trees,
  Activity,
  Armchair,
  Footprints,
  GraduationCap,
  Clock,
  Wallet,
  Heart,
} from "lucide-react"

export interface QuizOption {
  value: string
  label: string
  description?: string
  icon?: LucideIcon
}

export interface QuizQuestion {
  id: "species" | "space" | "activity" | "experience" | "time" | "budget" | "preferences"
  title: string
  subtitle: string
  type: "single" | "multi"
  options: QuizOption[]
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: "species",
    title: "What kind of companion are you hoping for?",
    subtitle: "Pick the animal you feel most drawn to — or stay open.",
    type: "single",
    options: [
      { value: "dog", label: "Dog", icon: Dog },
      { value: "cat", label: "Cat", icon: Cat },
      { value: "rabbit", label: "Rabbit", icon: Rabbit },
      { value: "bird", label: "Bird", icon: Bird },
      { value: "any", label: "Open to any", icon: Sparkles },
    ],
  },
  {
    id: "space",
    title: "Where will your pet call home?",
    subtitle: "Your living space helps us match the right size and energy.",
    type: "single",
    options: [
      { value: "apartment", label: "Apartment", description: "No outdoor space", icon: Building2 },
      { value: "house-no-yard", label: "House", description: "No yard", icon: Home },
      { value: "house-yard", label: "House with yard", description: "Room to roam", icon: Trees },
    ],
  },
  {
    id: "activity",
    title: "How active is your daily life?",
    subtitle: "We'll match energy levels so everyone stays happy.",
    type: "single",
    options: [
      { value: "very-active", label: "Very active", description: "Daily runs & adventures", icon: Activity },
      { value: "active", label: "Moderately active", description: "Regular walks", icon: Footprints },
      { value: "relaxed", label: "Relaxed", description: "Calm and cozy", icon: Armchair },
    ],
  },
  {
    id: "experience",
    title: "How much pet experience do you have?",
    subtitle: "This helps us suggest pets that fit your comfort level.",
    type: "single",
    options: [
      { value: "first-time", label: "First-time owner", icon: Heart },
      { value: "some", label: "Some experience", icon: GraduationCap },
      { value: "experienced", label: "Very experienced", icon: Sparkles },
    ],
  },
  {
    id: "time",
    title: "How much time can you spend together daily?",
    subtitle: "Different pets need different amounts of attention.",
    type: "single",
    options: [
      { value: "lots", label: "Most of the day", description: "I'm home often", icon: Clock },
      { value: "some", label: "A few hours", description: "Mornings & evenings", icon: Clock },
      { value: "limited", label: "Limited", description: "Busy schedule", icon: Clock },
    ],
  },
  {
    id: "budget",
    title: "What's your monthly care budget?",
    subtitle: "Food, vet care, and supplies add up — let's be realistic.",
    type: "single",
    options: [
      { value: "low", label: "Under $50", icon: Wallet },
      { value: "medium", label: "$50 – $150", icon: Wallet },
      { value: "high", label: "$150+", icon: Wallet },
    ],
  },
  {
    id: "preferences",
    title: "Anything else that matters to you?",
    subtitle: "Select all that apply — this fine-tunes your matches.",
    type: "multi",
    options: [
      { value: "good-with-kids", label: "Good with kids" },
      { value: "good-with-pets", label: "Good with other pets" },
      { value: "special-needs-ok", label: "Open to special needs" },
      { value: "low-maintenance", label: "Low maintenance" },
      { value: "hypoallergenic", label: "Hypoallergenic" },
    ],
  },
]
