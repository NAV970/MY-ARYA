export type ConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'error';

export type AssistantState =
  | 'sleeping'
  | 'connecting'
  | 'listening'
  | 'thinking'
  | 'speaking'
  | 'singing'
  | 'interrupted'
  | 'muted'
  | 'offline'
  | 'disconnected';

export interface VoiceOption {
  id: string;
  name: string;
  gender: 'female' | 'male';
  description: string;
}

export interface ToolExecution {
  id: string;
  toolName: string;
  args: any;
  status: 'pending' | 'executing' | 'success' | 'failed';
  timestamp: string;
}

export interface AppSettings {
  voiceId: string;
  speechSpeed: number; // 0.5 to 2.0
  wakeWordEnabled: boolean;
  darkMode: boolean;
  notificationEnabled: boolean;
  language: string;
  batteryOptimizationBypass: boolean;
}
