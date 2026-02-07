import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { SensorPod, Alert, EcosystemScore, TreePersona, ChatMessage, IndigenousTerm } from '../types'

// Simulated sensor pods
const initialSensorPods: SensorPod[] = [
  {
    id: 'pod-a12',
    name: 'POD A-12',
    location: { x: 25, y: 35, elevation: 38 },
    zone: 'forest',
    sensors: {
      temperature: 18,
      humidity: 72,
      soilMoisture: 34,
      co2: 412,
      airQuality: 95,
    },
    status: 'optimal',
    lastUpdated: new Date(),
  },
  {
    id: 'pod-b04',
    name: 'POD B-04',
    location: { x: 60, y: 45, elevation: 42 },
    zone: 'canopy',
    sensors: {
      temperature: 24,
      humidity: 82,
      soilMoisture: 28,
      co2: 418,
      airQuality: 88,
    },
    status: 'warning',
    lastUpdated: new Date(),
  },
  {
    id: 'pod-c07',
    name: 'POD C-07',
    location: { x: 30, y: 60, elevation: 15 },
    zone: 'lake',
    sensors: {
      temperature: 16,
      humidity: 95,
      soilMoisture: 85,
      co2: 390,
      airQuality: 98,
      dissolvedOxygen: 9.2,
      turbidity: 1.2,
      waterTemp: 18,
    },
    status: 'optimal',
    lastUpdated: new Date(),
  },
  {
    id: 'pod-d01',
    name: 'POD D-01',
    location: { x: 75, y: 25, elevation: 52 },
    zone: 'meadow',
    sensors: {
      temperature: 22,
      humidity: 45,
      soilMoisture: 15,
      co2: 405,
      airQuality: 92,
    },
    status: 'alert',
    lastUpdated: new Date(),
  },
]

// Tree personas
const treePersonas: TreePersona[] = [
  {
    id: 'douglas-fir',
    name: 'Old Douglas',
    species: 'Douglas Fir',
    indigenousName: 'pəlálitut',
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuANJNJKXPXaJG-v1IKKSNnLcObYpDAZSPVFZEVc-z1R5Gdaid4pKs5K4wmm2fvD-cFcc0fsw7bgmviTH9RkMEe8gPmh7SHIFGmOhl2Mu8QI3XrJLs5xIHuX__d_Y1i6Gka2LuicQPB7I95u502ZrZg5_EkHjxkhPf3Wl7HhvKUoKXZfbVMeieo-JzzKAIzZZ_mTEKye2y3koLRdDCqfrNjA4OKj_7gPn8-HyFdQTmaRu4CBftEcL76FUY_-8jfNKOQvdip872dtvCE',
    avatarUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDsKmv0FBWwUSD_dv7xZojlzFfrtCCy6ijhSDUIWpnUp-RZgGq5Q4G_t5qCP-MM20XPzuA8tBx3D0uE--AhMivurZWBh59fC-fHMxRonlTgTR7DdAf2mnqfvaCTudIbv29MdYFT14IbZ8UglVJoJxpYGKBBPHgNOACRsv4gY-0igcLj-Yjs0rPhcmQ0MjzjT6XG-CKL5jY26GBMBbmMEpHvSA-VvdkVLB9vP1uONODUwInDKOtPfx07j4TT147D9QFM2BMlFaEtAVI',
    personality: 'Wise, patient, and deeply connected to the forest community. Speaks with gravitas about the interconnected nature of all living things.',
    linkedSensors: ['pod-a12', 'pod-b04'],
    wisdom: [
      'The forest does not belong to us; we belong to the forest.',
      'Listen to the wind, for it carries the voices of the ancestors.',
      'My roots reach deep, connecting me to memories older than human words.',
    ],
    greeting: 'Greetings, traveler. The wind whispers through my needles today. The forest breathes slowly.',
  },
  {
    id: 'cedar-mother',
    name: 'Cedar Mother',
    species: 'Western Red Cedar',
    indigenousName: 'x̌pey̓',
    imageUrl: 'https://images.unsplash.com/photo-1542273917363-3b1817f69a2d?w=400',
    avatarUrl: 'https://images.unsplash.com/photo-1542273917363-3b1817f69a2d?w=100',
    personality: 'Nurturing, protective, and generous. Known as the "Tree of Life" for the many gifts she provides.',
    linkedSensors: ['pod-c07'],
    wisdom: [
      'I give my bark for baskets, my wood for canoes, my roots for weaving.',
      'Water is life, and I stand as guardian at its edge.',
      'Every drop of rain is a blessing I share with my children.',
    ],
    greeting: 'Welcome, little one. Come rest beneath my branches. The lake sings today.',
  },
  {
    id: 'maple-elder',
    name: 'Maple Elder',
    species: 'Bigleaf Maple',
    indigenousName: 'qʷəlálʔ',
    imageUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100',
    personality: 'Joyful, adaptive, and community-oriented. Hosts countless moss gardens and provides shelter for many creatures.',
    linkedSensors: ['pod-d01'],
    wisdom: [
      'Change is the only constant. I shed my leaves to embrace the new.',
      'My branches are home to hundreds—moss, lichen, birds, and memories.',
      'Sweetness comes to those who wait for spring.',
    ],
    greeting: 'Ah, a visitor! The meadow winds brought news of your coming. How can this old maple help you today?',
  },
]

