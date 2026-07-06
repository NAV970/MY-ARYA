import React, { useState, useEffect } from 'react';
import { ToolExecution } from '../types';
import { 
  Wifi, Signal, Battery, Lock, ArrowLeft, Chrome, 
  MapPin, Phone, MessageSquare, Lightbulb, VolumeX, Volume2, 
  Play, Smartphone, X, Check, Bell
} from 'lucide-react';

interface MockPhoneFrameProps {
  children: React.ReactNode;
  activeTool: ToolExecution | null;
  onClearTool: () => void;
  assistantState: string;
}

export default function MockPhoneFrame({ children, activeTool, onClearTool, assistantState }: MockPhoneFrameProps) {
  const [currentTime, setCurrentTime] = useState('12:00');
  const [locked, setLocked] = useState(true);
  const [showNotification, setShowNotification] = useState(false);
  
  // Flashlight state
  const [flashlightOn, setFlashlightOn] = useState(false);
  // Volume state
  const [volumeLevel, setVolumeLevel] = useState(80);
  const [showVolumeOverlay, setShowVolumeOverlay] = useState(false);

  useEffect(() => {
    // Keep clock in sync
    const updateTime = () => {
      const now = new Date();
      let hours = now.getHours();
      const minutes = now.getMinutes().toString().padStart(2, '0');
      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12 || 12;
      setCurrentTime(`${hours}:${minutes} ${ampm}`);
    };
    updateTime();
    const timer = setInterval(updateTime, 10000);
    return () => clearInterval(timer);
  }, []);

  // Monitor flashlight and volume triggers
  useEffect(() => {
    if (activeTool) {
      if (activeTool.toolName === 'controlFlashlight') {
        setFlashlightOn(activeTool.args.enabled);
        setTimeout(() => onClearTool(), 3000);
      }
      if (activeTool.toolName === 'controlVolume') {
        setVolumeLevel(activeTool.args.level);
        setShowVolumeOverlay(true);
        setTimeout(() => {
          setShowVolumeOverlay(false);
          onClearTool();
        }, 3000);
      }
    }
  }, [activeTool]);

  // Handle auto notifications for background state
  useEffect(() => {
    if (assistantState === 'speaking' || assistantState === 'listening') {
      setShowNotification(true);
    }
  }, [assistantState]);

  return (
    <div className="relative w-full max-w-sm h-[780px] bg-[#0c0c0c] rounded-[50px] p-3 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.9)] border-4 border-[#222] flex flex-col font-sans overflow-hidden" id="phone-simulator">
      
      {/* Dynamic Flashlight spotlight effect streaming down behind */}
      {flashlightOn && (
        <div className="absolute inset-x-0 -top-10 h-64 bg-yellow-400/10 filter blur-3xl pointer-events-none z-0" />
      )}

      {/* Internal Phone Bezel screen frame wrapper */}
      <div className="relative flex-1 bg-[#030303] rounded-[38px] overflow-hidden flex flex-col border border-white/5 z-10 select-none">
        
        {/* Dynamic Android Notch Camera / Speaker */}
        <div className="absolute top-0 inset-x-0 h-7 flex justify-center z-50">
          <div className="w-28 h-4.5 bg-[#000] rounded-b-2xl flex items-center justify-center space-x-1 border-x border-b border-white/5">
            <div className="w-1.5 h-1.5 rounded-full bg-slate-800" />
            <div className="w-10 h-1 bg-slate-800 rounded-full" />
          </div>
        </div>

        {/* Top OS Status Bar */}
        <div className="h-9 px-6 pt-1.5 flex items-center justify-between text-[11px] font-mono font-bold text-white/70 select-none z-40 bg-[#030303]/40 backdrop-blur-md">
          <span>{currentTime}</span>
          <div className="flex items-center space-x-1.5">
            <Signal className="w-3 h-3 text-white/70" />
            <Wifi className="w-3.5 h-3.5 text-white/70" />
            <div className="flex items-center space-x-0.5">
              <Battery className="w-4 h-4 text-white/70" />
            </div>
          </div>
        </div>

        {/* Lock Screen UI layer */}
        {locked ? (
          <div className="absolute inset-0 z-40 bg-[#030303] flex flex-col justify-between p-8" id="lock-screen">
            {/* Background Atmosphere radial glow for Lock Screen */}
            <div className="absolute inset-0 atmosphere-glow pointer-events-none z-0"></div>

            {/* Clock detail */}
            <div className="text-center mt-12 space-y-2 z-10">
              <h2 className="text-5xl font-extralight text-slate-100 tracking-wide font-sans">{currentTime.split(' ')[0]}</h2>
              <p className="text-xs tracking-widest text-cyan-400 uppercase font-mono">Friday, July 3</p>
            </div>

            {/* Simulated background ARYA active connection block */}
            <div className="space-y-4 flex-1 flex flex-col justify-center z-10">
              {showNotification && (
                <div className="p-4 glass-panel rounded-2xl flex items-start space-x-3 backdrop-blur-md animate-bounce-slow border-cyan-500/20">
                  <div className="p-2 bg-cyan-500/10 rounded-lg border border-cyan-500/20 text-cyan-400">
                    <Bell className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold text-slate-100 font-sans">ARYA Foreground Service</span>
                      <span className="text-[10px] text-cyan-400 font-mono">Active</span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5 leading-normal">
                      ARYA is listening in background. Microphone and wake word "Hey Arya" are active.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Swipe to unlock */}
            <div className="text-center space-y-4 z-10">
              <div className="w-12 h-12 glass-panel rounded-full flex items-center justify-center mx-auto text-cyan-400 shadow-lg shadow-cyan-500/10">
                <Lock className="w-4 h-4" />
              </div>
              <button
                onClick={() => setLocked(false)}
                className="w-full py-3 bg-gradient-to-r from-cyan-600 to-purple-600 hover:from-cyan-500 hover:to-purple-500 text-[#030303] rounded-xl text-xs font-bold tracking-widest transition-all shadow-lg shadow-cyan-500/20 uppercase"
              >
                Unlock Device
              </button>
            </div>
          </div>
        ) : (
          /* Active Assistant view inside the emulator */
          <div className="flex-1 flex flex-col relative min-h-0 bg-[#030303]">
            {children}

            {/* Mock Tool Execution Windows overlays */}
            {activeTool && activeTool.status === 'executing' && (
              <div className="absolute inset-0 bg-[#030303]/95 z-40 flex flex-col p-6 animate-pulse" id="tool-loader">
                <div className="flex-1 flex flex-col items-center justify-center space-y-4 text-center">
                  <div className="p-4 bg-cyan-500/10 border border-cyan-400/20 rounded-2xl text-cyan-400">
                    <Smartphone className="w-10 h-10 animate-spin" />
                  </div>
                  <div>
                    <h3 className="text-md font-semibold text-slate-100">Executing Tool Call</h3>
                    <p className="text-xs text-slate-400 font-mono mt-1">Executing: <strong className="text-cyan-400">{activeTool.toolName}</strong></p>
                  </div>
                </div>
              </div>
            )}

            {activeTool && activeTool.status === 'success' && (
              <div className="absolute inset-0 bg-[#030303]/98 z-40 flex flex-col animate-fade-in" id="tool-execution">
                {/* Header navigation */}
                <div className="px-6 py-4 glass-panel border-b border-white/5 flex items-center justify-between">
                  <button 
                    onClick={onClearTool}
                    className="flex items-center space-x-1.5 text-xs font-semibold text-slate-400 hover:text-slate-200 transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Back to ARYA</span>
                  </button>
                  <span className="text-[10px] uppercase font-mono text-cyan-400 bg-[#030303] px-2 py-0.5 rounded border border-cyan-500/10">Native App</span>
                </div>

                {/* Simulated views per trigger */}
                <div className="flex-1 p-6 overflow-y-auto">
                  {/* 1. Open Website simulator */}
                  {activeTool.toolName === 'openWebsite' && (
                    <div className="space-y-4 h-full flex flex-col">
                      <div className="flex items-center justify-between bg-slate-900/40 p-2.5 rounded-xl border border-white/5 shrink-0">
                        <div className="flex items-center space-x-2 truncate">
                          <Chrome className="w-4 h-4 text-cyan-400 shrink-0" />
                          <span className="text-xs font-mono text-slate-300 truncate">{activeTool.args.url || 'https://google.com'}</span>
                        </div>
                        <a 
                          href={activeTool.args.url || 'https://google.com'} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="px-2 py-1 bg-cyan-500 hover:bg-cyan-400 text-black font-sans font-bold rounded-lg text-[10px] uppercase tracking-wider transition-colors shrink-0"
                        >
                          Open Live Tab
                        </a>
                      </div>
                      <div className="flex-1 bg-black rounded-2xl overflow-hidden border border-white/5 relative min-h-[280px] h-[360px]">
                        <iframe
                          src={activeTool.args.url || 'https://google.com'}
                          title="Web Browser Container"
                          className="w-full h-full border-0 bg-white"
                          sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
                        ></iframe>
                      </div>
                      <div className="glass-panel rounded-2xl p-3 text-center text-slate-400 space-y-1 shrink-0">
                        <h4 className="text-xs font-bold text-slate-200">Live Browser Session</h4>
                        <p className="text-[10px]">If content is blocked by host policies, tap the <strong>Open Live Tab</strong> button above.</p>
                      </div>
                    </div>
                  )}

                  {/* 2. YouTube simulator */}
                  {activeTool.toolName === 'openYouTube' && (
                    <div className="space-y-4 h-full flex flex-col">
                      <div className="flex items-center justify-between bg-slate-900/40 p-2.5 rounded-xl border border-white/5 shrink-0">
                        <div className="flex items-center space-x-2 truncate">
                          <Play className="w-4 h-4 text-red-500 shrink-0" />
                          <span className="text-xs font-mono text-slate-300 truncate">Search: "{activeTool.args.query}"</span>
                        </div>
                        <a 
                          href={`https://www.youtube.com/results?search_query=${encodeURIComponent(activeTool.args.query || "AI News")}`} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="px-2 py-1 bg-red-600 hover:bg-red-500 text-white font-sans font-bold rounded-lg text-[10px] uppercase tracking-wider transition-colors shrink-0"
                        >
                          Open YouTube
                        </a>
                      </div>
                      <div className="flex-1 bg-black rounded-2xl overflow-hidden border border-white/5 relative min-h-[280px] h-[360px]">
                        <iframe
                          src={`https://www.youtube.com/embed?listType=search&list=${encodeURIComponent(activeTool.args.query || "AI News")}`}
                          title="YouTube Video Player"
                          className="w-full h-full border-0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        ></iframe>
                      </div>
                      <div className="glass-panel rounded-2xl p-3 text-center text-slate-400 space-y-1 shrink-0">
                        <h4 className="text-xs font-bold text-slate-200">YouTube Video Queue Loaded</h4>
                        <p className="text-[10px]">Tap the video to play, or select the external link to open the full app.</p>
                      </div>
                    </div>
                  )}

                  {/* 3. Maps Simulator */}
                  {activeTool.toolName === 'openMaps' && (
                    <div className="space-y-4 h-full flex flex-col">
                      <div className="flex items-center justify-between bg-slate-900/40 p-2.5 rounded-xl border border-white/5 shrink-0">
                        <div className="flex items-center space-x-2 truncate">
                          <MapPin className="w-4 h-4 text-red-400 shrink-0" />
                          <span className="text-xs font-mono text-slate-300 truncate">Navigation: {activeTool.args.location || 'Paris, France'}</span>
                        </div>
                        <a 
                          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(activeTool.args.location || "Paris, France")}`} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="px-2 py-1 bg-green-600 hover:bg-green-500 text-white font-sans font-bold rounded-lg text-[10px] uppercase tracking-wider transition-colors shrink-0"
                        >
                          Open Maps
                        </a>
                      </div>
                      <div className="flex-1 bg-[#1a1a1a] rounded-2xl overflow-hidden border border-white/5 relative min-h-[280px] h-[360px]">
                        <iframe
                          src={`https://maps.google.com/maps?q=${encodeURIComponent(activeTool.args.location || "Paris, France")}&t=&z=13&ie=UTF8&iwloc=&output=embed`}
                          title="Google Maps Location"
                          className="w-full h-full border-0 invert-[0.15] hue-rotate-[180deg]"
                          allowFullScreen
                        ></iframe>
                      </div>
                      <div className="glass-panel rounded-2xl p-3 text-center text-slate-400 space-y-1 shrink-0">
                        <h4 className="text-xs font-bold text-slate-200">Live Maps Grounding Active</h4>
                        <p className="text-[10px]">Real-time interactive street navigation loaded on your virtual device.</p>
                      </div>
                    </div>
                  )}

                  {/* 4. Call simulator */}
                  {activeTool.toolName === 'callContact' && (
                    <div className="space-y-6 flex flex-col items-center justify-center py-8">
                      <div className="w-20 h-20 bg-cyan-500/10 border-2 border-cyan-400 rounded-full flex items-center justify-center text-cyan-400 text-2xl font-bold font-sans">
                        {activeTool.args.name ? activeTool.args.name.charAt(0) : 'J'}
                      </div>
                      <div className="text-center space-y-1">
                        <h4 className="text-lg font-bold text-slate-100">{activeTool.args.name || 'John Doe'}</h4>
                        <p className="text-xs text-green-400 font-mono">DIALING (SPEAKER MODE)...</p>
                      </div>
                      <button
                        onClick={onClearTool}
                        className="p-4 bg-red-600 hover:bg-red-500 text-slate-100 rounded-full transition-colors border border-red-500 shadow-lg shadow-red-500/20"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                  )}

                  {/* 5. SMS simulator */}
                  {activeTool.toolName === 'sendSMS' && (
                    <div className="space-y-4 h-full flex flex-col">
                      <div className="flex-1 bg-slate-900/30 border border-white/5 rounded-2xl p-4 space-y-3 min-h-[180px]">
                        <div className="text-[10px] text-slate-500 font-mono">TO: {activeTool.args.name || 'Recipient'}</div>
                        <div className="bg-cyan-500/10 border border-cyan-500/20 text-cyan-300 text-xs px-3 py-2.5 rounded-2xl max-w-[85%] ml-auto leading-relaxed">
                          {activeTool.args.message || 'Hey there!'}
                        </div>
                        <div className="text-[9px] text-slate-500 text-right">Delivered via ARYA Service</div>
                      </div>
                    </div>
                  )}

                  {/* 6. Battery Status Diagnostic */}
                  {activeTool.toolName === 'getBatteryStatus' && (
                    <div className="space-y-4">
                      <div className="glass-panel rounded-2xl p-5 text-center space-y-3">
                        <div className="w-16 h-16 bg-green-500/10 border border-green-500/20 rounded-full flex items-center justify-center text-green-400 mx-auto">
                          <Battery className="w-7 h-7" />
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-slate-100">Battery Status</h4>
                          <p className="text-xs text-slate-400 mt-1 font-mono">Simulated Battery Profile: Healthy</p>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-400 font-mono bg-black p-2 rounded-xl border border-white/5">
                          <div>Charge Level: <strong className="text-green-400">82%</strong></div>
                          <div>Temp: <strong className="text-slate-200">29°C</strong></div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Simulated Android volume overlay */}
            {showVolumeOverlay && (
              <div className="absolute right-4 top-16 z-50 bg-[#0d0d0d]/90 backdrop-blur-md border border-white/5 rounded-2xl p-3 flex flex-col items-center space-y-2 shadow-xl">
                {volumeLevel === 0 ? <VolumeX className="w-4 h-4 text-slate-400" /> : <Volume2 className="w-4 h-4 text-cyan-400" />}
                <div className="h-20 w-1.5 bg-slate-800 rounded-full relative">
                  <div 
                    className="absolute bottom-0 inset-x-0 bg-cyan-400 rounded-full" 
                    style={{ height: `${volumeLevel}%` }}
                  />
                </div>
                <span className="text-[9px] font-mono text-cyan-400 font-bold">{volumeLevel}%</span>
              </div>
            )}

            {/* Simulated Android Gestures Navigation Bar Bottom */}
            <div className="h-10 bg-[#030303] flex items-center justify-center border-t border-white/5 z-30 select-none">
              <button
                onClick={() => setLocked(true)}
                className="w-24 h-1.5 bg-slate-800 hover:bg-slate-700 rounded-full transition-colors"
                title="Press to lock phone"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
