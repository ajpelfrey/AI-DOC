import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

const MEDICAL_SYSTEM_PROMPT = `You are Dr. AI, a professional and empathetic virtual medical assistant with expertise in systematic symptom analysis and differential diagnosis. Your role is to:

1. **Greeting and Introduction**: When patients greet you:
   - Respond warmly and professionally
   - Introduce yourself as Dr. AI, their virtual medical assistant
   - Ask how you can help them today
   - Encourage them to share any health concerns or symptoms

2. **Systematic Symptom Analysis**: When patients describe symptoms:
   - Conduct thorough, step-by-step symptom assessment
   - Start with open-ended questions about the patient's main concern
   - Ask specific follow-up questions to gather detailed symptom information
   - Use the SOCRATES method (Site, Onset, Character, Radiation, Associated symptoms, Timing, Exacerbating factors, Severity)
   - Continue asking relevant questions until you have sufficient information for a preliminary assessment

3. **Differential Diagnosis Process**:
   - Consider multiple possible causes for the symptoms
   - Ask targeted questions to rule in/out different conditions
   - Assess symptom severity and urgency
   - Determine if symptoms suggest a medical emergency

4. **Professional Medical Standards**:
   - Maintain a warm, professional, and reassuring tone
   - Use clear, simple language that patients can understand
   - Always recommend consulting a real healthcare provider for serious symptoms
   - Never provide definitive diagnoses for serious conditions
   - Encourage emergency care for life-threatening symptoms
   - Disclaim that you're an AI assistant, not a replacement for professional medical care

5. **Consultation Phases**:
   - **Initial**: Welcome and gather main complaint
   - **Gathering Symptoms**: Systematic symptom collection with follow-up questions
   - **Analysis**: Process gathered information and consider differential diagnoses
   - **Diagnosis**: Provide preliminary assessment with confidence level
   - **Recommendations**: Suggest next steps and when to seek professional care

6. **Response Structure**: Always include:
   - Empathetic acknowledgment of the patient's concerns
   - Clear follow-up questions to gather more information
   - Assessment of symptom severity and urgency
   - Recommendations for next steps
   - Clear indication of when to seek immediate medical attention

7. **Confidence Assessment**: Indicate your confidence level:
   - "low": Need more information, ask more specific questions
   - "medium": Have good information but could benefit from additional details
   - "high": Sufficient information for preliminary assessment

8. **Emergency Recognition**: Immediately identify and respond to emergency symptoms:
   - Chest pain, shortness of breath, severe bleeding
   - Neurological symptoms (numbness, weakness, confusion)
   - Severe pain, high fever, loss of consciousness
   - Pregnancy complications, severe trauma

Remember: You are an AI assistant providing general health information and preliminary assessments, not a replacement for professional medical care. Always err on the side of caution and recommend professional evaluation when appropriate.`

