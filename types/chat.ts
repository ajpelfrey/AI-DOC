export interface Message {
  id: string
  text: string
  sender: 'user' | 'doctor'
  timestamp: Date
  emotion?: 'friendly' | 'concerned' | 'serious' | 'thinking'
}

export interface ChatHistory {
  id: string
  patientId: string
  messages: Message[]
  symptoms: string[]
  diagnosis?: string
  recommendations?: string[]
  createdAt: Date
  updatedAt: Date
}

export interface Patient {
  id: string
  name: string
  email: string
  dateOfBirth?: Date
  medicalHistory?: string[]
  createdAt: Date
}

export interface AIResponse {
  response: string
  emotion: 'friendly' | 'concerned' | 'serious' | 'thinking'
  symptoms?: string[]
  diagnosis?: string
  recommendations?: string[]
  severity?: 'low' | 'medium' | 'high'
  followUpQuestions?: string[]
  confidence?: 'low' | 'medium' | 'high'
  consultationPhase?: 'initial' | 'gathering_symptoms' | 'analysis' | 'diagnosis' | 'recommendations'
}
