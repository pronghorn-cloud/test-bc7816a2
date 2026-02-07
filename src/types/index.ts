export interface SensorData {
  temperature: number
  humidity: number
  soilMoisture: number
  co2: number
  airQuality: number
  dissolvedOxygen?: number
  turbidity?: number
  waterTemp?: number
}

export interface SensorPod {
  id: string
  name: string
  location: { x: number; y: number; elevation: number }
  zone: 'forest' | 'lake' | 'meadow' | 'canopy'
  sensors: SensorData
  status: 'optimal' | 'warning' | 'alert'
  lastUpdated: Date
}

export interface TreePersona {
  id: string
  name: string
  species: string
  indigenousName: string
  imageUrl: string
  avatarUrl: string
  personality: string
  linkedSensors: string[]
  wisdom: string[]
  greeting: string
}

export interface IndigenousTerm {
  term: string
  pronunciation: string
  meaning: string
  language: string
}

export interface ChatMessage {
  id: string
  personaId: string
  sender: 'user' | 'tree'
  content: string
  timestamp: Date
  sensorData?: Partial<SensorData>
  indigenousTerms?: IndigenousTerm[]
  isTyping?: boolean
}

export interface Alert {
  id: string
  type: 'fire' | 'moisture' | 'temperature' | 'air' | 'water'
  severity: 'low' | 'moderate' | 'high'
  title: string
  description: string
  sensorId: string
  timestamp: Date
  acknowledged: boolean
}

export interface EcosystemScore {
  overall: number
  trend: 'up' | 'down' | 'stable'
  trendPercentage: number
  breakdown: {
    forest: number
    water: number
    air: number
    soil: number
  }
}