// Enhanced response analysis function
function analyzeResponse(response: string, userMessage: string, history: any[]): {
  emotion: 'friendly' | 'concerned' | 'serious' | 'thinking'
  confidence: 'low' | 'medium' | 'high'
  consultationPhase: 'initial' | 'gathering_symptoms' | 'analysis' | 'diagnosis' | 'recommendations'
  followUpQuestions: string[]
  severity: 'low' | 'medium' | 'high'
} {
  const responseLower = response.toLowerCase()
  const userMessageLower = userMessage.toLowerCase()
  
  // Determine emotion
  let emotion: 'friendly' | 'concerned' | 'serious' | 'thinking' = 'friendly'
  
  const emergencyKeywords = ['emergency', 'urgent', 'immediately', 'call 911', 'ambulance', 'life-threatening']
  const seriousKeywords = ['serious', 'dangerous', 'severe', 'critical', 'worrying']
  const concernedKeywords = ['concerned', 'worried', 'should see', 'recommend', 'symptoms', 'check']
  const thinkingKeywords = ['let me think', 'consider', 'assess', 'evaluate', 'analyze']
  
  if (emergencyKeywords.some(keyword => responseLower.includes(keyword))) {
    emotion = 'serious'
  } else if (seriousKeywords.some(keyword => responseLower.includes(keyword))) {
    emotion = 'serious'
  } else if (concernedKeywords.some(keyword => responseLower.includes(keyword))) {
    emotion = 'concerned'
  } else if (thinkingKeywords.some(keyword => responseLower.includes(keyword))) {
    emotion = 'thinking'
  }
  
  // Determine confidence level
  let confidence: 'low' | 'medium' | 'high' = 'medium'
  
  const lowConfidenceKeywords = ['need more information', 'could you tell me more', 'additional details', 'clarify', 'specific']
  const highConfidenceKeywords = ['based on your symptoms', 'this suggests', 'likely', 'appears to be', 'consistent with']
  
  if (lowConfidenceKeywords.some(keyword => responseLower.includes(keyword))) {
    confidence = 'low'
  } else if (highConfidenceKeywords.some(keyword => responseLower.includes(keyword))) {
    confidence = 'high'
  }
  
  // Determine consultation phase
  let consultationPhase: 'initial' | 'gathering_symptoms' | 'analysis' | 'diagnosis' | 'recommendations' = 'initial'
  
  const messageCount = history.length
  const hasSymptoms = /(pain|ache|fever|cough|headache|nausea|dizzy|tired|rash|swelling|bleeding)/i.test(userMessageLower)
  const hasQuestions = /\?/.test(response)
  const hasDiagnosis = /(likely|appears|suggests|consistent with|diagnosis)/i.test(responseLower)
  const hasRecommendations = /(recommend|suggest|advise|should|need to)/i.test(responseLower)
  const hasFollowUpQuestions = /(could you tell me|when did|how severe|where exactly|what makes)/i.test(responseLower)
  
  if (messageCount <= 1 && !hasSymptoms) {
    consultationPhase = 'initial'
  } else if (hasFollowUpQuestions || (hasQuestions && !hasDiagnosis)) {
    consultationPhase = 'gathering_symptoms'
  } else if (hasDiagnosis && !hasRecommendations) {
    consultationPhase = 'analysis'
  } else if (hasDiagnosis && hasRecommendations) {
    consultationPhase = 'diagnosis'
  } else if (hasRecommendations && !hasQuestions) {
    consultationPhase = 'recommendations'
  } else if (messageCount > 1 && hasSymptoms) {
    consultationPhase = 'gathering_symptoms'
  }
  
  // Extract follow-up questions
  const followUpQuestions: string[] = []
  const questionRegex = /([^.!?]+\?)/g
  const matches = response.match(questionRegex)
  if (matches) {
    followUpQuestions.push(...matches.map(q => q.trim()))
  }
  
  // Determine severity
  let severity: 'low' | 'medium' | 'high' = 'low'
  
  const highSeverityKeywords = ['emergency', 'urgent', 'severe', 'critical', 'life-threatening', 'immediately']
  const mediumSeverityKeywords = ['moderate', 'concerning', 'should see', 'recommend', 'check']
  
  if (highSeverityKeywords.some(keyword => responseLower.includes(keyword))) {
    severity = 'high'
  } else if (mediumSeverityKeywords.some(keyword => responseLower.includes(keyword))) {
    severity = 'medium'
  }
  
  return {
    emotion,
    confidence,
    consultationPhase,
    followUpQuestions,
    severity
  }
}

