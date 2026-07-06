import { useState } from 'react';
import { Copy, Check, FileCode, Server, Shield, Cpu, Play } from 'lucide-react';

interface CodeFile {
  name: string;
  path: string;
  language: string;
  icon: any;
  content: string;
}

export default function CodeExporter() {
  const [activeTab, setActiveTab] = useState(0);
  const [copied, setCopied] = useState(false);

  const files: CodeFile[] = [
    {
      name: 'AndroidManifest.xml',
      path: 'android/app/src/main/AndroidManifest.xml',
      language: 'xml',
      icon: Shield,
      content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="com.arya.companion">

    <!-- Permissions required for ARYA's Voice-to-Voice Background Service -->
    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.RECORD_AUDIO" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE" />
    <uses-permission android:name="android.permission.FOREGROUND_SERVICE_MICROPHONE" />
    <uses-permission android:name="android.permission.WAKE_LOCK" />
    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
    <uses-permission android:name="android.permission.BLUETOOTH_CONNECT" />
    <uses-permission android:name="android.permission.BLUETOOTH" />
    <uses-permission android:name="android.permission.MODIFY_AUDIO_SETTINGS" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
    <uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED" />
    <uses-permission android:name="android.permission.REQUEST_IGNORE_BATTERY_OPTIMIZATIONS" />
    <uses-permission android:name="android.permission.VIBRATE" />

    <application
        android:label="ARYA"
        android:name=".AryaApplication"
        android:icon="@mipmap/ic_launcher"
        android:theme="@style/Theme.AryaCompanion"
        android:allowBackup="true"
        android:supportsRtl="true">
        
        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:theme="@style/Theme.AryaCompanion"
            android:configChanges="orientation|keyboardHidden|keyboard|screenSize|smallestScreenSize|locale|layoutDirection|fontScale|screenLayout|density|uiMode"
            android:hardwareAccelerated="true"
            android:showWhenLocked="true"
            android:turnScreenOn="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN"/>
                <category android:name="android.intent.category.LAUNCHER"/>
            </intent-filter>
        </activity>

        <!-- Foreground Service for Background Microphones & Audio Playing -->
        <service
            android:name=".AryaForegroundService"
            android:foregroundServiceType="microphone"
            android:exported="false" />

        <!-- Receiver for starting after phone boot completed -->
        <receiver android:name=".BootReceiver"
            android:enabled="true"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.BOOT_COMPLETED" />
                <category android:name="android.intent.category.DEFAULT" />
            </intent-filter>
        </receiver>
    </application>
</manifest>`
    },
    {
      name: 'MainActivity.kt',
      path: 'android/app/src/main/java/com/arya/companion/MainActivity.kt',
      language: 'kotlin',
      icon: FileCode,
      content: `package com.arya.companion

import android.Manifest
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Mic
import androidx.compose.material.icons.filled.PowerSettingsNew
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.core.app.ActivityCompat
import androidx.core.content.ContextCompat

class MainActivity : ComponentActivity() {

    private val requiredPermissions = mutableListOf(
        Manifest.permission.RECORD_AUDIO,
        Manifest.permission.INTERNET,
        Manifest.permission.MODIFY_AUDIO_SETTINGS
    ).apply {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            add(Manifest.permission.POST_NOTIFICATIONS)
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        
        requestRequiredPermissions()

        setContent {
            MaterialTheme(colorScheme = darkColorScheme()) {
                AryaHomeScreen(
                    onToggleService = { active ->
                        val intent = Intent(this, AryaForegroundService::class.java)
                        if (active) {
                            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                                startForegroundService(intent)
                            } else {
                                startService(intent)
                            }
                        } else {
                            stopService(intent)
                        }
                    }
                )
            }
        }
    }

    private fun requestRequiredPermissions() {
        val missing = requiredPermissions.filter {
            ContextCompat.checkSelfPermission(this, it) != PackageManager.PERMISSION_GRANTED
        }
        if (missing.isNotEmpty()) {
            ActivityCompat.requestPermissions(this, missing.toTypedArray(), 101)
        }
    }
}

@Composable
fun AryaHomeScreen(onToggleService: (Boolean) -> Unit) {
    var isServiceActive by remember { mutableStateOf(false) }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFF0F1219)),
        contentAlignment = Alignment.Center
    ) {
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center
        ) {
            Text(
                text = "ARYA AI",
                fontSize = 32.sp,
                color = Color.White,
                style = MaterialTheme.typography.headlineLarge
            )
            Spacer(modifier = Modifier.height(10.dp))
            Text(
                text = if (isServiceActive) "BACKGROUND ACTIVE" else "TAP TO WAKE UP ARYA",
                color = if (isServiceActive) Color(0xFF00FFCC) else Color.Gray,
                fontSize = 14.sp
            )
            Spacer(modifier = Modifier.height(60.dp))
            Box(
                modifier = Modifier
                    .size(140.dp)
                    .clip(CircleShape)
                    .background(
                        Brush.linearGradient(
                            colors = listOf(Color(0xFF0F2027), Color(0xFF203A43), Color(0xFF2C5364))
                        )
                    )
                    .clickable {
                        isServiceActive = !isServiceActive
                        onToggleService(isServiceActive)
                    },
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    imageVector = if (isServiceActive) Icons.Default.Mic else Icons.Default.PowerSettingsNew,
                    contentDescription = null,
                    tint = if (isServiceActive) Color(0xFF00FFFF) else Color.LightGray,
                    modifier = Modifier.size(48.dp)
                )
            }
        }
    }
}`
    },
    {
      name: 'AryaForegroundService.kt',
      path: 'android/app/src/main/java/com/arya/companion/AryaForegroundService.kt',
      language: 'kotlin',
      icon: Server,
      content: `package com.arya.companion

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.Service
import android.content.Context
import android.content.Intent
import android.os.Build
import android.os.IBinder
import android.os.PowerManager
import androidx.core.app.NotificationCompat
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.launch
import kotlinx.coroutines.delay

