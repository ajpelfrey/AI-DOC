'use client'

import { useState, useEffect, useRef } from 'react'
import DoctorAvatar from '@/components/DoctorAvatar'
import ChatInterface from '@/components/ChatInterface'
import VoiceInput from '@/components/VoiceInput'
import ConsultationProgress from '@/components/ConsultationProgress'
import FollowUpQuestions from '@/components/FollowUpQuestions'
import { Message } from '@/types/chat'

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: "Hello! I'm Dr. AI, your virtual medical assistant. How can I help you today? Please describe your symptoms or health concerns.",
      sender: 'doctor',
      timestamp: new Date(),
      emotion: 'friendly'
    }
  ])
  const [isLoading, setIsLoading] = useState(false)
  const [avatarEmotion, setAvatarEmotion] = useState<'friendly' | 'concerned' | 'serious' | 'thinking'>('friendly')
  const [isListening, setIsListening] = useState(false)
  const [consultationPhase, setConsultationPhase] = useState<'initial' | 'gathering_symptoms' | 'analysis' | 'diagnosis' | 'recommendations'>('initial')
  const [confidence, setConfidence] = useState<'low' | 'medium' | 'high'>('medium')
  const [severity, setSeverity] = useState<'low' | 'medium' | 'high'>('low')
  const [followUpQuestions, setFollowUpQuestions] = useState<string[]>([])

  const handleSendMessage = async (text: string) => {
    if (!text.trim()) return

    const userMessage: Message = {
      id: Date.now().toString(),
      text,
      sender: 'user',
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setIsLoading(true)
    setAvatarEmotion('thinking')

    try {
      // Debug: Log what we're sending
      console.log('Sending message:', text);
      console.log('History being sent:', messages);
      
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message: text, history: messages }),
      })

      if (response.ok) {
        const data = await response.json()
        const doctorMessage: Message = {
          id: (Date.now() + 1).toString(),
          text: data.response,
          sender: 'doctor',
          timestamp: new Date(),
          emotion: data.emotion || 'friendly'
        }
        setMessages(prev => [...prev, doctorMessage])
        setAvatarEmotion(data.emotion || 'friendly')
        setConsultationPhase(data.consultationPhase || 'initial')
        setConfidence(data.confidence || 'medium')
        setSeverity(data.severity || 'low')
        setFollowUpQuestions(data.followUpQuestions || [])
      } else {
        throw new Error('Failed to get response')
      }
    } catch (error) {
      console.error('Error sending message:', error)
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: "I'm sorry, I'm having trouble processing your request right now. Please try again.",
        sender: 'doctor',
        timestamp: new Date(),
        emotion: 'concerned'
      }
      setMessages(prev => [...prev, errorMessage])
      setAvatarEmotion('concerned')
    } finally {
      setIsLoading(false)
    }
  }

  const handleVoiceInput = (transcript: string) => {
    handleSendMessage(transcript)
  }

  const handleQuestionClick = (question: string) => {
    handleSendMessage(question)
  }

  return (
    <main className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold text-gray-800 mb-2">
          AI Doctor
        </h1>
        <p className="text-lg text-gray-600">
          Your Virtual Medical Assistant
        </p>
      </div>

      <div className="bg-white rounded-2xl shadow-xl p-6 mb-6">
        <DoctorAvatar 
          emotion={avatarEmotion} 
          isSpeaking={isLoading}
          isListening={isListening}
        />
      </div>

      <ConsultationProgress 
        phase={consultationPhase}
        confidence={confidence}
        severity={severity}
      />

      <FollowUpQuestions 
        questions={followUpQuestions}
        onQuestionClick={handleQuestionClick}
        isVisible={consultationPhase === 'gathering_symptoms' && followUpQuestions.length > 0}
      />

      <div className="bg-white rounded-2xl shadow-xl p-6">
        <ChatInterface 
          messages={messages}
          onSendMessage={handleSendMessage}
          isLoading={isLoading}
          consultationPhase={consultationPhase}
        />
        
        <div className="mt-4 pt-4 border-t border-gray-200">
          <VoiceInput 
            onTranscript={handleVoiceInput}
            isListening={isListening}
            setIsListening={setIsListening}
          />
        </div>
      </div>
    </main>
  )
}