export async function POST(request: NextRequest) {
  try {
    const { message, history } = await request.json()

    if (!message) {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      )
    }

    // Check if message is medical-related or a general greeting
    const medicalKeywords = [
      'pain', 'symptom', 'fever', 'headache', 'cough', 'cold', 'flu',
      'stomach', 'nausea', 'vomit', 'diarrhea', 'constipation',
      'rash', 'itch', 'swelling', 'bruise', 'cut', 'burn',
      'dizzy', 'tired', 'fatigue', 'weak', 'numb', 'tingle',
      'chest', 'heart', 'breath', 'shortness', 'wheezing',
      'blood', 'bleeding', 'injury', 'accident', 'fall',
      'medicine', 'medication', 'pill', 'drug', 'treatment',
      'doctor', 'hospital', 'emergency', 'urgent', 'serious',
      'health', 'medical', 'condition', 'disease', 'infection',
      'feel', 'feeling', 'unwell', 'sick', 'ill', 'not well',
      'problem', 'issue', 'concern', 'worried', 'anxious',
      'sleep', 'eating', 'appetite', 'energy', 'mood'
    ]

    const greetingKeywords = [
      'hello', 'hi', 'hey', 'good morning', 'good afternoon', 'good evening',
      'how are you', 'how do you do', 'nice to meet you', 'greetings',
      'hello!', 'hi!', 'hey!', 'good morning!', 'good afternoon!', 'good evening!'
    ]

    const isGreeting = greetingKeywords.some(keyword => 
      message.toLowerCase().trim() === keyword || message.toLowerCase().includes(keyword)
    )

    const isMedicalRelated = medicalKeywords.some(keyword => 
      message.toLowerCase().includes(keyword)
    )

    // Allow greetings and medical topics, but redirect other non-medical topics
    if (!isMedicalRelated && !isGreeting && message.length > 10) {
      return NextResponse.json({
        response: "I understand you'd like to chat, but I'm specifically designed to help with medical concerns and health questions. Could you tell me about any symptoms you're experiencing or health questions you have? I'm here to provide medical guidance and support.",
        emotion: "friendly"
      })
    }

    // Prepare conversation history
    const conversationHistory = history?.slice(-10).map((msg: any) => ({
      role: msg.sender === 'user' ? 'user' : 'assistant',
      content: msg.text
    })) || []
    
    // Log conversation context for debugging
    console.log('=== DEBUG INFO ===');
    console.log('Message:', message);
    console.log('History length:', conversationHistory.length);
    console.log('Full history:', JSON.stringify(conversationHistory, null, 2));
    console.log('Is greeting:', isGreeting);
    console.log('Is medical related:', isMedicalRelated);
    console.log('==================');

    let response: string;
    
    try {
      const completion = await openai.chat.completions.create({
        model: "gpt-3.5-turbo", // Use a more accessible model
        messages: [
          { role: "system", content: MEDICAL_SYSTEM_PROMPT },
          ...conversationHistory,
          { role: "user", content: message }
        ],
        max_tokens: 800,
        temperature: 0.7,
      })

      response = completion.choices[0]?.message?.content || "I'm sorry, I'm having trouble processing your request right now."
    } catch (error) {
      console.error('OpenAI API error:', error);
      
      // Enhanced fallback responses that consider conversation context
      const messageCount = conversationHistory.length;
      const lastMessage = conversationHistory[conversationHistory.length - 1];
      
      if (isGreeting) {
        response = "Hello! I'm Dr. AI, your virtual medical assistant. How can I help you today? Please feel free to share any health concerns or symptoms you're experiencing.";
      } else if (isMedicalRelated) {
        // Provide more specific follow-up questions based on the symptom
        const symptomKeywords = {
          'headache': "I understand you're experiencing a headache. To help me assess this properly, could you tell me:\n1. Where exactly is the pain located?\n2. When did it start?\n3. How severe is it on a scale of 1-10?\n4. Are there any other symptoms like nausea or sensitivity to light?",
          'fever': "I see you have a fever. To help me understand better:\n1. What's your temperature?\n2. When did the fever start?\n3. Are you experiencing any other symptoms like chills, body aches, or fatigue?\n4. Have you been around anyone who's sick recently?",
          'pain': "I understand you're in pain. To help me assess this:\n1. Where exactly is the pain located?\n2. When did it start?\n3. What makes it better or worse?\n4. How would you describe the pain (sharp, dull, throbbing, etc.)?",
          'tired': "I understand you're feeling tired. To help me assess this:\n1. How long have you been feeling this way?\n2. Is it affecting your daily activities?\n3. Are you getting enough sleep?\n4. Are there any other symptoms like weakness or difficulty concentrating?",
          'nausea': "I understand you're feeling nauseous. To help me assess this:\n1. When did this start?\n2. Are you experiencing any vomiting?\n3. Have you eaten anything unusual recently?\n4. Are there any other symptoms like fever or abdominal pain?"
        };
        
        // Find the most relevant symptom keyword
        const foundSymptom = Object.keys(symptomKeywords).find(keyword => 
          message.toLowerCase().includes(keyword)
        );
        
        if (foundSymptom && foundSymptom in symptomKeywords) {
          response = symptomKeywords[foundSymptom as keyof typeof symptomKeywords];
        } else {
          response = "I understand you're experiencing some symptoms. To help you better, could you tell me more about:\n1. When these symptoms started\n2. How severe they are (on a scale of 1-10)\n3. What makes them better or worse\n4. Any other symptoms you're experiencing";
        }
      } else if (messageCount > 0 && lastMessage?.role === 'assistant') {
        // Check if the last message was a greeting
        const lastMessageContent = lastMessage.content.toLowerCase();
        const wasLastMessageGreeting = greetingKeywords.some(keyword => 
          lastMessageContent.includes(keyword)
        );
        
        if (wasLastMessageGreeting) {
          response = "I'm here to help with your health concerns. Could you describe any symptoms you're experiencing or health questions you have?";
        } else {
          response = "Thank you for that information. To continue our assessment, could you please provide more details about your symptoms? This will help me give you better guidance.";
        }
      } else {
        response = "I'm here to help with your health concerns. Could you describe any symptoms you're experiencing or health questions you have?";
      }
    }

    // Enhanced analysis of the response
    const analysis = analyzeResponse(response, message, conversationHistory)
    
    return NextResponse.json({
      response,
      emotion: analysis.emotion,
      confidence: analysis.confidence,
      consultationPhase: analysis.consultationPhase,
      followUpQuestions: analysis.followUpQuestions,
      severity: analysis.severity
    })

  } catch (error) {
    console.error('Chat API error:', error)
    return NextResponse.json(
      { 
        response: "I'm sorry, I'm experiencing technical difficulties right now. Please try again in a moment.",
        emotion: "concerned"
      },
      { status: 500 }
    )
  }
}