class AryaForegroundService : Service() {
    private val serviceScope = CoroutineScope(Dispatchers.Default + SupervisorJob())
    private lateinit var audioEngine: AudioEngine
    private lateinit var geminiService: GeminiLiveService
    private var isRunning = false

    override fun onCreate() {
        super.onCreate()
        audioEngine = AudioEngine()
        geminiService = GeminiLiveService()
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        if (!isRunning) {
            isRunning = true
            startForegroundServiceNotification()
            
            serviceScope.launch {
                // Connect to live voice server
                geminiService.connect(
                    voiceName = "Aoede",
                    systemInstruction = "You are ARYA, the bilingual Hindi/English digital assistant. Be brief and natural."
                )

                // Start bidirectional audio stream loop
                audioEngine.startRecording { pcmData ->
                    if (isRunning) {
                        geminiService.sendAudio(pcmData)
                    }
                }

                // Listen to audio output from Gemini live API and play it
                geminiService.audioFlow.collect { audioChunk ->
                    if (isRunning) {
                        audioEngine.playAudioChunk(audioChunk)
                    }
                }
            }
        }
        return START_STICKY
    }

    private fun startForegroundServiceNotification() {
        val channelId = "arya_service_channel"
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                channelId,
                "ARYA Connection Service",
                NotificationManager.IMPORTANCE_LOW
            )
            val manager = getSystemService(NotificationManager::class.java)
            manager?.createNotificationChannel(channel)
        }

        val notification: Notification = NotificationCompat.Builder(this, channelId)
            .setContentTitle("ARYA Active Connection")
            .setContentText("ARYA is listening. Say 'Hey Arya' or tap to speak.")
            .setSmallIcon(android.R.drawable.presence_micro_phone)
            .build()

        startForeground(1, notification)
    }

    override fun onDestroy() {
        isRunning = false
        audioEngine.stop()
        geminiService.disconnect()
        super.onDestroy()
    }

    override fun onBind(intent: Intent?): IBinder? = null
}`
    },
    {
      name: 'GeminiLiveService.kt',
      path: 'android/app/src/main/java/com/arya/companion/GeminiLiveService.kt',
      language: 'kotlin',
      icon: Cpu,
      content: `package com.arya.companion

import android.util.Base64
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.SharedFlow
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.WebSocket
import okhttp3.WebSocketListener
import org.json.JSONArray
import org.json.JSONObject

class GeminiLiveService {
    private var webSocket: WebSocket? = null
    private val client = OkHttpClient()
    
    private val _audioFlow = MutableSharedFlow<ByteArray>(extraBufferCapacity = 64)
    val audioFlow: SharedFlow<ByteArray> = _audioFlow

    private val _stateFlow = MutableSharedFlow<String>(extraBufferCapacity = 16)
    val stateFlow: SharedFlow<String> = _stateFlow

    var isConnected = false
        private set

