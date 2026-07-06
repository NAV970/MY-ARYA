import React from 'react';
import { AppSettings, VoiceOption } from '../types';
import { X, Volume2, ShieldCheck, Zap, Info, Settings, Eye, Sliders, Bell } from 'lucide-react';

interface SettingsPanelProps {
  settings: AppSettings;
  onChange: (settings: AppSettings) => void;
  onClose: () => void;
  voices: VoiceOption[];
}

export default function SettingsPanel({ settings, onChange, onClose, voices }: SettingsPanelProps) {
  const handleToggle = (key: keyof AppSettings) => {
    onChange({
      ...settings,
      [key]: !settings[key]
    });
  };

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange({
      ...settings,
      speechSpeed: parseFloat(e.target.value)
    });
  };

  const handleVoiceSelect = (voiceId: string) => {
    onChange({
      ...settings,
      voiceId
    });
  };

  const handleLanguageSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onChange({
      ...settings,
      language: e.target.value
    });
  };

  return (
    <div className="absolute inset-0 bg-[#030303]/90 backdrop-blur-xl z-50 flex flex-col p-6 overflow-y-auto border-t border-white/5 font-sans" id="settings-panel">
      {/* Settings Header */}
      <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-5">
        <div className="flex items-center space-x-2">
          <Settings className="w-5 h-5 text-cyan-400" />
          <h2 className="text-lg font-bold text-slate-100 tracking-wide uppercase">ARYA App Settings</h2>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 glass-panel hover:bg-white/10 rounded-full text-slate-400 hover:text-slate-100 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="space-y-6 flex-1 text-slate-200">
        {/* API Key Info */}
        <div className="p-4 bg-cyan-950/20 border border-cyan-500/20 rounded-xl flex items-start space-x-3">
          <Info className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
          <div className="text-xs text-cyan-300 leading-relaxed">
            <span className="font-semibold block mb-1">Secrets Integration</span>
            Your Gemini API Key is configured automatically in the AI Studio cloud sandbox. 
            ARYA connects through a secure WebSocket proxy keeping your secrets safe from the client.
          </div>
        </div>

        {/* Voice Select */}
        <div className="space-y-2">
          <div className="flex items-center space-x-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">
            <Volume2 className="w-4 h-4 text-cyan-500" />
            <span>Voice Options (Gemini Prebuilts)</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {voices.map((voice) => (
              <button
                key={voice.id}
                onClick={() => handleVoiceSelect(voice.id)}
                className={`p-3 rounded-xl border text-left transition-all relative ${
                  settings.voiceId === voice.id
                    ? 'bg-cyan-500/10 border-cyan-400 text-cyan-300'
                    : 'bg-[#0a0a0a] border-white/5 hover:border-white/10 text-slate-400 hover:text-slate-200'
                }`}
              >
                <div className="font-semibold text-sm">{voice.name}</div>
                <div className="text-[10px] uppercase opacity-70 mt-0.5">{voice.gender}</div>
                <div className="text-[10px] opacity-60 leading-tight mt-1 truncate">{voice.description}</div>
                {settings.voiceId === voice.id && (
                  <div className="absolute right-2 top-2 w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Slider Speech Speed */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-400 uppercase tracking-wider">
            <div className="flex items-center space-x-1.5">
              <Sliders className="w-4 h-4 text-cyan-500" />
              <span>Speech Delivery Speed</span>
            </div>
            <span className="text-cyan-400 font-mono text-xs">{settings.speechSpeed.toFixed(1)}x</span>
          </div>
          <input
            type="range"
            min="0.5"
            max="2.0"
            step="0.1"
            value={settings.speechSpeed}
            onChange={handleSliderChange}
            className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
          />
          <div className="flex justify-between text-[10px] text-slate-500 font-mono">
            <span>0.5x (Slow)</span>
            <span>1.0x (Normal)</span>
            <span>2.0x (Fast)</span>
          </div>
        </div>

        {/* Wake Word, Language, Notifications */}
        <div className="space-y-3 pt-2">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
            Assistant Behavior
          </div>

          {/* Hey Arya wake word */}
          <div className="flex items-center justify-between p-3 bg-[#0a0a0a] rounded-xl border border-white/5">
            <div>
              <div className="text-sm font-semibold text-slate-200">"Hey Arya" Wake Word</div>
              <div className="text-xs text-slate-400">Trigger continuous voice stream hands-free</div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={settings.wakeWordEnabled}
                onChange={() => handleToggle('wakeWordEnabled')}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-slate-300 after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-cyan-500"></div>
            </label>
          </div>

          {/* Language Selector */}
          <div className="flex items-center justify-between p-3 bg-[#0a0a0a] rounded-xl border border-white/5">
            <div>
              <div className="text-sm font-semibold text-slate-200">Conversation Language</div>
              <div className="text-xs text-slate-400">Primary dialect of the assistant</div>
            </div>
            <select
              value={settings.language}
              onChange={handleLanguageSelect}
              className="bg-[#030303] text-slate-200 text-xs rounded-lg border border-white/5 p-1.5 focus:border-cyan-400 focus:outline-none font-sans"
            >
              <option value="en-US">English (US)</option>
              <option value="en-GB">English (UK)</option>
              <option value="es-ES">Español (ES)</option>
              <option value="fr-FR">Français (FR)</option>
              <option value="de-DE">Deutsch (DE)</option>
              <option value="ja-JP">日本語 (JP)</option>
            </select>
          </div>

          {/* Persistent notification */}
          <div className="flex items-center justify-between p-3 bg-[#0a0a0a] rounded-xl border border-white/5">
            <div className="flex items-start space-x-2">
              <Bell className="w-4 h-4 text-cyan-500 shrink-0 mt-0.5" />
              <div>
                <div className="text-sm font-semibold text-slate-200">Persistent Notification</div>
                <div className="text-xs text-slate-400">Maintains Foreground Service connection</div>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={settings.notificationEnabled}
                onChange={() => handleToggle('notificationEnabled')}
                className="sr-only peer"
              />
              <div className="w-9 h-5 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-slate-300 after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-cyan-500"></div>
            </label>
          </div>
        </div>

        {/* Android Optimization Bypass */}
        <div className="space-y-3 pt-2">
          <div className="flex items-center space-x-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">
            <ShieldCheck className="w-4 h-4 text-cyan-500" />
            <span>Android Execution Profile</span>
          </div>

          <div className="p-3 bg-[#0a0a0a] rounded-xl border border-white/5 flex flex-col space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-semibold text-slate-200">Ignore Battery Optimization</div>
                <div className="text-xs text-slate-400">Keep mic and service running with screen OFF</div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.batteryOptimizationBypass}
                  onChange={() => handleToggle('batteryOptimizationBypass')}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-slate-300 after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-cyan-500"></div>
              </label>
            </div>

            <div className="flex flex-col space-y-1.5 text-[10px] text-slate-400 bg-[#030303] p-2.5 rounded-lg border border-white/5 font-mono">
              <div className="flex items-center justify-between">
                <span>WakeLock Type:</span>
                <span className="text-cyan-400 font-semibold">PARTIAL_WAKE_LOCK</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Foreground Audio Route:</span>
                <span className="text-cyan-400 font-semibold">AudioManager.STREAM_VOICE_CALL</span>
              </div>
              <div className="flex items-center justify-between">
                <span>MediaSession Active:</span>
                <span className="text-green-400 font-semibold">TRUE</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Done Button */}
      <button
        onClick={onClose}
        className="w-full mt-6 py-3 bg-gradient-to-r from-cyan-600 to-purple-600 hover:from-cyan-500 hover:to-purple-500 text-[#030303] font-bold text-sm rounded-xl tracking-wider transition-all shadow-lg shadow-cyan-500/20 uppercase"
      >
        Apply Configurations
      </button>
    </div>
  );
}
