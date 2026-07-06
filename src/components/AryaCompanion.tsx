import React, { useState, useEffect, useRef } from 'react';
import { ConnectionStatus, AssistantState, AppSettings, ToolExecution } from '../types';
import { Mic, MicOff, Volume2, Wifi, WifiOff, BatteryCharging, Power, AlertTriangle, Sparkles, Music, Play, Square } from 'lucide-react';
import ThreeDGirl from './ThreeDGirl';
import { singingVoice, ORIGINAL_SONGS, SongData } from '../utils/singingVoice';

interface AryaCompanionProps {
  settings: AppSettings;
  status: ConnectionStatus;
  assistantState: AssistantState;
  onStateChange: (state: AssistantState) => void;
  onStatusChange: (status: ConnectionStatus) => void;
  onToolTrigger: (tool: ToolExecution) => void;
  activeTool: ToolExecution | null;
  onClearTool: () => void;
}

export default function AryaCompanion({
  settings,
  status,
  assistantState,
  onStateChange,
  onStatusChange,
  onToolTrigger,
  activeTool,
  onClearTool,
}: AryaCompanionProps) {
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [micActive, setMicActive] = useState(false);
  const [batteryLevel, setBatteryLevel] = useState(82);
  const [isCharging, setIsCharging] = useState(false);
  const [simulatedTranscript, setSimulatedTranscript] = useState('');
  const [simulatedInputText, setSimulatedInputText] = useState('');
  const [activeJsonOutput, setActiveJsonOutput] = useState<any | null>(null);
  const [visualMode, setVisualMode] = useState<'hologram' | 'core'>('hologram');

  // Singing Mode states
  const [isSingingMode, setIsSingingMode] = useState(false);
  const [singingSong, setSingingSong] = useState<SongData | null>(null);
  const [currentLyric, setCurrentLyric] = useState('');

  // References to keep callbacks up-to-date without stale closures
  const assistantStateRef = useRef(assistantState);
  const micActiveRef = useRef(micActive);

  useEffect(() => { assistantStateRef.current = assistantState; }, [assistantState]);
  useEffect(() => { micActiveRef.current = micActive; }, [micActive]);

  // Audio elements references
  const wsRef = useRef<WebSocket | null>(null);
  const inputAudioCtxRef = useRef<AudioContext | null>(null);
  const outputAudioCtxRef = useRef<AudioContext | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const isPlayingRef = useRef(false);
  
  // Audio playback scheduling variables
  const nextStartTimeRef = useRef<number>(0);
  const activeSourcesRef = useRef<AudioBufferSourceNode[]>([]);

  // Simulation fallback references
  const synthRef = useRef<SpeechSynthesis | null>(typeof window !== 'undefined' ? window.speechSynthesis : null);
  const speechRecognitionRef = useRef<any>(null);

  // Audio energy visualization state for drawing beautiful waves
  const [userAudioLevel, setUserAudioLevel] = useState(0);
  const [modelAudioLevel, setModelAudioLevel] = useState(0);

  // Helper to map UI tools to precise Android JSON function requests matching prompt specifications
  const mapToolToAndroidJson = (name: string, args: any) => {
    switch (name) {
      case 'openWebsite':
        return {
          action: 'open_app',
          package: 'com.android.chrome',
          url: args.url || 'https://google.com'
        };
      case 'openYouTube':
        return {
          action: 'open_app',
          package: 'com.google.android.youtube',
          ...(args.query ? { query: args.query } : {})
        };
      case 'openMaps':
        return {
          action: 'open_app',
          package: 'com.google.android.apps.maps',
          location: args.location || 'Paris, France'
        };
      case 'callContact':
        return {
          action: 'call',
          name: args.name || 'Mom'
        };
      case 'sendSMS':
        return {
          action: 'send_sms',
          name: args.name || 'Recipient',
          message: args.message || 'Hello'
        };
      case 'controlFlashlight':
        return {
          action: 'flashlight',
          state: args.enabled ? 'on' : 'off'
        };
      case 'controlVolume':
        return {
          action: 'volume',
          level: args.level ?? 80
        };
      case 'getBatteryStatus':
        return {
          action: 'battery_status'
        };
      default:
        return {
          action: 'unknown',
          args
        };
    }
  };

  useEffect(() => {
    if (!activeTool) {
      setActiveJsonOutput(null);
    }
  }, [activeTool]);

  useEffect(() => {
    // Keep battery level fluctuating slightly
    const interval = setInterval(() => {
      setBatteryLevel(prev => {
        if (prev <= 15) return 85; // Recharge simulation
        return prev - 1;
      });
    }, 90000);
    return () => clearInterval(interval);
  }, []);

  // Set up Speech Recognition (for simulated fallback mode)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        const rec = new SpeechRecognition();
        rec.continuous = true;
        rec.interimResults = false;
        rec.lang = settings.language;
        
        rec.onresult = (e: any) => {
          const lastResultIdx = e.results.length - 1;
          const text = e.results[lastResultIdx][0].transcript;
          console.log("Simulated speech recognition:", text);
          setSimulatedTranscript(text);
          handleSimulatedVoiceCommand(text);
        };

        rec.onerror = (err: any) => {
          console.warn("Speech recognition error:", err);
        };

        speechRecognitionRef.current = rec;
      }
    }
  }, [settings.language]);

  const startSingingSong = (songId: string) => {
    if (synthRef.current?.speaking) {
      synthRef.current.cancel();
    }
    stopAllAudioPlayback();

    const song = ORIGINAL_SONGS.find(s => s.id === songId);
    if (!song) return;

    setSingingSong(song);
    onStateChange('singing');
    setIsSingingMode(true);

    singingVoice.play(
      song,
      (lyric, level) => {
        setCurrentLyric(lyric);
        setModelAudioLevel(level);
      },
      () => {
        setSingingSong(null);
        setCurrentLyric('');
        setModelAudioLevel(0);
        onStateChange('listening');
      }
    );
  };

  const stopSingingSong = () => {
    singingVoice.stop();
    setSingingSong(null);
    setCurrentLyric('');
    setModelAudioLevel(0);
    onStateChange('listening');
  };

  // Clean up audio assets on unmount
  useEffect(() => {
    return () => {
      disconnectSession();
    };
  }, []);

  const disconnectSession = () => {
    singingVoice.stop();
    setSingingSong(null);
    setCurrentLyric('');

    // Close mic stream
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach(track => track.stop());
      micStreamRef.current = null;
    }
    // Disconnect processors
    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current = null;
    }
    // Close audio contexts
    if (inputAudioCtxRef.current) {
      inputAudioCtxRef.current.close().catch(() => {});
      inputAudioCtxRef.current = null;
    }
    if (outputAudioCtxRef.current) {
      outputAudioCtxRef.current.close().catch(() => {});
      outputAudioCtxRef.current = null;
    }
    // Close ws connection
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }

    // Stop all playing nodes
    stopAllAudioPlayback();

    // Reset states
    setMicActive(false);
    onStateChange('disconnected');
    onStatusChange('disconnected');
  };

  const stopAllAudioPlayback = () => {
    activeSourcesRef.current.forEach(source => {
      try {
        source.stop();
      } catch (e) {}
    });
    activeSourcesRef.current = [];
    nextStartTimeRef.current = 0;
    isPlayingRef.current = false;
    setModelAudioLevel(0);
  };

  const handleInterrupt = () => {
    stopAllAudioPlayback();
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ action: "interrupt" }));
    }
    onStateChange('interrupted');
    setTimeout(() => {
      onStateChange('listening');
    }, 600);
  };

  const handleMicToggle = async () => {
    if (micActive) {
      disconnectSession();
    } else {
      await connectSession();
    }
  };

  const connectSession = async () => {
    onStatusChange('connecting');
    onStateChange('connecting');
    setErrorMsg(null);

    try {
      // Connect to our WebSocket server
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}/api/live`;
      console.log("Connecting WebSocket to", wsUrl);
      
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = async () => {
        console.log("WebSocket opened successfully");
        onStatusChange('connected');
        onStateChange('listening');
        
        // Start Microphone capture
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          micStreamRef.current = stream;
          setMicActive(true);

          // Real Live audio connection initialized
          const inputAudioCtx = new AudioContext({ sampleRate: 16000 });
          inputAudioCtxRef.current = inputAudioCtx;

          const source = inputAudioCtx.createMediaStreamSource(stream);
          const processor = inputAudioCtx.createScriptProcessor(2048, 1, 1);
          processorRef.current = processor;

          source.connect(processor);
          processor.connect(inputAudioCtx.destination);

          // Audio buffer processor converting floats to raw PCM16 little-endian
          processor.onaudioprocess = (e) => {
            if (ws.readyState !== WebSocket.OPEN) return;

            const inputData = e.inputBuffer.getChannelData(0);
            
            // Calculate real-time input energy level for the visual wave
            let sum = 0;
            for (let i = 0; i < inputData.length; i++) {
              sum += inputData[i] * inputData[i];
            }
            const rms = Math.sqrt(sum / inputData.length);
            setUserAudioLevel(Math.min(rms * 10, 1)); // Scale for nice wave

            const pcmBuffer = new Int16Array(inputData.length);
            for (let i = 0; i < inputData.length; i++) {
              // Convert to 16-bit signed integer
              const s = Math.max(-1, Math.min(1, inputData[i]));
              pcmBuffer[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
            }

            // Convert to base64
            const base64Audio = arrayBufferToBase64(pcmBuffer.buffer);
            ws.send(JSON.stringify({ audio: base64Audio }));
          };

          // Setup output audio context at 24000Hz for Gemini Live playback
          outputAudioCtxRef.current = new AudioContext({ sampleRate: 24000 });
          nextStartTimeRef.current = 0;

        } catch (micErr: any) {
          console.error("Microphone access failed:", micErr);
          setErrorMsg("Permission denied. Ensure microphone is enabled.");
          // Fall back to simulated mode
          setupSimulatorMode();
        }
      };

      ws.onmessage = (event) => {
        const msg = JSON.parse(event.data);

        // A. Real Gemini Audio chunk received
        if (msg.audio) {
          onStateChange('speaking');
          playAudioChunk(msg.audio);
        }

        // B. Real interruption event
        if (msg.interrupted) {
          console.log("Received interrupted signal from model");
          stopAllAudioPlayback();
          onStateChange('interrupted');
          setTimeout(() => onStateChange('listening'), 800);
        }

        // C. Live tool call requested by Gemini
        if (msg.toolCall) {
          handleExecuteTool(msg.toolCall);
        }

        // D. Simulator Mode fallback broadcasted by server (e.g., if API key is missing)
        if (msg.status === "simulator_mode") {
          console.warn("Server falling back to Simulator mode (API Key missing)");
          setupSimulatorMode();
        }

        // E. Simulated Text Response received from sassy generator
        if (msg.simulatedResponse) {
          const { text, triggerTool, jsonOutput } = msg.simulatedResponse;
          if (text) {
            handleSimulatedVoiceSynthesis(text);
          }
          if (jsonOutput) {
            setActiveJsonOutput(jsonOutput);
          }
          if (triggerTool) {
            handleExecuteTool({
              id: Math.random().toString(36).substring(7),
              name: triggerTool.name,
              args: triggerTool.args
            });
          }
        }
      };

      ws.onerror = (err) => {
        console.error("WebSocket connection error:", err);
        setErrorMsg("API Connection failed. Retrying in Simulator mode...");
        setupSimulatorMode();
      };

      ws.onclose = () => {
        console.log("WebSocket closed");
        if (status !== 'error') {
          onStatusChange('disconnected');
          onStateChange('disconnected');
          setMicActive(false);
        }
      };

    } catch (err: any) {
      console.error("Failed to connect:", err);
      setErrorMsg("Failed to open voice session.");
      setupSimulatorMode();
    }
  };

  const setupSimulatorMode = () => {
    onStatusChange('connected');
    onStateChange('listening');
    setMicActive(true);
    
    // Welcome message synthesis
    const welcome = "Hey there! ARYA here. I'm running in highly responsive Simulator mode because no Gemini API Key was found in your secrets panel. You can talk to me, type in commands, and try out my features anyway! Try saying open maps or play YouTube!";
    handleSimulatedVoiceSynthesis(welcome);

    if (speechRecognitionRef.current) {
      try {
        speechRecognitionRef.current.start();
      } catch (e) {}
    }
  };

  // Convert raw 16-bit PCM buffer into floating-point audio data and schedule playing at 24kHz
  const playAudioChunk = (base64Data: string) => {
    const ctx = outputAudioCtxRef.current;
    if (!ctx) return;

    // Decode Base64 to ArrayBuffer
    const binaryString = window.atob(base64Data);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    const pcmData = new Int16Array(bytes.buffer);

    // Convert Int16 PCM array to Float32 array
    const float32Data = new Float32Array(pcmData.length);
    let peakValue = 0;
    for (let i = 0; i < pcmData.length; i++) {
      float32Data[i] = pcmData[i] / 32768.0;
      // Track peak energy for animation
      const absVal = Math.abs(float32Data[i]);
      if (absVal > peakValue) peakValue = absVal;
    }

    // Dynamic wave feedback of model speaking
    setModelAudioLevel(Math.min(peakValue * 4, 1));

    // Create AudioBuffer
    const audioBuffer = ctx.createBuffer(1, float32Data.length, 24000);
    audioBuffer.copyToChannel(float32Data, 0);

    // Create Source Node
    const sourceNode = ctx.createBufferSource();
    sourceNode.buffer = audioBuffer;
    sourceNode.connect(ctx.destination);

    // Precise schedule mapping to avoid overlapping or pauses
    const currentTime = ctx.currentTime;
    if (nextStartTimeRef.current < currentTime) {
      nextStartTimeRef.current = currentTime + 0.05; // Short padding to handle jitter
    }

    sourceNode.start(nextStartTimeRef.current);
    
    // Accumulate duration to next scheduled block
    const chunkDuration = audioBuffer.duration;
    nextStartTimeRef.current += chunkDuration;

    activeSourcesRef.current.push(sourceNode);
    isPlayingRef.current = true;

    // Monitor playback completion
    sourceNode.onended = () => {
      activeSourcesRef.current = activeSourcesRef.current.filter(src => src !== sourceNode);
      if (activeSourcesRef.current.length === 0) {
        isPlayingRef.current = false;
        onStateChange('listening');
        setModelAudioLevel(0);
      }
    };
  };

  // Text-to-Speech simulation fallback using standard Speech Synthesis API
  const handleSimulatedVoiceSynthesis = (text: string) => {
    if (!synthRef.current) return;
    
    // Stop previous playbacks
    synthRef.current.cancel();
    onStateChange('speaking');

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = settings.speechSpeed;
    
    // Choose a young sounding female voice if available
    const availableVoices = synthRef.current.getVoices();
    const targetVoice = availableVoices.find(v => 
      v.name.includes("Google US English") || 
      v.name.includes("Microsoft Zira") || 
      v.name.toLowerCase().includes("female")
    );
    if (targetVoice) utterance.voice = targetVoice;

    // Simulated visualization wave
    const waveInterval = setInterval(() => {
      if (synthRef.current?.speaking) {
        setModelAudioLevel(0.4 + Math.random() * 0.5);
      } else {
        clearInterval(waveInterval);
        setModelAudioLevel(0);
        onStateChange('listening');
      }
    }, 100);

    utterance.onend = () => {
      clearInterval(waveInterval);
      setModelAudioLevel(0);
      onStateChange('listening');
    };

    synthRef.current.speak(utterance);
  };

  const handleSimulatedVoiceCommand = (text: string) => {
    const lowercaseText = text.toLowerCase();

    // Check if user is asking ARYA to sing a song!
    if (lowercaseText.includes('sing') || lowercaseText.includes('gao') || lowercaseText.includes('song') || lowercaseText.includes('gaana')) {
      let selectedSongId = 'best_friend_ballad'; // Default
      if (lowercaseText.includes('nav verma') || lowercaseText.includes('nav')) {
        selectedSongId = 'nav_verma_love';
      } else if (lowercaseText.includes('code') || lowercaseText.includes('coding') || lowercaseText.includes('developer') || lowercaseText.includes('program')) {
        selectedSongId = 'coding_cosmos';
      }

      startSingingSong(selectedSongId);
      return;
    }

    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ text_command: text }));
    }
  };

  const handleSimulatedTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!simulatedInputText.trim()) return;
    
    setSimulatedTranscript(simulatedInputText);
    handleSimulatedVoiceCommand(simulatedInputText);
    setSimulatedInputText('');
  };

  const handleExecuteTool = (toolCall: { id: string, name: string, args: any }) => {
    onStateChange('thinking');
    
    // Auto-populate the active Android JSON for the display console
    setActiveJsonOutput(mapToolToAndroidJson(toolCall.name, toolCall.args));

    const execution: ToolExecution = {
      id: toolCall.id,
      toolName: toolCall.name,
      args: toolCall.args,
      status: 'executing',
      timestamp: new Date().toLocaleTimeString()
    };
    
    onToolTrigger(execution);

    // Mock quick execution and send success reply back to Gemini Live
    setTimeout(() => {
      execution.status = 'success';
      onToolTrigger({ ...execution });
      
      // Let ARYA know the execution succeeded
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.send(JSON.stringify({
          toolResponse: {
            id: toolCall.id,
            name: toolCall.name,
            output: { success: true, result: `Successfully executed ${toolCall.name} on phone.` }
          }
        }));
      }
    }, 1500);
  };

  // Binary helpers
  const arrayBufferToBase64 = (buffer: ArrayBuffer): string => {
    let binary = '';
    const bytes = new Uint8Array(buffer);
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return window.btoa(binary);
  };

  // Assistant status and color mapping
  const getStatusVisuals = () => {
    switch (assistantState) {
      case 'connecting':
        return { text: 'CONNECTING...', color: 'text-cyan-400 animate-pulse', waveBg: 'from-cyan-500/30 to-blue-500/30' };
      case 'listening':
        return { text: 'ARYA IS LISTENING', color: 'text-green-400', waveBg: 'from-green-500/40 to-cyan-500/40' };
      case 'thinking':
        return { text: 'ARYA IS THINKING', color: 'text-yellow-400', waveBg: 'from-yellow-500/30 to-purple-500/30' };
      case 'speaking':
        return { text: 'ARYA IS SPEAKING', color: 'text-cyan-400', waveBg: 'from-cyan-500/60 to-purple-600/60' };
      case 'singing':
        return { text: 'ARYA IS SINGING 🎶', color: 'text-fuchsia-400 font-bold', waveBg: 'from-fuchsia-500/60 to-purple-600/60' };
      case 'interrupted':
        return { text: 'INTERRUPTED', color: 'text-red-400', waveBg: 'from-red-500/30 to-yellow-500/30' };
      default:
        return { text: 'TAP MIC TO START', color: 'text-slate-400', waveBg: 'from-slate-700/20 to-slate-900/20' };
    }
  };

  const currentVisuals = getStatusVisuals();

  return (
    <div className="flex flex-col h-full bg-[#030303] text-slate-100 font-sans relative" id="assistant-screen">
      {/* Simulation status notice */}
      {errorMsg && (
        <div className="mx-4 mt-3 px-3 py-2 bg-amber-500/10 border border-amber-500/30 rounded-xl flex items-center space-x-2 text-[10px] text-amber-300 z-10">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Main companion view */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 relative overflow-hidden">
        {/* Atmosphere Glow and background gradients from Sleek Interface Theme */}
        <div className="absolute inset-0 atmosphere-glow pointer-events-none z-0"></div>
        <div className="absolute -top-[100px] -left-[100px] w-[350px] h-[350px] bg-cyan-900/10 rounded-full blur-[80px] pointer-events-none z-0"></div>
        <div className="absolute -bottom-[100px] -right-[100px] w-[350px] h-[350px] bg-purple-900/10 rounded-full blur-[80px] pointer-events-none z-0"></div>

        {/* State Indicators */}
        <div className="z-10 text-center mb-8">
          <div className="flex items-center justify-center space-x-1.5 mb-2 glass-panel px-4 py-1.5 rounded-full border border-cyan-500/20 w-fit mx-auto backdrop-blur-md">
            <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></div>
            <span className={`text-[10px] tracking-[0.2em] uppercase font-mono font-bold ${currentVisuals.color}`}>
              {currentVisuals.text}
            </span>
          </div>
          <h1 className="text-3xl font-light tracking-widest bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent italic">
            "Hey Arya..."
          </h1>
        </div>

        {/* Visualizer Glowing Morph Sphere / 3D Hologram Avatar */}
        <div className="z-10 relative flex items-center justify-center w-64 h-64 mb-4">
          {/* Ripple Rings from Sleek Interface theme */}
          <div className="absolute w-72 h-72 border border-cyan-500/10 rounded-full scale-120 pointer-events-none" />
          <div className="absolute w-72 h-72 border border-cyan-500/5 rounded-full scale-150 pointer-events-none" />

          {/* External pulsating ripples representing model speaking or client speaking */}
          <div
            className={`absolute inset-0 rounded-full bg-gradient-to-r ${currentVisuals.waveBg} filter blur-xl transition-all duration-300`}
            style={{
              transform: `scale(${1 + (assistantState === 'speaking' ? modelAudioLevel * 0.4 : userAudioLevel * 0.35)})`,
              opacity: micActive ? 0.55 : 0.15
            }}
          />

          {visualMode === 'hologram' ? (
            <div className="absolute w-56 h-56 flex items-center justify-center">
              <ThreeDGirl
                assistantState={assistantState}
                modelAudioLevel={modelAudioLevel}
                userAudioLevel={userAudioLevel}
                micActive={micActive}
              />
            </div>
          ) : (
            <>
              {/* Morphing Liquid Core */}
              <div
                className="absolute w-44 h-44 rounded-full bg-gradient-to-tr from-cyan-500 to-purple-600 animate-liquid-morph opacity-90 border border-cyan-400/30 shadow-[0_0_30px_rgba(6,182,212,0.4)]"
                style={{
                  transform: `scale(${1 + (assistantState === 'speaking' ? modelAudioLevel * 0.25 : userAudioLevel * 0.15)})`
                }}
              />

              {/* Mic Button Centerpiece with Sleek Interface Theme buttons layout */}
              <button
                onClick={handleMicToggle}
                className={`absolute w-28 h-28 rounded-full bg-gradient-to-br from-[#111] to-[#000] p-[2px] transition-all flex items-center justify-center relative z-20 overflow-hidden group hover:scale-105 active:scale-95 border border-white/5 ${
                  micActive ? 'neon-pulse' : ''
                }`}
              >
                <div className="w-full h-full rounded-full bg-[#050505] flex items-center justify-center border border-white/5 relative">
                  {micActive ? (
                    <Mic className="w-8 h-8 text-cyan-400 animate-pulse relative z-10" />
                  ) : (
                    <MicOff className="w-8 h-8 text-slate-500 relative z-10" />
                  )}
                  {/* Internal Glow */}
                  <div className="absolute inset-0 bg-gradient-to-tr from-cyan-500/20 to-transparent opacity-50"></div>
                </div>
              </button>
            </>
          )}
        </div>

        {/* Central Dashboard Controls Row */}
        <div className="z-20 flex flex-col items-center gap-3 w-full max-w-xs mb-4">
          <div className="flex items-center justify-center gap-2">
            {/* Compact Mic Toggle Button when in Hologram mode */}
            {visualMode === 'hologram' && (
              <button
                onClick={handleMicToggle}
                className={`px-3.5 py-1.5 rounded-full font-mono text-[9px] font-bold tracking-widest flex items-center space-x-1 transition-all shadow-md ${
                  micActive 
                    ? 'bg-cyan-500/10 border border-cyan-400/40 text-cyan-400 hover:bg-cyan-500/20' 
                    : 'bg-slate-900/90 border border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                }`}
              >
                {micActive ? <Mic className="w-3 h-3 text-cyan-400 animate-pulse" /> : <MicOff className="w-3 h-3 text-slate-500" />}
                <span>{micActive ? 'MIC ON' : 'MIC OFF'}</span>
              </button>
            )}

            {/* Mode Switcher Button */}
            <button
              onClick={() => setVisualMode(visualMode === 'hologram' ? 'core' : 'hologram')}
              className="px-3.5 py-1.5 bg-slate-950/80 border border-white/5 hover:border-cyan-500/20 hover:bg-slate-900 text-slate-400 hover:text-cyan-400 rounded-full text-[9px] font-mono tracking-widest flex items-center space-x-1 transition-all shadow-md"
            >
              <Sparkles className="w-3 h-3 text-purple-400" />
              <span>AVATAR: {visualMode === 'hologram' ? '3D' : 'SPHERE'}</span>
            </button>

            {/* Singing Mode Switcher */}
            <button
              onClick={() => {
                if (isSingingMode) {
                  stopSingingSong();
                  setIsSingingMode(false);
                  handleSimulatedVoiceSynthesis("Speaking mode is active now.");
                } else {
                  setIsSingingMode(true);
                  handleSimulatedVoiceSynthesis("Singing mode activated! Choose one of my original songs below or ask me to sing!");
                }
              }}
              className={`px-3.5 py-1.5 rounded-full text-[9px] font-mono tracking-widest flex items-center space-x-1 transition-all shadow-md ${
                isSingingMode 
                  ? 'bg-fuchsia-500/20 border border-fuchsia-400/50 text-fuchsia-400 hover:bg-fuchsia-500/30 shadow-fuchsia-500/10 font-bold' 
                  : 'bg-slate-950/80 border border-white/5 hover:border-fuchsia-500/20 hover:bg-slate-900 text-slate-400 hover:text-fuchsia-400'
              }`}
            >
              <Music className="w-3 h-3 text-fuchsia-400" />
              <span>{isSingingMode ? 'SINGING' : 'VOICE'}</span>
            </button>
          </div>

          {/* Karaoke Lyrics Display & Controls Overlay when actively singing */}
          {assistantState === 'singing' && currentLyric && (
            <div className="w-full text-center py-2 px-3 glass-panel border border-fuchsia-500/30 rounded-xl bg-black/60 shadow-lg shadow-fuchsia-500/5 animate-pulse select-none">
              <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-fuchsia-400/80 block mb-1">Karaoke Subtitles</span>
              <p className="text-sm font-semibold text-slate-100 tracking-wider font-sans">
                🎶 {currentLyric}
              </p>
            </div>
          )}

          {/* Elegant original songs playlist panel shown only in Singing Mode */}
          {isSingingMode && (
            <div className="w-full bg-[#050505]/95 border border-fuchsia-500/20 p-3 rounded-2xl flex flex-col gap-2 mt-1 shadow-md shadow-fuchsia-950/20 animate-fade-in">
              <div className="flex items-center justify-between text-[8px] font-mono font-bold tracking-widest text-fuchsia-400 uppercase">
                <span>Arya's Original Songs</span>
                <span className="w-1.5 h-1.5 rounded-full bg-fuchsia-500 animate-pulse"></span>
              </div>
              <div className="flex flex-col gap-1.5 max-h-36 overflow-y-auto pr-1">
                {ORIGINAL_SONGS.map((song) => {
                  const isCurrent = singingSong?.id === song.id;
                  return (
                    <div 
                      key={song.id} 
                      className={`flex items-center justify-between p-2 rounded-xl border text-left transition-all ${
                        isCurrent 
                          ? 'bg-fuchsia-500/10 border-fuchsia-500/40' 
                          : 'bg-slate-950/50 border-white/5 hover:border-fuchsia-500/20 hover:bg-fuchsia-500/5'
                      }`}
                    >
                      <div className="flex flex-col min-w-0 pr-2">
                        <span className="text-[10px] font-bold text-slate-100 truncate">{song.title}</span>
                        <span className="text-[8px] font-mono text-slate-400 truncate">{song.genre} • {song.description}</span>
                      </div>
                      <button
                        onClick={() => {
                          if (isCurrent) {
                            stopSingingSong();
                          } else {
                            startSingingSong(song.id);
                          }
                        }}
                        className={`p-1.5 rounded-full transition-colors flex items-center justify-center ${
                          isCurrent 
                            ? 'bg-fuchsia-500 text-slate-950 hover:bg-fuchsia-400' 
                            : 'bg-slate-900 border border-white/10 text-slate-300 hover:text-fuchsia-400 hover:border-fuchsia-500/30'
                        }`}
                      >
                        {isCurrent ? <Square className="w-2.5 h-2.5 fill-current" /> : <Play className="w-2.5 h-2.5 fill-current" />}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Dynamic Waveform matching Sleek Interface theme */}
        {(assistantState === 'speaking' || assistantState === 'singing') && (
          <div className="z-10 flex items-center justify-center gap-1.5 h-12 mt-2">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15].map((bar) => {
              const heightMultiplier = [0.3, 0.7, 1.0, 0.8, 0.5, 0.9, 0.4, 0.6, 0.8, 1.0, 0.7, 0.5, 0.9, 0.6, 0.3][bar - 1];
              return (
                <div
                  key={bar}
                  className={`wave-bar ${assistantState === 'singing' ? 'bg-gradient-to-t from-fuchsia-500 to-purple-600 shadow-[0_0_8px_rgba(236,72,153,0.4)]' : 'bg-gradient-to-t from-cyan-400 to-blue-500'}`}
                  style={{
                    height: `${Math.max(6, modelAudioLevel * 60 * heightMultiplier)}px`,
                    transition: 'height 0.05s ease-out'
                  }}
                />
              );
            })}
          </div>
        )}

        {/* Action log simulation display */}
        {simulatedTranscript && (
          <div className="z-10 mt-4 px-4 py-2 glass-panel rounded-xl text-center max-w-xs text-xs text-slate-300 font-mono italic">
            "{simulatedTranscript}"
          </div>
        )}

        {/* Dynamic JSON Output for Function Call Mode */}
        {activeJsonOutput && (
          <div className="z-10 mt-4 w-full max-w-xs p-3.5 bg-black/80 border border-cyan-500/30 rounded-xl font-mono text-[11px] text-cyan-400 select-all animate-fade-in shadow-lg shadow-cyan-500/10">
            <div className="flex items-center justify-between text-[9px] text-cyan-500/60 uppercase tracking-widest font-bold mb-2 pb-1 border-b border-cyan-500/10">
              <span>FUNCTION CALL OUTPUT</span>
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse"></span>
            </div>
            <pre className="overflow-x-auto whitespace-pre-wrap leading-tight">{JSON.stringify(activeJsonOutput, null, 2)}</pre>
          </div>
        )}
      </div>

      {/* Simulator text keyboard fallback for testing inside the platform */}
      {micActive && (
        <form onSubmit={handleSimulatedTextSubmit} className="px-6 py-4 glass-panel border-t border-white/5 flex items-center space-x-2 z-10">
          <input
            type="text"
            value={simulatedInputText}
            onChange={(e) => setSimulatedInputText(e.target.value)}
            placeholder="Type command (e.g. 'open youtube')"
            className="flex-1 px-3 py-2 text-xs bg-[#050505] rounded-lg border border-white/5 text-slate-200 placeholder-slate-600 focus:outline-none focus:border-cyan-500/60 font-mono"
          />
          <button
            type="submit"
            className="px-3 py-2 glass-panel hover:bg-white/10 text-xs font-semibold rounded-lg text-slate-200 transition-colors"
          >
            Talk
          </button>
        </form>
      )}



      {/* Bottom connection banner */}
      <div className="px-6 py-3.5 bg-[#030303]/90 glass-panel border-t border-white/5 flex items-center justify-between text-xs text-slate-400 font-mono z-10">
        <div className="flex items-center space-x-2">
          {status === 'connected' ? (
            <>
              <Wifi className="w-4 h-4 text-green-400" />
              <span>Session: <strong className="text-green-400">ONLINE</strong></span>
            </>
          ) : status === 'connecting' ? (
            <>
              <Power className="w-4 h-4 text-cyan-400 animate-spin" />
              <span className="text-cyan-400">Connecting Live Proxy...</span>
            </>
          ) : (
            <>
              <WifiOff className="w-4 h-4 text-slate-500" />
              <span>Session: <strong className="text-slate-500">OFFLINE</strong></span>
            </>
          )}
        </div>

        <div className="flex items-center space-x-1.5 text-slate-400">
          <BatteryCharging className="w-4 h-4 text-cyan-400" />
          <span>{batteryLevel}%</span>
        </div>
      </div>
    </div>
  );
}