    fun connect(voiceName: String, systemInstruction: String) {
        _stateFlow.tryEmit("connecting")
        
        val request = Request.Builder()
            .url("wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1alpha.GenerativeService.BidiGenerateContent")
            .build()

        webSocket = client.newWebSocket(request, object : WebSocketListener() {
            override fun onOpen(webSocket: WebSocket, response: okhttp3.Response) {
                isConnected = true
                _stateFlow.tryEmit("connected")

                // Send Setup Configuration Frame to Gemini Live Bidi channel
                val setupMessage = JSONObject().apply {
                    put("setup", JSONObject().apply {
                        put("model", "models/gemini-3.1-flash-live-preview")
                        put("generationConfig", JSONObject().apply {
                            put("responseModalities", JSONArray().apply { put("AUDIO") })
                            put("speechConfig", JSONObject().apply {
                                put("voiceConfig", JSONObject().apply {
                                    put("prebuiltVoiceConfig", JSONObject().apply {
                                        put("voiceName", voiceName)
                                    })
                                })
                            })
                            put("systemInstruction", JSONObject().apply {
                                put("parts", JSONArray().apply {
                                    put(JSONObject().apply { put("text", systemInstruction) })
                                })
                            })
                        })
                    })
                }

                webSocket.send(setupMessage.toString())
            }

            override fun onMessage(webSocket: WebSocket, text: String) {
                try {
                    val response = JSONObject(text)
                    if (response.has("serverContent")) {
                        val serverContent = response.getJSONObject("serverContent")
                        if (serverContent.has("modelTurn")) {
                            val parts = serverContent.getJSONObject("modelTurn").getJSONArray("parts")
                            for (i in 0 until parts.length()) {
                                val part = parts.getJSONObject(i)
                                if (part.has("inlineData")) {
                                    val inlineData = part.getJSONObject("inlineData")
                                    val base64Audio = inlineData.getString("data")
                                    val rawBytes = Base64.decode(base64Audio, Base64.DEFAULT)
                                    _audioFlow.tryEmit(rawBytes)
                                    _stateFlow.tryEmit("speaking")
                                }
                            }
                        }
                        if (serverContent.optBoolean("turnComplete")) {
                            _stateFlow.tryEmit("listening")
                        }
                    }
                } catch (e: Exception) {
                    e.printStackTrace()
                }
            }

            override fun onFailure(webSocket: WebSocket, t: Throwable, response: okhttp3.Response?) {
                isConnected = false
                _stateFlow.tryEmit("disconnected")
            }

            override fun onClosing(webSocket: WebSocket, code: Int, reason: String) {
                isConnected = false
                _stateFlow.tryEmit("disconnected")
            }
        })
    }

    fun sendAudio(pcmData: ByteArray) {
        if (!isConnected || webSocket == null) return

        val base64Audio = Base64.encodeToString(pcmData, Base64.NO_WRAP)
        val inputMessage = JSONObject().apply {
            put("realtimeInput", JSONObject().apply {
                put("mediaChunks", JSONArray().apply {
                    put(JSONObject().apply {
                        put("mimeType", "audio/pcm;rate=16000")
                        put("data", base64Audio)
                    })
                })
            })
        }

        webSocket?.send(inputMessage.toString())
        _stateFlow.tryEmit("listening")
    }

    fun disconnect() {
        webSocket?.close(1000, "User offline")
        webSocket = null
        isConnected = false
        _stateFlow.tryEmit("disconnected")
    }
}`
    },
    {
      name: 'AudioEngine.kt',
      path: 'android/app/src/main/java/com/arya/companion/AudioEngine.kt',
      language: 'kotlin',
      icon: Play,
      content: `package com.arya.companion

import android.annotation.SuppressLint
import android.media.AudioFormat
import android.media.AudioManager
import android.media.AudioRecord
import android.media.AudioTrack
import android.media.MediaRecorder
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch

class AudioEngine {
    private var audioRecord: AudioRecord? = null
    private var audioTrack: AudioTrack? = null
    private var isRecording = false
    private val scope = CoroutineScope(Dispatchers.IO)

    @SuppressLint("MissingPermission")
    fun startRecording(onAudioChunk: (ByteArray) -> Unit) {
        val sampleRate = 16000
        val channelConfig = AudioFormat.CHANNEL_IN_MONO
        val audioFormat = AudioFormat.ENCODING_PCM_16BIT
        val bufferSize = AudioRecord.getMinBufferSize(sampleRate, channelConfig, audioFormat)

        audioRecord = AudioRecord(
            MediaRecorder.AudioSource.MIC,
            sampleRate,
            channelConfig,
            audioFormat,
            bufferSize
        )

        audioRecord?.startRecording()
        isRecording = true

        scope.launch {
            val buffer = ByteArray(2048)
            while (isRecording) {
                val read = audioRecord?.read(buffer, 0, buffer.size) ?: 0
                if (read > 0) {
                    val chunk = ByteArray(read)
                    System.arraycopy(buffer, 0, chunk, 0, read)
                    onAudioChunk(chunk)
                }
            }
        }
    }

