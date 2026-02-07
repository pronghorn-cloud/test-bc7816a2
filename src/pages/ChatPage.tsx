import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useSimulationStore } from '../stores/simulationStore'
import { generateTreeResponse, isGeminiInitialized, initializeGemini } from '../services/geminiService'
import Icon from '../components/Icon'
import type { ChatMessage, IndigenousTerm } from '../types'

export default function ChatPage() {
  const { personaId } = useParams()
  const navigate = useNavigate()
  const { 
    treePersonas, 
    chatMessages, 
    addChatMessage, 
    getSensorDataForPersona,
    getIndigenousTerm,
  } = useSimulationStore()

  const [inputValue, setInputValue] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [showApiKeyModal, setShowApiKeyModal] = useState(false)
  const [apiKey, setApiKey] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Default to first persona if none specified
  const activePersonaId = personaId || treePersonas[0]?.id
  const persona = treePersonas.find(p => p.id === activePersonaId)
  const messages = chatMessages[activePersonaId] || []
  const sensorData = getSensorDataForPersona(activePersonaId)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Initialize with greeting if no messages
  useEffect(() => {
    if (persona && messages.length === 0) {
      addChatMessage(activePersonaId, {
        personaId: activePersonaId,
        sender: 'tree',
        content: persona.greeting,
      })
    }
  }, [activePersonaId, persona, messages.length, addChatMessage])

  const handleSendMessage = async () => {
    if (!inputValue.trim() || !persona) return

    const userMessage = inputValue.trim()
    setInputValue('')

    // Add user message
    addChatMessage(activePersonaId, {
      personaId: activePersonaId,
      sender: 'user',
      content: userMessage,
    })

    setIsTyping(true)

    try {
      // Get recent messages for context
      const recentMessages = messages.slice(-6).map(m => ({
        role: m.sender === 'user' ? 'user' as const : 'model' as const,
        content: m.content,
      }))

      const response = await generateTreeResponse(userMessage, {
        persona,
        sensorData,
        recentMessages,
      })

      // Add tree response
      addChatMessage(activePersonaId, {
        personaId: activePersonaId,
        sender: 'tree',
        content: response.content,
        indigenousTerms: response.indigenousTerms,
        sensorData: sensorData,
      })
    } catch (error) {
      console.error('Error generating response:', error)
      addChatMessage(activePersonaId, {
        personaId: activePersonaId,
        sender: 'tree',
        content: 'The wind carries my words away... Please try again, traveler.',
      })
    } finally {
      setIsTyping(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  const handleApiKeySave = () => {
    if (apiKey.trim()) {
      initializeGemini(apiKey.trim())
      setShowApiKeyModal(false)
      setApiKey('')
    }
  }

  const IndigenousTermButton = ({ term }: { term: string }) => {
    const termData = getIndigenousTerm(term)
    const [showTooltip, setShowTooltip] = useState(false)

    if (!termData) return <span className="italic">{term}</span>

    return (
      <span className="relative inline-block">
        <button
          onClick={() => setShowTooltip(!showTooltip)}
          className="inline-flex items-center align-middle gap-1.5 px-2 py-0.5 rounded-lg bg-primary/20 hover:bg-primary/30 text-primary border border-primary/20 transition-all cursor-pointer group/term"
        >
          <span className="italic font-medium">{term}</span>
          <Icon name="info" className="text-[14px] opacity-70 group-hover/term:opacity-100" />
        </button>
        {showTooltip && (
          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-2 bg-surface-dark border border-primary/30 rounded-lg shadow-xl z-50 min-w-[200px]">
            <p className="text-primary font-bold text-sm">{termData.term}</p>
            <p className="text-white/60 text-xs">{termData.pronunciation}</p>
            <p className="text-white text-sm mt-1">{termData.meaning}</p>
            <p className="text-white/40 text-[10px] mt-1">{termData.language}</p>
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-full w-0 h-0 border-l-8 border-r-8 border-t-8 border-transparent border-t-surface-dark"></div>
          </div>
        )}
      </span>
    )
  }

  const renderMessageContent = (message: ChatMessage) => {
    let content = message.content

    // Replace indigenous terms with interactive buttons
    const terms = ['sqigwəc', 'st̓əɬikʷ', 'x̌pey̓', 'pəlálitut', 'qʷəlálʔ']
    const parts: (string | JSX.Element)[] = []
    let lastIndex = 0

    terms.forEach(term => {
      const regex = new RegExp(term, 'g')
      let match
      while ((match = regex.exec(content)) !== null) {
        if (match.index > lastIndex) {
          parts.push(content.slice(lastIndex, match.index))
        }
        parts.push(<IndigenousTermButton key={`${term}-${match.index}`} term={term} />)
        lastIndex = match.index + term.length
      }
    })

    if (lastIndex < content.length) {
      parts.push(content.slice(lastIndex))
    }

    return parts.length > 0 ? parts : content
  }

  if (!persona) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="text-center">
          <Icon name="forest" className="text-6xl text-primary/50 mb-4" />
          <h2 className="text-xl font-bold text-white mb-2">Select a Tree Persona</h2>
          <div className="flex flex-wrap gap-3 justify-center mt-4">
            {treePersonas.map(p => (
              <button
                key={p.id}
                onClick={() => navigate(`/chat/${p.id}`)}
                className="px-4 py-2 bg-surface-dark-highlight rounded-xl border border-white/10 hover:border-primary/50 transition-colors"
              >
                {p.name}
              </button>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="relative mx-auto h-screen max-w-lg w-full flex flex-col bg-background-dark overflow-hidden">
      {/* Header with Image */}
      <header className="relative shrink-0 h-[240px] w-full">
        <div 
          className="absolute inset-0 w-full h-full bg-cover bg-center"
          style={{ backgroundImage: `url('${persona.imageUrl}')` }}
        >
          <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-background-dark"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-background-dark via-background-dark/60 to-transparent"></div>
        </div>
        
        {/* Top Nav */}
        <div className="relative z-10 flex items-center justify-between px-4 py-4 pt-10">
          <button 
            onClick={() => navigate(-1)}
            className="flex items-center justify-center w-10 h-10 rounded-full bg-black/20 backdrop-blur-md text-white hover:bg-black/30 transition-colors"
          >
            <Icon name="arrow_back" />
          </button>
          <button 
            onClick={() => setShowApiKeyModal(true)}
            className="flex items-center justify-center w-10 h-10 rounded-full bg-black/20 backdrop-blur-md text-white hover:bg-black/30 transition-colors"
          >
            <Icon name="settings" />
          </button>
        </div>

        {/* Title */}
        <div className="absolute bottom-0 w-full px-6 pb-4 z-10 text-center">
          <div className="inline-flex items-center gap-2 mb-1 opacity-80">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
            <span className="text-xs font-medium tracking-widest uppercase text-primary">Live Connected</span>
          </div>
          <h1 className="text-2xl font-bold text-white mb-1 leading-tight tracking-tight">{persona.name}</h1>
          <p className="text-lg font-light text-white/80 italic">{persona.indigenousName}</p>
        </div>
      </header>

      {/* Chat Area */}
      <main className="flex-1 overflow-y-auto px-4 py-4 space-y-6 scroll-smooth pb-24">
        {/* Date Separator */}
        <div className="flex justify-center">
          <span className="text-[10px] font-bold tracking-widest text-white/30 uppercase bg-surface-dark/50 px-3 py-1 rounded-full backdrop-blur-sm">
            Today, {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>

        {/* Messages */}
        {messages.map((message) => (
          <div key={message.id} className={`flex items-end gap-3 ${message.sender === 'user' ? 'justify-end' : ''}`}>
            {message.sender === 'tree' && (
              <div className="shrink-0 w-10 h-10 rounded-full bg-surface-dark border border-white/10 overflow-hidden shadow-lg">
                <img 
                  alt={persona.name} 
                  className="w-full h-full object-cover opacity-80" 
                  src={persona.avatarUrl} 
                />
              </div>
            )}
            <div className={`flex flex-col gap-1 max-w-[85%] ${message.sender === 'user' ? 'items-end' : 'items-start'}`}>
              {message.sender === 'tree' && (
                <span className="text-[#92c9a4] text-[11px] ml-1 font-medium">{persona.name}</span>
              )}
              <div className={`px-5 py-4 text-[15px] leading-relaxed shadow-sm ${
                message.sender === 'user' 
                  ? 'bg-primary leaf-shape-reverse text-background-dark font-medium shadow-primary/10' 
                  : 'glass-panel leaf-shape text-white/90'
              }`}>
                {message.sender === 'tree' ? renderMessageContent(message) : message.content}
              </div>
              
              {/* Sensor Data Widget */}
              {message.sender === 'tree' && message.sensorData && Object.keys(message.sensorData).length > 0 && (
                <div className="ml-1 mt-1 flex flex-wrap gap-2">
                  {message.sensorData.soilMoisture !== undefined && (
                    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-surface-dark/80 border border-white/5 backdrop-blur-sm">
                      <Icon name="water_drop" className="text-blue-400 text-[16px]" />
                      <span className="text-[11px] text-white/70 font-mono">{message.sensorData.soilMoisture}% MOISTURE</span>
                    </div>
                  )}
                </div>
              )}
              
              {message.sender === 'user' && (
                <span className="text-white/40 text-[10px] mr-1">
                  Read {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              )}
            </div>
          </div>
        ))}

        {/* Typing Indicator */}
        {isTyping && (
          <div className="flex items-end gap-3">
            <div className="shrink-0 w-10 h-10 rounded-full bg-surface-dark border border-white/10 overflow-hidden shadow-lg">
              <img alt={persona.name} className="w-full h-full object-cover opacity-80" src={persona.avatarUrl} />
            </div>
            <div className="glass-panel leaf-shape px-5 py-4">
              <div className="flex gap-1">
                <span className="w-2 h-2 bg-primary/60 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                <span className="w-2 h-2 bg-primary/60 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                <span className="w-2 h-2 bg-primary/60 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </main>

      {/* Input Area */}
      <footer className="absolute bottom-20 left-0 w-full p-4 bg-gradient-to-t from-background-dark via-background-dark to-transparent pt-10">
        <div className="flex items-end gap-2 p-1.5 bg-surface-dark/90 backdrop-blur-xl border border-white/10 rounded-3xl shadow-2xl">
          <button className="p-3 text-white/50 hover:text-primary transition-colors rounded-full shrink-0">
            <Icon name="add_circle" />
          </button>
          <div className="flex-1 py-3">
            <input
              className="w-full bg-transparent border-none text-white placeholder-white/40 focus:ring-0 p-0 text-base focus:outline-none"
              placeholder={`Message ${persona.indigenousName}...`}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={handleKeyPress}
            />
          </div>
          <button className="p-3 text-white/50 hover:text-white transition-colors rounded-full shrink-0">
            <Icon name="mic" />
          </button>
          <button 
            onClick={handleSendMessage}
            disabled={!inputValue.trim() || isTyping}
            className="group relative flex items-center justify-center w-12 h-12 bg-primary rounded-[2rem_0_2rem_2rem] shadow-lg shadow-primary/20 hover:scale-105 active:scale-95 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Icon name="send" className="text-background-dark -ml-1 mt-1 group-hover:rotate-45 transition-transform duration-300" />
          </button>
        </div>
      </footer>

      {/* API Key Modal */}
      {showApiKeyModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-surface-dark rounded-2xl p-6 max-w-md w-full border border-white/10">
            <h3 className="text-xl font-bold text-white mb-2">Configure AI</h3>
            <p className="text-white/60 text-sm mb-4">
              Enter your Google Gemini API key for enhanced AI responses. 
              Get one free at <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Google AI Studio</a>.
            </p>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="Enter Gemini API Key..."
              className="w-full bg-surface-dark-highlight border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/40 focus:outline-none focus:border-primary/50 mb-4"
            />
            <p className="text-white/40 text-xs mb-4">
              Without an API key, the chat uses pre-programmed responses based on sensor data.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowApiKeyModal(false)}
                className="flex-1 py-3 rounded-xl border border-white/10 text-white/70 hover:bg-white/5 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleApiKeySave}
                className="flex-1 py-3 rounded-xl bg-primary text-background-dark font-bold hover:bg-primary/90 transition-colors"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}