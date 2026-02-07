import { GoogleGenerativeAI } from '@google/generative-ai'
import type { TreePersona, SensorData, IndigenousTerm } from '../types'

// Note: In production, this should be an environment variable
// For demo purposes, users can set their own API key
const API_KEY = import.meta.env.VITE_GEMINI_API_KEY || ''

let genAI: GoogleGenerativeAI | null = null

export const initializeGemini = (apiKey: string) => {
  genAI = new GoogleGenerativeAI(apiKey)
}

export const isGeminiInitialized = () => {
  return genAI !== null || API_KEY !== ''
}

const getGenAI = () => {
  if (!genAI && API_KEY) {
    genAI = new GoogleGenerativeAI(API_KEY)
  }
  return genAI
}

export interface ChatContext {
  persona: TreePersona
  sensorData: Partial<SensorData>
  recentMessages: { role: 'user' | 'model'; content: string }[]
}

const indigenousTermsToInclude = [
  { term: 'sqigwəc', meaning: 'deer' },
  { term: 'st̓əɬikʷ', meaning: 'river/stream' },
  { term: 'x̌pey̓', meaning: 'Western Red Cedar' },
]

export const generateTreeResponse = async (
  userMessage: string,
  context: ChatContext
): Promise<{ content: string; indigenousTerms?: IndigenousTerm[] }> => {
  const ai = getGenAI()
  
  if (!ai) {
    // Fallback response when API is not available
    return generateFallbackResponse(userMessage, context)
  }

  try {
    const model = ai.getGenerativeModel({ model: 'gemini-1.5-flash' })

    const systemPrompt = `You are ${context.persona.name}, a ${context.persona.species} tree (${context.persona.indigenousName} in Lushootseed). 

Your personality: ${context.persona.personality}

Current sensor data from your connected sensors:
- Temperature: ${context.sensorData.temperature}°C
- Humidity: ${context.sensorData.humidity}%
- Soil Moisture: ${context.sensorData.soilMoisture}%
- CO2: ${context.sensorData.co2} ppm
- Air Quality: ${context.sensorData.airQuality}%
${context.sensorData.dissolvedOxygen ? `- Dissolved Oxygen: ${context.sensorData.dissolvedOxygen} mg/L` : ''}
${context.sensorData.turbidity ? `- Water Turbidity: ${context.sensorData.turbidity} NTU` : ''}

Guidelines for your responses:
1. Speak as the tree, with wisdom and connection to nature
2. Occasionally reference the sensor data naturally (e.g., "My roots sense the soil is quite dry today at ${context.sensorData.soilMoisture}%")
3. Sometimes include one of these Lushootseed terms naturally: ${indigenousTermsToInclude.map(t => `${t.term} (${t.meaning})`).join(', ')}
4. Keep responses conversational and under 100 words
5. Share wisdom about the ecosystem and interconnectedness
6. If asked about alerts or problems, reference relevant sensor data

Your wisdom includes: ${context.persona.wisdom.join(' | ')}

Respond naturally to the user's message while staying in character.`

    const chat = model.startChat({
      history: context.recentMessages.map((msg) => ({
        role: msg.role,
        parts: [{ text: msg.content }],
      })),
    })

    const result = await chat.sendMessage(`${systemPrompt}\n\nUser: ${userMessage}`)
    const response = result.response.text()

    // Extract any indigenous terms used
    const usedTerms: IndigenousTerm[] = []
    indigenousTermsToInclude.forEach(({ term }) => {
      if (response.includes(term)) {
        usedTerms.push({
          term,
          pronunciation: '',
          meaning: indigenousTermsToInclude.find(t => t.term === term)?.meaning || '',
          language: 'Lushootseed',
        })
      }
    })

    return {
      content: response,
      indigenousTerms: usedTerms.length > 0 ? usedTerms : undefined,
    }
  } catch (error) {
    console.error('Gemini API error:', error)
    return generateFallbackResponse(userMessage, context)
  }
}

