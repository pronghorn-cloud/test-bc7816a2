import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSimulationStore } from '../stores/simulationStore'
import Icon from '../components/Icon'

export default function MapPage() {
  const navigate = useNavigate()
  const { sensorPods, selectedPodId, selectPod, treePersonas } = useSimulationStore()
  const [layers, setLayers] = useState({
    soil: true,
    hydrology: true,
    microclimate: false,
    plants: false,
    terrain: true,
  })

  const selectedPod = sensorPods.find(p => p.id === selectedPodId)

  const toggleLayer = (layer: keyof typeof layers) => {
    setLayers(prev => ({ ...prev, [layer]: !prev[layer] }))
  }

  return (
    <div className="h-screen w-full relative overflow-hidden">
      {/* 3D Map Background */}
      <div className="absolute inset-0 z-0 w-full h-full" style={{ 
        perspective: '800px',
        overflow: 'hidden',
        background: 'radial-gradient(circle at center, #102216 0%, #000000 100%)'
      }}>
        <div style={{
          transformStyle: 'preserve-3d',
          transform: 'rotateX(60deg) scale(2) translateY(-10%)',
          transformOrigin: 'center center',
          width: '100%',
          height: '100%',
          position: 'absolute',
        }}>
          {/* Satellite Image */}
          <div 
            className="absolute inset-0 w-[140%] h-[140%] -left-[20%] -top-[20%] bg-cover bg-center opacity-50 brightness-75 contrast-125 saturate-50"
            style={{
              backgroundImage: 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuA1eyPdlzPdgyZqD3AkhIH-f-XyQXVUhbe04nVsQzzpCBJ1YXvR7ooFDOks2K_Onn2BQ40HDU2SCf1DjeiYnqkx7_Mijq8z5UDZwZdn6k0BI7TBYn8B32IYrJTT2AI7GrETfmJRoMm3NNVJpyLGZmeu7kJRTf6OBco_lsVGe2jBiHVMDDJJxhj4SagnsFzkVAR9Sbo5S9ObhpTRSNJqDIYRq5HpE1M28AnVyc4l30rpLGbqWmin1c_4J_C5NXOK_8hl3lcWWYmxf58")',
              filter: 'sepia(30%) hue-rotate(90deg)',
            }}
          />

          {/* Grid */}
          <div 
            className="absolute pointer-events-none"
            style={{
              backgroundImage: `
                linear-gradient(rgba(17, 212, 82, 0.05) 1px, transparent 1px),
                linear-gradient(90deg, rgba(17, 212, 82, 0.05) 1px, transparent 1px)
              `,
              backgroundSize: '80px 80px',
              width: '200%',
              height: '200%',
              top: '-50%',
              left: '-50%',
              transform: 'translateZ(1px)',
              maskImage: 'radial-gradient(circle at center, black 40%, transparent 80%)',
            }}
          />

          {/* Sensor Pod Markers */}
          {sensorPods.map((pod) => (
            <div
              key={pod.id}
              className="absolute cursor-pointer"
              style={{
                left: `${pod.location.x}%`,
                top: `${pod.location.y}%`,
                transformStyle: 'preserve-3d',
                transform: 'rotateX(-60deg)',
                transformOrigin: 'bottom center',
                zIndex: selectedPodId === pod.id ? 100 : 20,
              }}
              onClick={() => selectPod(pod.id === selectedPodId ? null : pod.id)}
            >
              {/* Tooltip */}
              <div className={`absolute -top-20 left-1/2 -translate-x-1/2 transition-opacity duration-300 bg-surface-dark/90 px-4 py-2 rounded-xl border backdrop-blur-md whitespace-nowrap z-30 shadow-[0_0_20px_rgba(0,0,0,0.5)] ${
                selectedPodId === pod.id ? 'opacity-100' : 'opacity-0 pointer-events-none group-hover:opacity-100'
              } ${
                pod.status === 'alert' ? 'border-warning/30' : pod.status === 'warning' ? 'border-orange-500/30' : 'border-primary/30'
              }`}>
                <span className={`text-xs font-bold tracking-wider block ${
                  pod.status === 'alert' ? 'text-warning' : pod.status === 'warning' ? 'text-orange-400' : 'text-primary'
                }`}>{pod.name}</span>
                <div className="flex items-center gap-2 mt-1">
                  <span className={`block w-2 h-2 rounded-full shadow-[0_0_5px_currentColor] ${
                    pod.status === 'alert' ? 'bg-warning animate-pulse' : pod.status === 'warning' ? 'bg-orange-400' : 'bg-primary'
                  }`}></span>
                  <span className="text-[10px] text-gray-300">
                    {pod.status === 'optimal' ? 'System Optimal' : pod.status === 'warning' ? 'Warning' : 'Alert Active'}
                  </span>
                </div>
              </div>

              {/* Marker */}
              <div className={`relative w-12 h-12 flex items-center justify-center animate-float ${
                pod.status === 'alert' ? 'text-warning' : pod.status === 'warning' ? 'text-orange-400' : 'text-primary'
              }`}>
                <div className={`absolute inset-0 rounded-full border shadow-[0_0_15px_currentColor] backdrop-blur-[2px] ${
                  pod.status === 'alert' ? 'bg-warning/10 border-warning/50' : pod.status === 'warning' ? 'bg-orange-500/10 border-orange-500/50' : 'bg-primary/10 border-primary/50'
                }`}></div>
                {pod.status === 'alert' && (
                  <div className="absolute inset-1 border border-current rounded-full animate-ping opacity-20"></div>
                )}
                <Icon 
                  name={pod.status === 'alert' ? 'warning' : 'eco'} 
                  className="text-xl drop-shadow-[0_0_5px_currentColor]"
                />
              </div>

              {/* Stem */}
              <div 
                className="w-[1px] h-[60px] mx-auto opacity-80"
                style={{
                  background: 'linear-gradient(to top, transparent, currentColor)',
                  boxShadow: '0 0 8px currentColor',
                }}
              />
            </div>
          ))}
        </div>
      </div>

      {/* UI Overlay */}
      <div className="relative z-10 flex flex-col h-full pointer-events-none">
        {/* Search Bar */}
        <div className="pt-12 px-4 pb-2 pointer-events-auto">
          <label className="flex flex-col w-full h-12 shadow-2xl shadow-black/50">
            <div className="flex w-full flex-1 items-stretch rounded-xl h-full glass-panel overflow-hidden transition-all focus-within:ring-1 focus-within:ring-primary/50">
              <div className="text-[#92c9a4] flex items-center justify-center pl-4 pr-2">
                <Icon name="search" className="text-2xl" />
              </div>
              <input
                className="flex w-full min-w-0 flex-1 resize-none bg-transparent text-white focus:outline-0 focus:ring-0 border-none h-full placeholder:text-[#92c9a4]/70 px-2 text-base font-normal leading-normal font-body"
                placeholder="Search Biome Pods or Coordinates..."
              />
              <div className="flex items-center justify-center pr-4 text-[#92c9a4] cursor-pointer hover:text-white transition-colors">
                <Icon name="mic" className="text-xl" />
              </div>
            </div>
          </label>
        </div>

        <div className="flex-1 w-full relative flex flex-row">
          {/* Layer Manager */}
          <div className="absolute left-4 top-4 flex flex-col pointer-events-auto max-w-[200px]">
            <div className="glass-panel rounded-2xl p-4 shadow-xl border-l-2 border-l-primary/80">
              <div className="flex items-center justify-between mb-4 border-b border-white/10 pb-2">
                <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <Icon name="layers" className="text-sm text-primary" />
                  Layer Manager
                </h3>
              </div>
              <div className="space-y-4">
                {Object.entries(layers).map(([key, value]) => (
                  <label key={key} className="flex items-center justify-between group cursor-pointer">
                    <span className="text-xs text-gray-300 group-hover:text-white transition-colors font-medium capitalize">
                      {key === 'soil' ? 'Soil Composition' : key === 'hydrology' ? 'Hydrology' : key === 'microclimate' ? 'Microclimate' : key === 'plants' ? 'Plant Locations' : 'Terrain Mesh'}
                    </span>
                    <button
                      onClick={() => toggleLayer(key as keyof typeof layers)}
                      className={`w-8 h-4 rounded-full relative border transition-colors ${
                        value 
                          ? 'bg-primary/20 border-primary/40 group-hover:bg-primary/30' 
                          : 'bg-white/5 border-white/10 group-hover:border-white/20'
                      }`}
                    >
                      <div className={`absolute top-0.5 w-3 h-3 rounded-full shadow-sm transition-all ${
                        value 
                          ? 'right-0.5 bg-primary shadow-[0_0_5px_rgba(17,212,82,0.8)]' 
                          : 'left-0.5 bg-gray-500'
                      }`}></div>
                    </button>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Right Controls */}
          <div className="absolute right-4 top-0 flex flex-col items-end gap-3 pointer-events-auto">
            {/* Compass */}
            <button className="flex size-12 items-center justify-center rounded-full shadow-lg shadow-black/30 glass-panel hover:bg-white/10 active:bg-white/20 transition-colors group relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
              <span className="material-symbols-outlined text-red-500 text-sm absolute top-2 font-bold z-10">north</span>
              <Icon name="explore" className="text-white text-2xl group-hover:rotate-[20deg] transition-transform duration-500 z-10" />
            </button>

            {/* Zoom Controls */}
            <div className="flex flex-col rounded-xl overflow-hidden shadow-lg shadow-black/30 glass-panel mt-2 backdrop-blur-xl">
              <button className="flex size-10 items-center justify-center hover:bg-white/10 active:bg-white/20 transition-colors border-b border-white/10">
                <Icon name="add" className="text-white text-xl" />
              </button>
              <button className="flex size-10 items-center justify-center hover:bg-white/10 active:bg-white/20 transition-colors">
                <Icon name="remove" className="text-white text-xl" />
              </button>
            </div>

            {/* AR Button */}
            <button className="flex size-12 mt-2 items-center justify-center rounded-full shadow-lg shadow-black/30 bg-primary text-background-dark hover:bg-primary/90 transition-colors ring-4 ring-primary/20">
              <Icon name="view_in_ar" className="text-2xl font-bold" />
            </button>
          </div>
        </div>

        {/* Bottom Panel */}
        {selectedPod && (
          <div className="pointer-events-auto mt-auto w-full bg-[#0a1610]/95 rounded-t-[2.5rem] shadow-[0_-8px_50px_rgba(0,0,0,0.8)] border-t border-white/10 backdrop-blur-xl relative z-20 animate-slide-up">
            <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-primary/50 to-transparent"></div>
            <div 
              className="flex flex-col items-center pt-4 pb-2 cursor-pointer w-full group"
              onClick={() => selectPod(null)}
            >
              <div className="h-1.5 w-12 rounded-full bg-white/20 group-hover:bg-white/40 transition-colors"></div>
            </div>
            <div className="px-6 pb-8 pt-2">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h2 className="text-2xl font-bold text-white font-display tracking-tight">{selectedPod.name}</h2>
                    {selectedPod.status !== 'optimal' && (
                      <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border flex items-center gap-1 ${
                        selectedPod.status === 'alert' 
                          ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30' 
                          : 'bg-orange-500/20 text-orange-400 border-orange-500/30'
                      }`}>
                        <Icon name="warning" className="text-[10px]" /> 
                        {selectedPod.status === 'alert' ? 'Alert' : 'Warning'}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 text-sm text-[#92c9a4]">
                    <span className="flex items-center gap-1">
                      <Icon name="terrain" className="text-sm" /> {selectedPod.location.elevation}m Elevation
                    </span>
                    <span className="w-1 h-1 rounded-full bg-[#92c9a4]/50"></span>
                    <span className="flex items-center gap-1">
                      <Icon name="forest" className="text-sm" /> {selectedPod.zone.charAt(0).toUpperCase() + selectedPod.zone.slice(1)}
                    </span>
                  </div>
                </div>
                <button className="p-2 rounded-full hover:bg-white/10 transition-colors text-white/70 border border-transparent hover:border-white/10">
                  <Icon name="more_horiz" />
                </button>
              </div>
              
              <div className="grid grid-cols-3 gap-3 mb-6">
                <div className="bg-[#15281e] p-3 rounded-2xl border border-white/5 flex flex-col items-center gap-1 hover:border-primary/30 transition-colors group cursor-pointer relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-b from-blue-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  <Icon name="water_drop" className="text-blue-400" />
                  <span className="text-xl font-bold text-white font-display">{selectedPod.sensors.humidity}%</span>
                  <span className="text-[10px] uppercase tracking-wider text-slate-400 font-medium">Humidity</span>
                </div>
                <div className="bg-[#15281e] p-3 rounded-2xl border border-white/5 flex flex-col items-center gap-1 hover:border-primary/30 transition-colors group cursor-pointer relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-b from-orange-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  <Icon name="thermostat" className="text-orange-400" />
                  <span className="text-xl font-bold text-white font-display">{Math.round(selectedPod.sensors.temperature)}°C</span>
                  <span className="text-[10px] uppercase tracking-wider text-slate-400 font-medium">Temp</span>
                </div>
                <div className={`bg-[#15281e] p-3 rounded-2xl border flex flex-col items-center gap-1 relative overflow-hidden ${
                  selectedPod.status === 'alert' ? 'border-yellow-500/40 shadow-[0_0_15px_rgba(234,179,8,0.1)]' : 'border-white/5'
                }`}>
                  {selectedPod.status === 'alert' && (
                    <div className="absolute top-2 right-2 w-1.5 h-1.5 rounded-full bg-yellow-500 animate-pulse"></div>
                  )}
                  <Icon name="co2" className="text-primary" />
                  <span className="text-xl font-bold text-white font-display">{selectedPod.sensors.co2}</span>
                  <span className="text-[10px] uppercase tracking-wider text-slate-400 font-medium">PPM</span>
                </div>
              </div>

              <button
                onClick={() => {
                  const linkedPersona = treePersonas.find(p => p.linkedSensors.includes(selectedPod.id))
                  if (linkedPersona) {
                    navigate(`/chat/${linkedPersona.id}`)
                  } else {
                    navigate('/chat')
                  }
                }}
                className="w-full h-14 bg-gradient-to-r from-primary to-[#0eab42] text-background-dark rounded-xl flex items-center justify-between px-2 pl-5 hover:brightness-110 transition-all shadow-[0_0_25px_rgba(17,212,82,0.3)] border border-white/20 group"
              >
                <span className="font-bold flex flex-col items-start leading-tight">
                  <span className="text-base group-hover:translate-x-1 transition-transform">Consult AI Persona</span>
                  <span className="text-[10px] font-medium opacity-80 uppercase tracking-wide">Analyze Sensor Data</span>
                </span>
                <div className="h-10 w-10 bg-black/20 rounded-lg flex items-center justify-center backdrop-blur-sm group-hover:scale-105 transition-transform">
                  <Icon name="smart_toy" className="text-xl text-white" />
                </div>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}