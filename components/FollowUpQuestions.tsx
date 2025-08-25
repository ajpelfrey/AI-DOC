'use client'

import { motion } from 'framer-motion'
import { MessageCircle, ArrowRight } from 'lucide-react'

interface FollowUpQuestionsProps {
  questions: string[]
  onQuestionClick: (question: string) => void
  isVisible: boolean
}

const FollowUpQuestions: React.FC<FollowUpQuestionsProps> = ({ 
  questions, 
  onQuestionClick, 
  isVisible 
}) => {
  if (!isVisible || questions.length === 0) return null

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4"
    >
      <div className="flex items-center mb-3">
        <MessageCircle className="w-5 h-5 text-blue-600 mr-2" />
        <h3 className="text-sm font-semibold text-blue-800">
          Follow-up Questions from Dr. AI
        </h3>
      </div>
      
      <div className="space-y-2">
        {questions.map((question, index) => (
          <motion.button
            key={index}
            onClick={() => onQuestionClick(question)}
            className="w-full text-left p-3 bg-white rounded-lg border border-blue-200 hover:border-blue-300 hover:bg-blue-50 transition-all duration-200 group"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <div className="flex items-center justify-between">
              <span className="text-sm text-blue-700 group-hover:text-blue-800">
                {question}
              </span>
              <ArrowRight className="w-4 h-4 text-blue-400 group-hover:text-blue-600 transition-colors" />
            </div>
          </motion.button>
        ))}
      </div>
      
      <p className="text-xs text-blue-600 mt-3">
        Click on any question to provide more details about your symptoms.
      </p>
    </motion.div>
  )
}

export default FollowUpQuestions