// Indigenous terms dictionary
const indigenousTerms: Record<string, IndigenousTerm> = {
  'sqigwəc': {
    term: 'sqigwəc',
    pronunciation: 'skwig-wuts',
    meaning: 'Deer (Black-tailed deer)',
    language: 'Lushootseed',
  },
  'x̌pey̓': {
    term: 'x̌pey̓',
    pronunciation: 'khpay',
    meaning: 'Western Red Cedar',
    language: 'Lushootseed',
  },
  'pəlálitut': {
    term: 'pəlálitut',
    pronunciation: 'puh-LAH-li-toot',
    meaning: 'Douglas Fir',
    language: 'Lushootseed',
  },
  'qʷəlálʔ': {
    term: 'qʷəlálʔ',
    pronunciation: 'kwuh-LAHL',
    meaning: 'Bigleaf Maple',
    language: 'Lushootseed',
  },
  'st̓əɬikʷ': {
    term: 'st̓əɬikʷ',
    pronunciation: 'stuh-LHEEKW',
    meaning: 'River/Stream',
    language: 'Lushootseed',
  },
}

interface SimulationState {
  sensorPods: SensorPod[]
  alerts: Alert[]
  ecosystemScore: EcosystemScore
  treePersonas: TreePersona[]
  chatMessages: Record<string, ChatMessage[]>
  selectedPodId: string | null
  isSimulating: boolean
  loraStatus: 'online' | 'offline' | 'connecting'
  
  // Actions
  updateSensorData: () => void
  startSimulation: () => void
  stopSimulation: () => void
  selectPod: (podId: string | null) => void
  acknowledgeAlert: (alertId: string) => void
  addChatMessage: (personaId: string, message: Omit<ChatMessage, 'id' | 'timestamp'>) => void
  getPersona: (personaId: string) => TreePersona | undefined
  getIndigenousTerm: (term: string) => IndigenousTerm | undefined
  getSensorDataForPersona: (personaId: string) => Partial<SensorPod['sensors']>
}

let simulationInterval: ReturnType<typeof setInterval> | null = null

