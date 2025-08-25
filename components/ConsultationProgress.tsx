'use client'

import { motion } from 'framer-motion'

interface ConsultationProgressProps {
  phase: 'initial' | 'gathering_symptoms' | 'analysis' | 'diagnosis' | 'recommendations'
  confidence: 'low' | 'medium' | 'high'
  severity: 'low' | 'medium' | 'high'
}

const ConsultationProgress: React.FC<ConsultationProgressProps> = ({ 
  phase, 
  confidence, 
  severity 
}) => {
  const phases = [
    { key: 'initial', label: 'Initial Assessment', icon: '👋' },
    { key: 'gathering_symptoms', label: 'Gathering Symptoms', icon: '📋' },
    { key: 'analysis', label: 'Analysis', icon: '🔍' },
    { key: 'diagnosis', label: 'Diagnosis', icon: '🏥' },
    { key: 'recommendations', label: 'Recommendations', icon: '💊' }
  ]

  const getPhaseIndex = (phaseKey: string) => {
    return phases.findIndex(p => p.key === phaseKey)
  }

  const currentIndex = getPhaseIndex(phase)

  const getConfidenceColor = (conf: string) => {
    switch (conf) {
      case 'high': return 'text-green-600 bg-green-100'
      case 'medium': return 'text-yellow-600 bg-yellow-100'
      case 'low': return 'text-red-600 bg-red-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const getSeverityColor = (sev: string) => {
    switch (sev) {
      case 'high': return 'text-red-600 bg-red-100'
      case 'medium': return 'text-yellow-600 bg-yellow-100'
      case 'low': return 'text-green-600 bg-green-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  return (
    <div className="bg-white rounded-lg p-4 mb-4 shadow-sm border">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-gray-700">Consultation Progress</h3>
        <div className="flex space-x-2">
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getConfidenceColor(confidence)}`}>
            Confidence: {confidence}
          </span>
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getSeverityColor(severity)}`}>
            Severity: {severity}
          </span>
        </div>
      </div>
      
      <div className="relative">
        {/* Progress bar */}
        <div className="flex items-center justify-between mb-2">
          {phases.map((phaseItem, index) => (
            <div key={phaseItem.key} className="flex flex-col items-center">
              <motion.div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                  index <= currentIndex 
                    ? 'bg-blue-500 text-white' 
                    : 'bg-gray-200 text-gray-500'
                }`}
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                transition={{ delay: index * 0.1 }}
              >
                {phaseItem.icon}
              </motion.div>
              <span className="text-xs text-gray-600 mt-1 text-center max-w-16">
                {phaseItem.label}
              </span>
            </div>
          ))}
        </div>
        
        {/* Progress line */}
        <div className="absolute top-4 left-4 right-4 h-0.5 bg-gray-200 -z-10">
          <motion.div
            className="h-full bg-blue-500"
            initial={{ width: 0 }}
            animate={{ width: `${(currentIndex / (phases.length - 1)) * 100}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
      </div>
      
      {/* Current phase indicator */}
      <div className="mt-3 p-2 bg-blue-50 rounded border-l-4 border-blue-500">
        <p className="text-sm text-blue-800">
          <strong>Current Phase:</strong> {phases[currentIndex]?.label}
        </p>
        {phase === 'gathering_symptoms' && (
          <p className="text-xs text-blue-600 mt-1">
            Dr. AI is asking follow-up questions to better understand your symptoms.
          </p>
        )}
        {phase === 'analysis' && (
          <p className="text-xs text-blue-600 mt-1">
            Dr. AI is analyzing your symptoms and considering possible causes.
          </p>
        )}
        {phase === 'diagnosis' && (
          <p className="text-xs text-blue-600 mt-1">
            Dr. AI has reached a preliminary assessment based on your symptoms.
          </p>
        )}
        {phase === 'recommendations' && (
          <p className="text-xs text-blue-600 mt-1">
            Dr. AI is providing recommendations for next steps and treatment.
          </p>
        )}
      </div>
    </div>
  )
}

export default ConsultationProgress
