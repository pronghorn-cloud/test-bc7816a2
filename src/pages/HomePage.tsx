import { useNavigate } from 'react-router-dom'
import { useSimulationStore } from '../stores/simulationStore'
import Icon from '../components/Icon'

export default function HomePage() {
  const navigate = useNavigate()
  const { ecosystemScore, alerts, sensorPods, treePersonas } = useSimulationStore()
  
  const activeAlerts = alerts.filter(a => !a.acknowledged)
  const forestPods = sensorPods.filter(p => p.zone === 'forest' || p.zone === 'canopy')
  const lakePods = sensorPods.filter(p => p.zone === 'lake')
  
  // Get average readings
  const avgAirQuality = Math.round(forestPods.reduce((acc, p) => acc + p.sensors.airQuality, 0) / forestPods.length)
  const avgCO2 = Math.round(forestPods.reduce((acc, p) => acc + p.sensors.co2, 0) / forestPods.length)
  const avgSoilMoisture = Math.round(sensorPods.reduce((acc, p) => acc + p.sensors.soilMoisture, 0) / sensorPods.length)
  const avgTemp = Math.round(sensorPods.reduce((acc, p) => acc + p.sensors.temperature, 0) / sensorPods.length)
  const avgHumidity = Math.round(sensorPods.reduce((acc, p) => acc + p.sensors.humidity, 0) / sensorPods.length)
  
  const lakeSensors = lakePods[0]?.sensors
  
  // Determine fire risk based on humidity and soil moisture
  const fireRisk = avgHumidity < 40 && avgSoilMoisture < 30 ? 'High' : avgHumidity < 60 ? 'Moderate' : 'Low'
  const fireRiskPercent = fireRisk === 'High' ? 75 : fireRisk === 'Moderate' ? 45 : 20
  
  // Featured persona (rotate daily based on date)
  const todayPersona = treePersonas[new Date().getDate() % treePersonas.length]

  return (
    <div className="flex flex-col max-w-lg mx-auto w-full">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-background-dark/90 backdrop-blur-xl border-b border-white/5">
        <div className="flex items-center px-4 h-16 justify-between">
          <button className="text-white/80 hover:text-white flex size-10 shrink-0 items-center justify-center rounded-full hover:bg-white/5 transition-colors">
            <Icon name="menu" />
          </button>
          <div className="flex flex-col items-center">
            <h2 className="text-white text-lg font-bold leading-none tracking-tight">Biome</h2>
          </div>
          <button className="flex size-10 items-center justify-center rounded-full hover:bg-white/5 transition-colors relative text-white/80 hover:text-white">
            <Icon name="notifications" />
            {activeAlerts.length > 0 && (
              <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-danger rounded-full border-2 border-background-dark shadow-[0_0_8px_rgba(255,77,77,0.6)]"></span>
            )}
          </button>
        </div>
      </div>

      <main className="px-4 pb-4 space-y-6">
        {/* Ecosystem Score Card */}
        <section className="pt-6">
          <h2 className="text-white text-2xl font-bold leading-tight mb-4 flex items-center gap-2">
            Property Health
          </h2>
          <div className="bg-surface-dark-highlight rounded-2xl p-6 relative overflow-hidden shadow-2xl shadow-black/40 border border-white/5">
            <div className="absolute -right-12 -top-12 w-48 h-48 bg-primary/20 rounded-full blur-[60px] pointer-events-none"></div>
            <div className="flex items-center justify-between gap-6 relative z-10">
              <div className="flex flex-col gap-2">
                <p className="text-primary font-bold uppercase tracking-widest text-xs">Ecosystem Score</p>
                <div className="flex items-baseline gap-2">
                  <h3 className="text-white text-6xl font-bold tracking-tighter">{ecosystemScore.overall}</h3>
                  <span className="text-white/40 text-xl font-medium">/100</span>
                </div>
                <div className="flex items-center gap-1.5 mt-1 bg-white/5 w-fit px-2 py-1 rounded-lg border border-white/5">
                  <Icon 
                    name={ecosystemScore.trend === 'up' ? 'trending_up' : ecosystemScore.trend === 'down' ? 'trending_down' : 'trending_flat'} 
                    className={`text-sm ${ecosystemScore.trend === 'up' ? 'text-primary' : ecosystemScore.trend === 'down' ? 'text-danger' : 'text-white/50'}`}
                  />
                  <span className="text-white/70 text-xs font-medium">
                    {ecosystemScore.trend === 'stable' ? 'Stable' : `${ecosystemScore.trend === 'up' ? '+' : '-'}${ecosystemScore.trendPercentage}%`}
                  </span>
                </div>
              </div>
              <div className="relative size-28 shrink-0">
                <svg className="size-full -rotate-90" viewBox="0 0 36 36">
                  <path
                    className="text-black/20"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                  />
                  <path
                    className="text-primary drop-shadow-[0_0_12px_rgba(17,212,82,0.6)]"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="currentColor"
                    strokeDasharray={`${ecosystemScore.overall}, 100`}
                    strokeLinecap="round"
                    strokeWidth="2.5"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <Icon name="spa" className="text-primary text-3xl drop-shadow-lg" filled />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Active Alerts */}
        {activeAlerts.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-white text-lg font-bold">Active Alerts</h3>
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-warning opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-warning"></span>
              </span>
            </div>
            <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2">
              {activeAlerts.map((alert) => (
                <div
                  key={alert.id}
                  className={`min-w-[280px] bg-gradient-to-br rounded-2xl p-4 flex items-start gap-4 shadow-lg ${
                    alert.type === 'fire' 
                      ? 'from-orange-900/30 to-surface-dark border border-orange-500/30 shadow-orange-900/10' 
                      : 'from-blue-900/30 to-surface-dark border border-blue-500/30'
                  }`}
                >
                  <div className={`p-3 rounded-xl shrink-0 border ${
                    alert.type === 'fire' 
                      ? 'bg-orange-500/20 text-orange-500 border-orange-500/20' 
                      : 'bg-blue-500/20 text-blue-400 border-blue-500/20'
                  }`}>
                    <Icon 
                      name={alert.type === 'fire' ? 'local_fire_department' : 'water_drop'} 
                      filled 
                    />
                  </div>
                  <div>
                    <h4 className={`font-bold mb-1 text-base ${
                      alert.type === 'fire' ? 'text-orange-100' : 'text-blue-100'
                    }`}>
                      {alert.title}
                    </h4>
                    <p className={`text-xs leading-relaxed font-medium ${
                      alert.type === 'fire' ? 'text-orange-200/60' : 'text-blue-200/60'
                    }`}>
                      {alert.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Forest Vitality */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <span className="bg-surface-dark-highlight text-primary p-2 rounded-lg border border-white/5">
                <Icon name="forest" className="text-[20px]" />
              </span>
              <h3 className="text-white text-lg font-bold">Forest Vitality</h3>
            </div>
            <button 
              onClick={() => navigate('/data')}
              className="text-white/40 hover:text-primary transition-colors text-xs font-bold uppercase tracking-wider"
            >
              Details
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {/* Air Quality */}
            <div className="bg-surface-dark rounded-2xl p-4 border border-white/5 flex flex-col justify-between aspect-[4/3] relative overflow-hidden group hover:border-white/10 transition-colors">
              <div className="absolute right-0 top-0 p-3 opacity-20 group-hover:opacity-40 transition-opacity">
                <Icon name="air" className="text-4xl" />
              </div>
              <div className="flex items-start justify-between z-10">
                <span className="text-white/60 text-xs font-bold uppercase tracking-wider">Air Quality</span>
              </div>
              <div className="z-10">
                <div className="flex items-baseline gap-1">
                  <p className="text-white text-2xl font-bold tracking-tight">{avgCO2}</p>
                  <span className="text-white/50 text-xs">ppm</span>
                </div>
                <div className="flex justify-between items-center mt-2">
                  <p className={`text-xs font-bold px-2 py-0.5 rounded ${
                    avgCO2 < 450 ? 'text-primary bg-primary/10' : 'text-warning bg-warning/10'
                  }`}>
                    CO₂ {avgCO2 < 450 ? 'Normal' : 'Elevated'}
                  </p>
                  <p className="text-white/40 text-[10px] font-mono">AQI: {avgAirQuality}</p>
                </div>
              </div>
            </div>

            {/* Fire Status */}
            <div className="bg-surface-dark rounded-2xl p-4 border border-white/5 flex flex-col justify-between aspect-[4/3] relative overflow-hidden group hover:border-orange-500/30 transition-colors">
              <div className="absolute right-0 top-0 p-3 opacity-20 text-orange-500 group-hover:opacity-40 transition-opacity">
                <Icon name="warning" className="text-4xl" />
              </div>
              <div className="flex items-start justify-between z-10">
                <span className="text-white/60 text-xs font-bold uppercase tracking-wider">Fire Status</span>
              </div>
              <div className="z-10">
                <p className={`text-2xl font-bold tracking-tight ${
                  fireRisk === 'High' ? 'text-danger' : fireRisk === 'Moderate' ? 'text-orange-400' : 'text-primary'
                }`}>
                  {fireRisk}
                </p>
                <div className="w-full bg-white/10 h-1.5 rounded-full mt-3 overflow-hidden">
                  <div 
                    className={`h-full rounded-full transition-all duration-1000 ${
                      fireRisk === 'High' ? 'bg-danger' : fireRisk === 'Moderate' ? 'bg-orange-500' : 'bg-primary'
                    }`}
                    style={{ width: `${fireRiskPercent}%` }}
                  ></div>
                </div>
              </div>
            </div>

            {/* Soil Moisture */}
            <div className="bg-surface-dark rounded-2xl p-4 border border-white/5 flex flex-col justify-between aspect-[4/3] group hover:border-white/10 transition-colors">
              <div className="flex items-start justify-between">
                <span className="text-white/60 text-xs font-bold uppercase tracking-wider">Soil H₂O</span>
                <Icon name="grass" className="text-white/20 text-[20px]" />
              </div>
              <div>
                <p className="text-white text-2xl font-bold tracking-tight">{avgSoilMoisture}%</p>
                <p className="text-white/40 text-xs font-medium mt-1">Avg Depth: 15cm</p>
              </div>
            </div>

            {/* Atmosphere */}
            <div className="bg-surface-dark rounded-2xl p-4 border border-white/5 flex flex-col justify-between aspect-[4/3] group hover:border-white/10 transition-colors">
              <div className="flex items-start justify-between">
                <span className="text-white/60 text-xs font-bold uppercase tracking-wider">Atmosphere</span>
                <Icon name="thermostat" className="text-white/20 text-[20px]" />
              </div>
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-white text-2xl font-bold tracking-tight">{avgTemp}°C</p>
                  <p className="text-secondary text-xs font-medium mt-1">{avgHumidity}% Hum</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Lake Health */}
        {lakeSensors && (
          <section>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className="bg-surface-dark-highlight text-blue-400 p-2 rounded-lg border border-white/5">
                  <Icon name="water" className="text-[20px]" />
                </span>
                <h3 className="text-white text-lg font-bold">Lake Health</h3>
              </div>
              <button className="text-white/40 hover:text-blue-400 transition-colors text-xs font-bold uppercase tracking-wider">
                Analysis
              </button>
            </div>
            <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2">
              <div className="min-w-[150px] flex-1 bg-surface-dark rounded-2xl p-4 border border-white/5 relative overflow-hidden">
                <p className="text-white/60 text-xs font-bold uppercase tracking-wider mb-2">Turbidity</p>
                <div className="flex items-baseline gap-1">
                  <p className="text-white text-2xl font-bold tracking-tight">{lakeSensors.turbidity?.toFixed(1)}</p>
                  <span className="text-white/40 text-sm">NTU</span>
                </div>
                <p className="text-primary text-xs font-bold mt-2 flex items-center gap-1">
                  <Icon name="check_circle" className="text-[14px]" />
                  {(lakeSensors.turbidity ?? 0) < 2 ? 'Clear' : 'Murky'}
                </p>
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-blue-500/20"></div>
              </div>
              <div className="min-w-[150px] flex-1 bg-surface-dark rounded-2xl p-4 border border-white/5">
                <p className="text-white/60 text-xs font-bold uppercase tracking-wider mb-2">Dissolved O₂</p>
                <div className="flex items-baseline gap-1">
                  <p className="text-white text-2xl font-bold tracking-tight">{lakeSensors.dissolvedOxygen?.toFixed(1)}</p>
                  <span className="text-white/40 text-sm">mg/L</span>
                </div>
                <div className="w-full bg-white/10 h-1.5 rounded-full mt-3 overflow-hidden">
                  <div 
                    className="bg-blue-400 h-full rounded-full transition-all duration-1000"
                    style={{ width: `${((lakeSensors.dissolvedOxygen ?? 0) / 12) * 100}%` }}
                  ></div>
                </div>
              </div>
              <div className="min-w-[150px] flex-1 bg-surface-dark rounded-2xl p-4 border border-white/5">
                <p className="text-white/60 text-xs font-bold uppercase tracking-wider mb-2">Temp</p>
                <p className="text-white text-2xl font-bold tracking-tight">{lakeSensors.waterTemp}°C</p>
                <p className="text-white/40 text-xs mt-2">Surface</p>
              </div>
            </div>
          </section>
        )}

        {/* Persona of the Day */}
        <section className="pb-6">
          <h3 className="text-white text-lg font-bold mb-4">Persona of the Day</h3>
          <div className="bg-gradient-to-br from-[#23482f] to-[#0f2016] p-0.5 rounded-[2rem] shadow-xl">
            <div className="bg-[#12251a] rounded-[1.9rem] p-6 flex flex-col gap-5 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>
              <div className="flex gap-5 relative z-10">
                <div className="size-20 rounded-2xl overflow-hidden shrink-0 border-2 border-white/10 shadow-lg">
                  <img
                    alt={todayPersona.name}
                    className="object-cover w-full h-full"
                    src={todayPersona.imageUrl}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="text-white text-xl font-bold tracking-tight">{todayPersona.name}</h4>
                    <span className="bg-primary text-surface-dark text-[10px] font-extrabold px-1.5 py-0.5 rounded uppercase">
                      AI Kin
                    </span>
                  </div>
                  <p className="text-white/70 text-sm leading-relaxed">{todayPersona.greeting.slice(0, 80)}...</p>
                </div>
              </div>
              <div className="bg-white/5 rounded-xl p-4 border border-white/5 relative z-10">
                <div className="flex gap-3">
                  <Icon name="format_quote" className="text-primary/60 rotate-180 text-xl shrink-0" />
                  <div>
                    <p className="text-white/90 text-sm italic font-serif leading-relaxed">
                      "{todayPersona.wisdom[0]}"
                    </p>
                    <p className="text-white/40 text-[10px] font-bold uppercase tracking-widest mt-2 text-right">
                      — {todayPersona.indigenousName}
                    </p>
                  </div>
                </div>
              </div>
              <button
                onClick={() => navigate(`/chat/${todayPersona.id}`)}
                className="w-full bg-primary hover:bg-green-400 active:scale-[0.98] text-surface-dark font-bold h-12 rounded-xl flex items-center justify-center gap-2 transition-all shadow-[0_0_20px_rgba(17,212,82,0.3)] z-10"
              >
                <Icon name="chat_bubble" filled />
                Commune with {todayPersona.name.split(' ')[0]}
              </button>
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}