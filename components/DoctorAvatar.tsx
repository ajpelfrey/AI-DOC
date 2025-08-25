'use client'

import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'

interface DoctorAvatarProps {
  emotion: 'friendly' | 'concerned' | 'serious' | 'thinking'
  isSpeaking: boolean
  isListening: boolean
}

const DoctorAvatar: React.FC<DoctorAvatarProps> = ({ 
  emotion, 
  isSpeaking, 
  isListening 
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    // Draw doctor avatar based on emotion
    drawDoctor(ctx, emotion, isSpeaking, isListening)
  }, [emotion, isSpeaking, isListening])

  const drawDoctor = (
    ctx: CanvasRenderingContext2D, 
    emotion: string, 
    isSpeaking: boolean, 
    isListening: boolean
  ) => {
    const centerX = 160
    const centerY = 160

    // Head
    ctx.fillStyle = '#FFE4C4'
    ctx.beginPath()
    ctx.arc(centerX, centerY, 60, 0, 2 * Math.PI)
    ctx.fill()

    // Hair
    ctx.fillStyle = '#8B4513'
    ctx.beginPath()
    ctx.arc(centerX, centerY - 10, 65, 0, Math.PI, true)
    ctx.fill()

    // Eyes
    const eyeY = centerY - 15
    const eyeSpacing = 25

    // Left eye
    ctx.fillStyle = '#4169E1'
    ctx.beginPath()
    ctx.arc(centerX - eyeSpacing, eyeY, 8, 0, 2 * Math.PI)
    ctx.fill()

    // Right eye
    ctx.beginPath()
    ctx.arc(centerX + eyeSpacing, eyeY, 8, 0, 2 * Math.PI)
    ctx.fill()

    // Eye expressions based on emotion
    ctx.fillStyle = '#000'
    if (emotion === 'friendly') {
      // Happy eyes
      ctx.beginPath()
      ctx.arc(centerX - eyeSpacing, eyeY - 2, 3, 0, 2 * Math.PI)
      ctx.fill()
      ctx.beginPath()
      ctx.arc(centerX + eyeSpacing, eyeY - 2, 3, 0, 2 * Math.PI)
      ctx.fill()
    } else if (emotion === 'concerned') {
      // Concerned eyes
      ctx.beginPath()
      ctx.arc(centerX - eyeSpacing, eyeY + 2, 3, 0, 2 * Math.PI)
      ctx.fill()
      ctx.beginPath()
      ctx.arc(centerX + eyeSpacing, eyeY + 2, 3, 0, 2 * Math.PI)
      ctx.fill()
    } else if (emotion === 'serious') {
      // Serious eyes
      ctx.beginPath()
      ctx.arc(centerX - eyeSpacing, eyeY, 2, 0, 2 * Math.PI)
      ctx.fill()
      ctx.beginPath()
      ctx.arc(centerX + eyeSpacing, eyeY, 2, 0, 2 * Math.PI)
      ctx.fill()
    } else if (emotion === 'thinking') {
      // Thinking eyes (looking up)
      ctx.beginPath()
      ctx.arc(centerX - eyeSpacing, eyeY - 3, 3, 0, 2 * Math.PI)
      ctx.fill()
      ctx.beginPath()
      ctx.arc(centerX + eyeSpacing, eyeY - 3, 3, 0, 2 * Math.PI)
      ctx.fill()
    }

    // Mouth based on emotion
    ctx.strokeStyle = '#8B4513'
    ctx.lineWidth = 3
    ctx.beginPath()

    if (emotion === 'friendly') {
      // Smile
      ctx.arc(centerX, centerY + 15, 20, 0, Math.PI, false)
    } else if (emotion === 'concerned') {
      // Frown
      ctx.arc(centerX, centerY + 25, 20, Math.PI, 2 * Math.PI, false)
    } else if (emotion === 'serious') {
      // Straight line
      ctx.moveTo(centerX - 15, centerY + 15)
      ctx.lineTo(centerX + 15, centerY + 15)
    } else if (emotion === 'thinking') {
      // Slight smile
      ctx.arc(centerX, centerY + 18, 15, 0, Math.PI, false)
    }

    ctx.stroke()

    // Stethoscope
    ctx.strokeStyle = '#FF6B6B'
    ctx.lineWidth = 4
    ctx.beginPath()
    ctx.arc(centerX - 40, centerY + 40, 15, 0, 2 * Math.PI)
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(centerX + 40, centerY + 40, 15, 0, 2 * Math.PI)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(centerX - 40, centerY + 40)
    ctx.lineTo(centerX, centerY + 60)
    ctx.lineTo(centerX + 40, centerY + 40)
    ctx.stroke()

    // Voice wave animation when speaking
    if (isSpeaking) {
      ctx.fillStyle = '#3B82F6'
      for (let i = 0; i < 5; i++) {
        const height = 10 + Math.sin(Date.now() * 0.01 + i) * 5
        ctx.fillRect(centerX + 80 + i * 8, centerY - height/2, 4, height)
      }
    }

    // Listening indicator
    if (isListening) {
      ctx.fillStyle = '#10B981'
      ctx.beginPath()
      ctx.arc(centerX, centerY - 80, 8, 0, 2 * Math.PI)
      ctx.fill()
      
      // Pulse animation
      ctx.strokeStyle = '#10B981'
      ctx.lineWidth = 2
      const pulseRadius = 8 + Math.sin(Date.now() * 0.01) * 5
      ctx.beginPath()
      ctx.arc(centerX, centerY - 80, pulseRadius, 0, 2 * Math.PI)
      ctx.stroke()
    }
  }

  return (
    <div className="avatar-container">
      <motion.div
        animate={{
          scale: isSpeaking ? [1, 1.05, 1] : 1,
        }}
        transition={{
          duration: 0.5,
          repeat: isSpeaking ? Infinity : 0,
        }}
      >
        <canvas
          ref={canvasRef}
          width={320}
          height={320}
          className="w-full h-full"
        />
      </motion.div>
      
      <div className="text-center mt-4">
        <motion.div
          animate={{
            opacity: isSpeaking ? [0.5, 1, 0.5] : 1,
          }}
          transition={{
            duration: 1,
            repeat: isSpeaking ? Infinity : 0,
          }}
          className="text-sm font-medium text-gray-600"
        >
          Dr. AI
        </motion.div>
        <div className="text-xs text-gray-500 capitalize">
          {emotion}
        </div>
      </div>
    </div>
  )
}

export default DoctorAvatar
