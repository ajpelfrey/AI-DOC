'use client'

import { useState, useEffect, useRef } from 'react'
import { Mic, MicOff, Volume2 } from 'lucide-react'

interface VoiceInputProps {
  onTranscript: (transcript: string) => void
  isListening: boolean
  setIsListening: (listening: boolean) => void
}

const VoiceInput: React.FC<VoiceInputProps> = ({ 
  onTranscript, 
  isListening, 
  setIsListening 
}) => {
  const [transcript, setTranscript] = useState('')
  const [isSupported, setIsSupported] = useState(false)
  const recognitionRef = useRef<any>(null)

  useEffect(() => {
    // Check if Web Speech API is supported
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      setIsSupported(true)
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
      recognitionRef.current = new SpeechRecognition()
      
      recognitionRef.current.continuous = true
      recognitionRef.current.interimResults = true
      recognitionRef.current.lang = 'en-US'

      recognitionRef.current.onstart = () => {
        setIsListening(true)
        setTranscript('')
      }

      recognitionRef.current.onresult = (event: any) => {
        let finalTranscript = ''
        let interimTranscript = ''

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript
          if (event.results[i].isFinal) {
            finalTranscript += transcript
          } else {
            interimTranscript += transcript
          }
        }

        setTranscript(finalTranscript + interimTranscript)
      }

      recognitionRef.current.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error)
        setIsListening(false)
      }

      recognitionRef.current.onend = () => {
        setIsListening(false)
        if (transcript.trim()) {
          onTranscript(transcript.trim())
          setTranscript('')
        }
      }
    }
  }, [onTranscript, setIsListening, transcript])

  const toggleListening = () => {
    if (!isSupported) return

    if (isListening) {
      recognitionRef.current?.stop()
    } else {
      recognitionRef.current?.start()
    }
  }

  const handleSubmitTranscript = () => {
    if (transcript.trim()) {
      onTranscript(transcript.trim())
      setTranscript('')
      if (isListening) {
        recognitionRef.current?.stop()
      }
    }
  }

  if (!isSupported) {
    return (
      <div className="text-center p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
        <p className="text-sm text-yellow-800">
          Voice input is not supported in your browser. Please use text input instead.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-center space-x-4">
        <button
          onClick={toggleListening}
          className={`p-4 rounded-full transition-all duration-200 ${
            isListening
              ? 'bg-red-500 text-white shadow-lg scale-110'
              : 'bg-blue-500 text-white hover:bg-blue-600'
          }`}
        >
          {isListening ? (
            <MicOff className="w-6 h-6" />
          ) : (
            <Mic className="w-6 h-6" />
          )}
        </button>
        
        {isListening && (
          <div className="voice-wave">
            {[...Array(5)].map((_, i) => (
              <div
                key={i}
                className="wave-bar"
                style={{
                  height: `${10 + Math.sin(Date.now() * 0.01 + i) * 5}px`,
                  animationDelay: `${i * 0.1}s`
                }}
              />
            ))}
          </div>
        )}
      </div>

      {transcript && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Volume2 className="w-4 h-4 text-blue-500" />
              <span className="text-sm font-medium text-blue-800">Transcript:</span>
            </div>
            <button
              onClick={handleSubmitTranscript}
              className="px-3 py-1 bg-blue-500 text-white text-xs rounded hover:bg-blue-600 transition-colors"
            >
              Send
            </button>
          </div>
          <p className="text-sm text-blue-700 mt-1">{transcript}</p>
        </div>
      )}

      <div className="text-center">
        <p className="text-xs text-gray-500">
          {isListening 
            ? "Listening... Speak clearly about your symptoms" 
            : "Click the microphone to start voice input"
          }
        </p>
      </div>
    </div>
  )
}

export default VoiceInput
