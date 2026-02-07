import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useEffect } from 'react'
import Layout from './components/Layout'
import HomePage from './pages/HomePage'
import MapPage from './pages/MapPage'
import ChatPage from './pages/ChatPage'
import DataPage from './pages/DataPage'
import ProfilePage from './pages/ProfilePage'
import { useSimulationStore } from './stores/simulationStore'

function App() {
  const { startSimulation, stopSimulation } = useSimulationStore()

  useEffect(() => {
    startSimulation()
    return () => stopSimulation()
  }, [startSimulation, stopSimulation])

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="map" element={<MapPage />} />
          <Route path="chat" element={<ChatPage />} />
          <Route path="chat/:personaId" element={<ChatPage />} />
          <Route path="data" element={<DataPage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App