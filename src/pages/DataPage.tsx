import { useSimulationStore } from '../stores/simulationStore'
import Icon from '../components/Icon'

export default function DataPage() {
  const { sensorPods, ecosystemScore } = useSimulationStore()

  return (
    <div className="flex flex-col max-w-lg mx-auto w-full px-4 pt-12 pb-4">
      <h1 className="text-2xl font-bold text-white mb-6">Analytics Dashboard</h1>

      {/* Score Breakdown */}
      <section className="mb-8">
        <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <Icon name="insights" className="text-primary" />
          Score Breakdown
        </h2>
        <div className="grid grid-cols-2 gap-3">
          {Object.entries(ecosystemScore.breakdown).map(([key, value]) => (
            <div key={key} className="bg-surface-dark rounded-xl p-4 border border-white/5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-white/60 text-xs font-bold uppercase tracking-wider capitalize">{key}</span>
                <span className="text-white font-bold">{value}%</span>
              </div>
              <div className="w-full bg-white/10 h-2 rounded-full overflow-hidden">
                <div 
                  className={`h-full rounded-full transition-all duration-1000 ${
                    value >= 90 ? 'bg-primary' : value >= 70 ? 'bg-warning' : 'bg-danger'
                  }`}
                  style={{ width: `${value}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Sensor Pods List */}
      <section>
        <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <Icon name="sensors" className="text-primary" />
          All Sensor Pods
        </h2>
        <div className="space-y-3">
          {sensorPods.map(pod => (
            <div 
              key={pod.id} 
              className={`bg-surface-dark rounded-xl p-4 border transition-colors ${
                pod.status === 'alert' ? 'border-warning/30' : pod.status === 'warning' ? 'border-orange-500/30' : 'border-white/5'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${
                    pod.status === 'optimal' ? 'bg-primary' : pod.status === 'warning' ? 'bg-orange-400' : 'bg-warning animate-pulse'
                  }`} />
                  <span className="text-white font-bold">{pod.name}</span>
                  <span className="text-white/40 text-xs px-2 py-0.5 bg-white/5 rounded capitalize">{pod.zone}</span>
                </div>
                <span className="text-white/40 text-xs">{pod.location.elevation}m</span>
              </div>
              <div className="grid grid-cols-4 gap-2 text-center">
                <div>
                  <p className="text-white/40 text-[10px] uppercase">Temp</p>
                  <p className="text-white font-mono">{Math.round(pod.sensors.temperature)}°C</p>
                </div>
                <div>
                  <p className="text-white/40 text-[10px] uppercase">Humidity</p>
                  <p className="text-white font-mono">{Math.round(pod.sensors.humidity)}%</p>
                </div>
                <div>
                  <p className="text-white/40 text-[10px] uppercase">Soil</p>
                  <p className={`font-mono ${pod.sensors.soilMoisture < 20 ? 'text-warning' : 'text-white'}`}>
                    {Math.round(pod.sensors.soilMoisture)}%
                  </p>
                </div>
                <div>
                  <p className="text-white/40 text-[10px] uppercase">CO₂</p>
                  <p className="text-white font-mono">{Math.round(pod.sensors.co2)}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}