    fun playAudioChunk(chunk: ByteArray) {
        if (audioTrack == null) {
            val sampleRate = 24000
            val channelConfig = AudioFormat.CHANNEL_OUT_MONO
            val audioFormat = AudioFormat.ENCODING_PCM_16BIT
            val bufferSize = AudioTrack.getMinBufferSize(sampleRate, channelConfig, audioFormat)

            audioTrack = AudioTrack(
                AudioManager.STREAM_MUSIC,
                sampleRate,
                channelConfig,
                audioFormat,
                bufferSize,
                AudioTrack.MODE_STREAM
            )
            audioTrack?.play()
        }

        audioTrack?.write(chunk, 0, chunk.size)
    }

    fun stop() {
        isRecording = false
        try {
            audioTrack?.flush()
            audioTrack?.stop()
            audioTrack?.release()
            audioTrack = null
        } catch (e: Exception) {
            e.printStackTrace()
        }
        try {
            audioRecord?.stop()
            audioRecord?.release()
            audioRecord = null
        } catch (e: Exception) {
            e.printStackTrace()
        }
    }
}`
    },
    {
      name: 'BootReceiver.kt',
      path: 'android/app/src/main/java/com/arya/companion/BootReceiver.kt',
      language: 'kotlin',
      icon: Shield,
      content: `package com.arya.companion

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.os.Build

class BootReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        if (Intent.ACTION_BOOT_COMPLETED == intent.action) {
            val serviceIntent = Intent(context, AryaForegroundService::class.java)
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                context.startForegroundService(serviceIntent)
            } else {
                context.startService(serviceIntent)
            }
        }
    }
}`
    }
  ];

  const handleCopy = () => {
    navigator.clipboard.writeText(files[activeTab].content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col h-full bg-slate-950/80 backdrop-blur-md rounded-2xl border border-slate-800/80 overflow-hidden" id="code-hub">
      {/* Code Header */}
      <div className="px-6 py-4 bg-slate-900/60 border-b border-slate-800/80 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-cyan-500/10 rounded-lg border border-cyan-500/20">
            <FileCode className="w-5 h-5 text-cyan-400" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-100 font-sans">Android Native Kotlin Source Code</h3>
            <p className="text-xs text-slate-400">Complete Jetpack Compose & Clean Architecture files for Android APK</p>
          </div>
        </div>
        
        <button
          onClick={handleCopy}
          className="flex items-center space-x-1 px-3 py-1.5 bg-slate-800 hover:bg-slate-700/80 active:bg-slate-800 text-xs text-slate-200 rounded-lg transition-all border border-slate-700 font-sans"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-green-400" />
              <span className="text-green-400 font-medium">Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5 text-slate-300" />
              <span>Copy File</span>
            </>
          )}
        </button>
      </div>

      {/* Tabs and Code Workspace */}
      <div className="flex flex-1 min-h-0">
        {/* Sidebar tabs */}
        <div className="w-52 border-r border-slate-850 bg-slate-950/40 p-3 flex flex-col space-y-1 overflow-y-auto">
          {files.map((file, idx) => {
            const IconComponent = file.icon;
            return (
              <button
                key={file.name}
                onClick={() => {
                  setActiveTab(idx);
                  setCopied(false);
                }}
                className={`w-full flex items-center space-x-2.5 px-3 py-2.5 rounded-lg text-left transition-all text-xs font-mono group relative ${
                  activeTab === idx
                    ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/40 border border-transparent'
                }`}
              >
                {activeTab === idx && (
                  <div className="absolute left-0 top-1/4 bottom-1/4 w-1 bg-cyan-500 rounded-full" />
                )}
                <IconComponent className={`w-3.5 h-3.5 shrink-0 ${activeTab === idx ? 'text-cyan-400' : 'text-slate-500 group-hover:text-slate-400'}`} />
                <div className="truncate">
                  <span className="block font-medium truncate">{file.name}</span>
                  <span className="block text-[10px] text-slate-500 truncate mt-0.5">{file.path}</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Code Content */}
        <div className="flex-1 min-w-0 bg-slate-950/85 relative flex flex-col">
          {/* File location banner */}
          <div className="px-4 py-2 bg-slate-900/30 border-b border-slate-850 flex items-center justify-between text-[10px] font-mono text-slate-500">
            <span>Location: {files[activeTab].path}</span>
            <span className="uppercase text-slate-400 bg-slate-800 px-1.5 py-0.5 rounded text-[9px]">{files[activeTab].language}</span>
          </div>

          <div className="flex-1 overflow-auto p-4 font-mono text-xs leading-relaxed text-slate-300 selection:bg-cyan-500/30">
            <pre className="whitespace-pre-wrap">{files[activeTab].content}</pre>
          </div>
        </div>
      </div>
    </div>
  );
}
