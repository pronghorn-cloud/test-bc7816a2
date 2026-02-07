import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useSimulationStore } from '../stores/simulationStore'

const navItems = [
  { path: '/', icon: 'home', label: 'Home' },
  { path: '/map', icon: 'map', label: 'Map' },
  { path: '/chat', icon: 'chat_bubble', label: 'Chat', isCenter: true },
  { path: '/data', icon: 'analytics', label: 'Data' },
  { path: '/profile', icon: 'person', label: 'Profile' },
]

export default function Layout() {
  const location = useLocation()
  const navigate = useNavigate()
  const { loraStatus, alerts } = useSimulationStore()
  
  const unacknowledgedAlerts = alerts.filter(a => !a.acknowledged).length

  return (
    <div className="min-h-screen bg-background-dark flex flex-col">
      {/* Main Content */}
      <main className="flex-1 pb-24 overflow-hidden">
        <Outlet />
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 w-full bg-[#050b07]/95 backdrop-blur-xl border-t border-white/5 pb-safe z-50">
        <div className="max-w-lg mx-auto flex justify-around items-center h-20 px-2">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path || 
              (item.path === '/chat' && location.pathname.startsWith('/chat'))
            
            if (item.isCenter) {
              return (
                <div key={item.path} className="relative -top-6">
                  <button
                    onClick={() => navigate(item.path)}
                    className={`size-16 rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(17,212,82,0.5)] hover:scale-105 active:scale-95 transition-all border-4 border-background-dark ${
                      isActive 
                        ? 'bg-primary text-background-dark' 
                        : 'bg-surface-dark-highlight text-primary border-primary/30'
                    }`}
                  >
                    <span className="material-symbols-outlined text-3xl font-bold icon-filled">
                      {item.icon}
                    </span>
                  </button>
                </div>
              )
            }

            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`flex flex-col items-center justify-center w-14 gap-1 transition-colors group relative ${
                  isActive ? 'text-primary' : 'text-white/40 hover:text-white'
                }`}
              >
                <span className={`material-symbols-outlined group-hover:scale-110 transition-transform ${isActive ? 'icon-filled' : ''}`}>
                  {item.icon}
                </span>
                <span className={`text-[10px] ${isActive ? 'font-bold' : 'font-medium'}`}>
                  {item.label}
                </span>
                {item.path === '/' && unacknowledgedAlerts > 0 && (
                  <span className="absolute -top-1 right-1 w-4 h-4 bg-danger rounded-full text-[9px] font-bold flex items-center justify-center text-white">
                    {unacknowledgedAlerts}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </nav>

      {/* LoRa Status Indicator (floating) */}
      <div className="fixed top-4 right-4 z-50">
        <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full glass-panel text-xs font-medium ${
          loraStatus === 'online' ? 'text-mesh' : loraStatus === 'connecting' ? 'text-warning' : 'text-danger'
        }`}>
          <div className="flex gap-0.5">
            <span className={`w-1 h-2 rounded-full ${loraStatus === 'online' ? 'bg-mesh animate-pulse' : 'bg-current/30'}`}></span>
            <span className={`w-1 h-2 rounded-full ${loraStatus === 'online' ? 'bg-mesh' : 'bg-current/30'}`}></span>
            <span className={`w-1 h-2 rounded-full ${loraStatus === 'online' ? 'bg-mesh' : 'bg-current/30'}`}></span>
            <span className="w-1 h-2 rounded-full bg-current/20"></span>
          </div>
          <span className="uppercase tracking-widest">
            {loraStatus === 'online' ? 'LoRaWAN' : loraStatus}
          </span>
        </div>
      </div>
    </div>
  )
}