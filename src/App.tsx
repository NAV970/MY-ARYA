import { useState, useEffect } from 'react';
import { ConnectionStatus, AssistantState, AppSettings, VoiceOption, ToolExecution } from './types';
import AryaCompanion from './components/AryaCompanion';
import SettingsPanel from './components/SettingsPanel';
import MockPhoneFrame from './components/MockPhoneFrame';
import CodeExporter from './components/CodeExporter';
import { Smartphone, Code, Settings, Sparkles, Shield, Compass, Star } from 'lucide-react';

const PREBUILT_VOICES: VoiceOption[] = [
  { id: 'Aoede', name: 'Aoede', gender: 'female', description: 'Expressive & friendly (ARYA Default)' },
  { id: 'Kore', name: 'Kore', gender: 'female', description: 'Warm & professional' },
  { id: 'Zephyr', name: 'Zephyr', gender: 'male', description: 'Bouncy, active & youthful' },
  { id: 'Puck', name: 'Puck', gender: 'male', description: 'Husky, deep & casual' },
  { id: 'Charon', name: 'Charon', gender: 'male', description: 'Warm & distinguished' },
  { id: 'Fenrir', name: 'Fenrir', gender: 'male', description: 'Crisp & formal' }
];

const DEFAULT_SETTINGS: AppSettings = {
  voiceId: 'Aoede',
  speechSpeed: 1.0,
  wakeWordEnabled: true,
  darkMode: true,
  notificationEnabled: true,
  language: 'en-US',
  batteryOptimizationBypass: true
};

export default function App() {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [showSettings, setShowSettings] = useState(false);
  const [status, setStatus] = useState<ConnectionStatus>('disconnected');
  const [assistantState, setAssistantState] = useState<AssistantState>('disconnected');
  
  // Tab control for mobile viewports
  const [activeWorkspace, setActiveWorkspace] = useState<'simulator' | 'code'>('simulator');
  
  // Track triggered tools for visual animations inside mock screen
  const [activeTool, setActiveTool] = useState<ToolExecution | null>(null);

  // Load settings on init
  useEffect(() => {
    const saved = localStorage.getItem('arya_settings');
    if (saved) {
      try {
        setSettings(JSON.parse(saved));
      } catch (e) {}
    }
  }, []);

  const handleSettingsChange = (newSettings: AppSettings) => {
    setSettings(newSettings);
    localStorage.setItem('arya_settings', JSON.stringify(newSettings));
  };

  const handleToolTrigger = (tool: ToolExecution) => {
    setActiveTool(tool);
  };

  const handleClearTool = () => {
    setActiveTool(null);
  };

  return (
    <div className="min-h-screen bg-[#030303] text-slate-100 font-sans flex flex-col relative overflow-hidden" id="app-root">
      
      {/* Background Gradients from Sleek Interface Theme */}
      <div className="absolute inset-0 atmosphere-glow pointer-events-none z-0"></div>
      <div className="absolute -top-[100px] -left-[100px] w-[500px] h-[500px] bg-cyan-950/20 rounded-full blur-[120px] pointer-events-none z-0"></div>
      <div className="absolute -bottom-[100px] -right-[100px] w-[500px] h-[500px] bg-purple-950/20 rounded-full blur-[120px] pointer-events-none z-0"></div>

      {/* Top Main Navigation Header */}
      <header className="px-6 py-4 glass-panel backdrop-blur-md border-b border-white/5 flex items-center justify-between z-30 select-none">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-gradient-to-tr from-purple-600 to-cyan-500 rounded-xl shadow-lg shadow-cyan-500/10">
            <Sparkles className="w-5 h-5 text-slate-950" />
          </div>
          <div>
            <h1 className="text-md font-bold text-slate-100 tracking-wider flex items-center space-x-2">
              <span>ARYA AI</span>
              <span className="text-[10px] glass-panel border border-cyan-500/20 text-cyan-400 font-mono px-2 py-0.5 rounded-full uppercase tracking-wider">
                Android Voice Live
              </span>
            </h1>
            <p className="text-[10px] text-slate-400 font-mono">Continuous Voice Companion • Gemini Live API • By Nav verma</p>
          </div>
        </div>

        {/* Workspace switcher tabs for smaller layouts */}
        <div className="flex md:hidden items-center bg-[#050505] p-1.5 rounded-xl border border-white/5 space-x-1">
          <button
            onClick={() => setActiveWorkspace('simulator')}
            className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs transition-colors ${
              activeWorkspace === 'simulator'
                ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 font-semibold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>Simulator</span>
          </button>
          <button
            onClick={() => setActiveWorkspace('code')}
            className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs transition-colors ${
              activeWorkspace === 'code'
                ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 font-semibold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Code className="w-3.5 h-3.5" />
            <span>Flutter Code</span>
          </button>
        </div>

        {/* Global Control options */}
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setShowSettings(true)}
            className="flex items-center space-x-1.5 px-3 py-1.5 glass-panel hover:bg-white/10 text-xs font-semibold text-slate-200 rounded-xl transition-colors"
          >
            <Settings className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden sm:inline">Settings</span>
          </button>
        </div>
      </header>

      {/* Main Multi-Column Bento Layout */}
      <main className="flex-1 p-6 md:p-8 flex min-h-0 z-10 max-w-7xl w-full mx-auto relative gap-8">
        
        {/* Workspace 1: Android Device Emulator Container */}
        <div className={`flex-1 flex justify-center items-center ${activeWorkspace === 'simulator' ? 'flex' : 'hidden md:flex'}`}>
          <div className="relative">
            <MockPhoneFrame activeTool={activeTool} onClearTool={handleClearTool} assistantState={assistantState}>
              <div className="flex-1 flex flex-col relative min-h-0">
                <AryaCompanion
                  settings={settings}
                  status={status}
                  assistantState={assistantState}
                  onStateChange={setAssistantState}
                  onStatusChange={setStatus}
                  onToolTrigger={handleToolTrigger}
                  activeTool={activeTool}
                  onClearTool={handleClearTool}
                />
                
                {/* Embedded Settings Slider Panel overlay inside the phone bezel */}
                {showSettings && (
                  <SettingsPanel
                    settings={settings}
                    onChange={handleSettingsChange}
                    onClose={() => setShowSettings(false)}
                    voices={PREBUILT_VOICES}
                  />
                )}
              </div>
            </MockPhoneFrame>
          </div>
        </div>

        {/* Workspace 2: Native Android / Flutter Code Hub Container */}
        <div className={`flex-[1.4] flex flex-col min-h-0 ${activeWorkspace === 'code' ? 'flex' : 'hidden md:flex'}`}>
          <div className="flex-1 flex flex-col min-h-0 space-y-4">
            {/* Quick architectural context details banner */}
            <div className="p-4 glass-panel rounded-2xl flex items-start space-x-3 backdrop-blur-sm select-none">
              <Shield className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
              <div className="text-xs text-slate-400 leading-normal">
                <span className="font-bold text-slate-200 block mb-1">ARYA Native Android APK Specs</span>
                The accompanying code structure implements a highly advanced **Foreground Voice Service** that binds to microphone hardware streams. Because it incorporates persistent MediaSession integrations, ARYA maintains uninterrupted voice sessions even with **screen locks and battery optimizations** active.
              </div>
            </div>

            {/* Structured File Tree and editor view */}
            <div className="flex-1 min-h-0">
              <CodeExporter />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
