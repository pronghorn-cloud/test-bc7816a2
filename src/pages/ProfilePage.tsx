import Icon from '../components/Icon'

export default function ProfilePage() {
  return (
    <div className="flex flex-col max-w-lg mx-auto w-full px-4 pt-12 pb-4">
      <div className="text-center mb-8">
        <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary to-secondary mx-auto mb-4 flex items-center justify-center">
          <Icon name="person" className="text-4xl text-background-dark" filled />
        </div>
        <h1 className="text-2xl font-bold text-white">Forest Guardian</h1>
        <p className="text-white/60">Land Steward since 2024</p>
      </div>

      <div className="space-y-4">
        <div className="bg-surface-dark rounded-xl p-4 border border-white/5">
          <div className="flex items-center gap-3">
            <Icon name="landscape" className="text-primary" />
            <div>
              <p className="text-white font-medium">Property</p>
              <p className="text-white/60 text-sm">Cascade Foothills - 47 acres</p>
            </div>
          </div>
        </div>

        <div className="bg-surface-dark rounded-xl p-4 border border-white/5">
          <div className="flex items-center gap-3">
            <Icon name="sensors" className="text-primary" />
            <div>
              <p className="text-white font-medium">Connected Sensors</p>
              <p className="text-white/60 text-sm">4 pods active • LoRaWAN mesh</p>
            </div>
          </div>
        </div>

        <div className="bg-surface-dark rounded-xl p-4 border border-white/5">
          <div className="flex items-center gap-3">
            <Icon name="forest" className="text-primary" />
            <div>
              <p className="text-white font-medium">Tree Personas Bonded</p>
              <p className="text-white/60 text-sm">3 active connections</p>
            </div>
          </div>
        </div>

        <div className="bg-surface-dark rounded-xl p-4 border border-white/5">
          <div className="flex items-center gap-3">
            <Icon name="history" className="text-primary" />
            <div>
              <p className="text-white font-medium">Data History</p>
              <p className="text-white/60 text-sm">6 months of readings stored</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8 pt-4 border-t border-white/10">
        <button className="w-full py-3 text-white/60 hover:text-white transition-colors text-sm">
          Settings & Preferences
        </button>
        <button className="w-full py-3 text-white/60 hover:text-white transition-colors text-sm">
          Help & Support
        </button>
        <button className="w-full py-3 text-danger/70 hover:text-danger transition-colors text-sm">
          Sign Out
        </button>
      </div>
    </div>
  )
}