export const useSimulationStore = create<SimulationState>()(
  persist(
    (set, get) => ({
      sensorPods: initialSensorPods,
      alerts: [
        {
          id: 'alert-1',
          type: 'fire',
          severity: 'moderate',
          title: 'Fire Risk: Moderate',
          description: 'Fine fuel moisture at 8%. FWI Index is rising.',
          sensorId: 'pod-d01',
          timestamp: new Date(),
          acknowledged: false,
        },
        {
          id: 'alert-2',
          type: 'moisture',
          severity: 'low',
          title: 'Low Moisture',
          description: 'Sensor cluster 4A reports < 30% saturation.',
          sensorId: 'pod-d01',
          timestamp: new Date(),
          acknowledged: false,
        },
      ],
      ecosystemScore: {
        overall: 94,
        trend: 'up',
        trendPercentage: 1,
        breakdown: {
          forest: 96,
          water: 98,
          air: 95,
          soil: 87,
        },
      },
      treePersonas,
      chatMessages: {},
      selectedPodId: null,
      isSimulating: false,
      loraStatus: 'online',

      updateSensorData: () => {
        set((state) => {
          const newPods = state.sensorPods.map((pod) => {
            // Add random fluctuations
            const fluctuate = (value: number, range: number, min: number, max: number) => {
              const change = (Math.random() - 0.5) * range
              return Math.max(min, Math.min(max, value + change))
            }

            const newSensors = {
              ...pod.sensors,
              temperature: fluctuate(pod.sensors.temperature, 2, 10, 35),
              humidity: fluctuate(pod.sensors.humidity, 5, 20, 100),
              soilMoisture: fluctuate(pod.sensors.soilMoisture, 3, 5, 95),
              co2: fluctuate(pod.sensors.co2, 10, 350, 500),
              airQuality: fluctuate(pod.sensors.airQuality, 2, 70, 100),
            }

            if (pod.sensors.dissolvedOxygen !== undefined) {
              newSensors.dissolvedOxygen = fluctuate(pod.sensors.dissolvedOxygen, 0.5, 6, 12)
            }
            if (pod.sensors.turbidity !== undefined) {
              newSensors.turbidity = fluctuate(pod.sensors.turbidity, 0.2, 0.5, 5)
            }
            if (pod.sensors.waterTemp !== undefined) {
              newSensors.waterTemp = fluctuate(pod.sensors.waterTemp, 1, 10, 25)
            }

            // Determine status based on thresholds
            let status: SensorPod['status'] = 'optimal'
            if (newSensors.soilMoisture < 20 || newSensors.temperature > 30 || newSensors.airQuality < 80) {
              status = 'warning'
            }
            if (newSensors.soilMoisture < 10 || newSensors.temperature > 35 || newSensors.airQuality < 70) {
              status = 'alert'
            }

            return {
              ...pod,
              sensors: newSensors,
              status,
              lastUpdated: new Date(),
            }
          })

          // Calculate new ecosystem score
          const avgSoilMoisture = newPods.reduce((acc, p) => acc + p.sensors.soilMoisture, 0) / newPods.length
          const avgAirQuality = newPods.reduce((acc, p) => acc + p.sensors.airQuality, 0) / newPods.length
          const avgHumidity = newPods.reduce((acc, p) => acc + p.sensors.humidity, 0) / newPods.length
          
          const forestScore = Math.round((avgAirQuality + avgHumidity) / 2)
          const waterScore = newPods.find(p => p.zone === 'lake')?.sensors.dissolvedOxygen 
            ? Math.round((newPods.find(p => p.zone === 'lake')!.sensors.dissolvedOxygen! / 12) * 100)
            : 95
          const airScore = Math.round(avgAirQuality)
          const soilScore = Math.round(avgSoilMoisture * 1.5)
          
          const overall = Math.round((forestScore + waterScore + airScore + soilScore) / 4)
          const prevOverall = state.ecosystemScore.overall
          
          return {
            sensorPods: newPods,
            ecosystemScore: {
              overall,
              trend: overall > prevOverall ? 'up' : overall < prevOverall ? 'down' : 'stable',
              trendPercentage: Math.abs(overall - prevOverall),
              breakdown: {
                forest: Math.min(100, forestScore),
                water: Math.min(100, waterScore),
                air: Math.min(100, airScore),
                soil: Math.min(100, soilScore),
              },
            },
          }
        })
      },

      startSimulation: () => {
        if (simulationInterval) return
        set({ isSimulating: true })
        simulationInterval = setInterval(() => {
          get().updateSensorData()
        }, 5000) // Update every 5 seconds
      },

      stopSimulation: () => {
        if (simulationInterval) {
          clearInterval(simulationInterval)
          simulationInterval = null
        }
        set({ isSimulating: false })
      },

      selectPod: (podId) => set({ selectedPodId: podId }),

      acknowledgeAlert: (alertId) => {
        set((state) => ({
          alerts: state.alerts.map((alert) =>
            alert.id === alertId ? { ...alert, acknowledged: true } : alert
          ),
        }))
      },

      addChatMessage: (personaId, message) => {
        set((state) => ({
          chatMessages: {
            ...state.chatMessages,
            [personaId]: [
              ...(state.chatMessages[personaId] || []),
              {
                ...message,
                id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                timestamp: new Date(),
                personaId,
              },
            ],
          },
        }))
      },

      getPersona: (personaId) => {
        return get().treePersonas.find((p) => p.id === personaId)
      },

      getIndigenousTerm: (term) => {
        return indigenousTerms[term]
      },

      getSensorDataForPersona: (personaId) => {
        const persona = get().treePersonas.find((p) => p.id === personaId)
        if (!persona) return {}

        const linkedPods = get().sensorPods.filter((pod) =>
          persona.linkedSensors.includes(pod.id)
        )

        if (linkedPods.length === 0) return {}

        // Average the sensor data from all linked pods
        const avgSensors: Partial<SensorPod['sensors']> = {}
        const sensorKeys = Object.keys(linkedPods[0].sensors) as (keyof SensorPod['sensors'])[]

        sensorKeys.forEach((key) => {
          const values = linkedPods
            .map((pod) => pod.sensors[key])
            .filter((v): v is number => v !== undefined)
          if (values.length > 0) {
            avgSensors[key] = Math.round((values.reduce((a, b) => a + b, 0) / values.length) * 10) / 10
          }
        })

        return avgSensors
      },
    }),
    {
      name: 'biome-simulation',
      partialize: (state) => ({
        chatMessages: state.chatMessages,
        alerts: state.alerts,
      }),
    }
  )
)