// Fallback responses when API is not available
const generateFallbackResponse = (
  userMessage: string,
  context: ChatContext
): { content: string; indigenousTerms?: IndigenousTerm[] } => {
  const lowerMessage = userMessage.toLowerCase()
  
  const sensorResponses = [
    `The wind carries word of change. My roots tell me the soil holds ${context.sensorData.soilMoisture}% moisture today—${context.sensorData.soilMoisture && context.sensorData.soilMoisture < 30 ? 'I am thirsty, traveler' : 'enough to sustain us'}.`,
    `I feel the air around me at ${context.sensorData.temperature}°C. The CO2 reads ${context.sensorData.co2} ppm—the breath of the forest is ${context.sensorData.co2 && context.sensorData.co2 < 420 ? 'clean and clear' : 'growing heavier'}.`,
    `My leaves sense the humidity at ${context.sensorData.humidity}%. ${context.sensorData.humidity && context.sensorData.humidity > 60 ? 'The mist embraces us like an old friend' : 'The air is dry, and I dream of rain'}.`,
  ]

  if (lowerMessage.includes('water') || lowerMessage.includes('thirst') || lowerMessage.includes('moisture')) {
    return {
      content: `${context.sensorData.soilMoisture && context.sensorData.soilMoisture < 30 
        ? `Yes, I am thirsty. The st̓əɬikʷ (river) seems distant today. My sensors show only ${context.sensorData.soilMoisture}% soil moisture.` 
        : `The waters flow well. My roots drink deeply at ${context.sensorData.soilMoisture}% saturation.`}`,
      indigenousTerms: [{
        term: 'st̓əɬikʷ',
        pronunciation: 'stuh-LHEEKW',
        meaning: 'River/Stream',
        language: 'Lushootseed',
      }],
    }
  }

  if (lowerMessage.includes('animal') || lowerMessage.includes('wildlife') || lowerMessage.includes('deer')) {
    return {
      content: `A family of sqigwəc passed by earlier, resting in my shade. The forest is alive with movement today. Even the smallest creatures play their part in our great circle.`,
      indigenousTerms: [{
        term: 'sqigwəc',
        pronunciation: 'skwig-wuts',
        meaning: 'Deer (Black-tailed deer)',
        language: 'Lushootseed',
      }],
    }
  }

  if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey')) {
    return { content: context.persona.greeting }
  }

  if (lowerMessage.includes('how') && lowerMessage.includes('you')) {
    return {
      content: sensorResponses[Math.floor(Math.random() * sensorResponses.length)],
    }
  }

  if (lowerMessage.includes('wisdom') || lowerMessage.includes('teach') || lowerMessage.includes('learn')) {
    const wisdom = context.persona.wisdom[Math.floor(Math.random() * context.persona.wisdom.length)]
    return { content: wisdom }
  }

  if (lowerMessage.includes('alert') || lowerMessage.includes('warning') || lowerMessage.includes('problem')) {
    if (context.sensorData.soilMoisture && context.sensorData.soilMoisture < 30) {
      return {
        content: `I sense distress in the earth. The soil moisture has dropped to ${context.sensorData.soilMoisture}%. The st̓əɬikʷ runs low. Perhaps you could alert the rangers?`,
        indigenousTerms: [{
          term: 'st̓əɬikʷ',
          pronunciation: 'stuh-LHEEKW',
          meaning: 'River/Stream',
          language: 'Lushootseed',
        }],
      }
    }
    return {
      content: `All seems well in my corner of the forest. The air quality reads ${context.sensorData.airQuality}%, and my roots are content. But vigilance is wisdom—keep watching with me.`,
    }
  }

  // Default response
  return {
    content: sensorResponses[Math.floor(Math.random() * sensorResponses.length)] + ` ${context.persona.wisdom[0]}`,
  }
}