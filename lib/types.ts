export type Species = "dog" | "cat" | "rabbit" | "bird" | "other"
export type PetStatus = "available" | "pending" | "adopted"
export type ApplicationStatus = "pending" | "reviewing" | "approved" | "rejected" | "withdrawn"

export interface Shelter {
  id: string
  name: string
  verified: boolean
  city: string
  rating: number
  totalPets: number
  responseTime: string
}

export interface Pet {
  id: string
  name: string
  species: Species
  breed: string
  ageDisplay: string
  ageMonths: number
  gender: "Male" | "Female"
  size: "Small" | "Medium" | "Large" | "X-Large"
  weight: string
  color: string
  photos: string[]
  shelter: Shelter
  personalityTags: string[]
  goodWith: string[]
  medical: {
    vaccinated: boolean
    neutered: boolean
    specialNeeds: boolean
    specialNeedsNote?: string
  }
  description: string
  matchScore?: number
  matchReasons?: string[]
  matchConsiderations?: string[]
  status: PetStatus
  views: number
  applicationCount: number
  createdAt: string
}

export interface Profile {
  id: string
  name: string
  email: string
  avatar: string | null
  role: "adopter" | "shelter"
  quizCompleted: boolean
  city: string | null
  phone: string | null
}

export interface Application {
  id: string
  pet: Pet
  shelter: Shelter
  status: ApplicationStatus
  submittedAt: string
  updatedAt: string
  answers: Record<string, string>
  applicantName?: string
}

export interface Story {
  id: string
  title: string
  content: string
  photos: string[]
  authorName: string
  authorAvatar: string | null
  petName: string
  species: string
  likes: number
  comments: number
  tags: string[]
  createdAt: string
}

export interface Conversation {
  id: string
  participantName: string
  participantAvatar: string | null
  petContext: { name: string; photo: string }
  lastMessage: string
  lastMessageTime: string
  unreadCount: number
}

export interface Message {
  id: string
  conversationId: string
  senderId: string
  content: string
  type: "text" | "image" | "system"
  timestamp: string
  read: boolean
  isMine?: boolean
}

export interface QuizAnswers {
  species?: string
  space?: string
  activity?: string
  experience?: string
  time?: string
  budget?: string
  preferences?: string[]
}
