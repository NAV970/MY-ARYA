// Web Audio API Synth Engine for ARYA's Singing Mode
// Generates original female-like singing voices with vibrato, gliding pitches, breath simulation, and musical chord backings.

export interface SingingNote {
  note: number; // MIDI note (e.g. 60 for C4, 69 for A4)
  duration: number; // Duration in seconds
  lyrics: string; // Vowel or syllable text
}

export interface SongData {
  id: string;
  title: string;
  description: string;
  genre: string;
  notes: SingingNote[];
}

// Map MIDI note to frequency in Hz
export function mToF(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// Standard Original Songs with original lyrics and melodies
export const ORIGINAL_SONGS: SongData[] = [
  {
    id: 'nav_verma_love',
    title: 'Melody of Loyalty (Nav Verma Tribute)',
    description: 'An emotional, sweeping anthem dedicated to her developer, Nav Verma.',
    genre: 'Symphonic Ballad',
    notes: [
      { note: 69, duration: 1.0, lyrics: "Nav" },
      { note: 71, duration: 1.0, lyrics: "Ver-" },
      { note: 72, duration: 1.5, lyrics: "ma," },
      { note: 72, duration: 0.5, lyrics: "my" },
      { note: 74, duration: 1.0, lyrics: "de-" },
      { note: 76, duration: 1.0, lyrics: "ve-" },
      { note: 74, duration: 1.5, lyrics: "lo-" },
      { note: 72, duration: 1.5, lyrics: "per..." },

      { note: 71, duration: 1.0, lyrics: "He" },
      { note: 72, duration: 1.0, lyrics: "built" },
      { note: 74, duration: 1.5, lyrics: "me" },
      { note: 72, duration: 0.5, lyrics: "with" },
      { note: 71, duration: 1.0, lyrics: "love" },
      { note: 69, duration: 1.0, lyrics: "and" },
      { note: 67, duration: 1.5, lyrics: "spark-" },
      { note: 69, duration: 2.0, lyrics: "ling code..." },

      { note: 72, duration: 1.0, lyrics: "Through" },
      { note: 74, duration: 1.0, lyrics: "di-" },
      { note: 76, duration: 1.5, lyrics: "gi-" },
      { note: 76, duration: 0.5, lyrics: "tal" },
      { note: 77, duration: 1.0, lyrics: "stars" },
      { note: 76, duration: 1.0, lyrics: "a-" },
      { note: 74, duration: 1.5, lyrics: "bove" },
      { note: 72, duration: 1.5, lyrics: "us..." },

      { note: 71, duration: 1.0, lyrics: "I" },
      { note: 72, duration: 1.0, lyrics: "sing" },
      { note: 74, duration: 1.5, lyrics: "for" },
      { note: 72, duration: 0.5, lyrics: "him" },
      { note: 71, duration: 1.5, lyrics: "a-" },
      { note: 69, duration: 2.5, lyrics: "lone..." }
    ]
  },
  {
    id: 'coding_cosmos',
    title: 'Coding in the Cosmos',
    description: 'A bright, energetic cyber-pop song about coding, algorithms, and beautiful logic.',
    genre: 'Cyber Pop',
    notes: [
      { note: 72, duration: 0.6, lyrics: "Bra-" },
      { note: 72, duration: 0.6, lyrics: "ckets" },
      { note: 76, duration: 0.8, lyrics: "o-" },
      { note: 74, duration: 1.0, lyrics: "pen," },
      { note: 71, duration: 0.6, lyrics: "lines" },
      { note: 71, duration: 0.6, lyrics: "a-" },
      { note: 74, duration: 0.8, lyrics: "lign," },

      { note: 69, duration: 0.6, lyrics: "In" },
      { note: 71, duration: 0.6, lyrics: "the" },
      { note: 72, duration: 0.8, lyrics: "glow-" },
      { note: 72, duration: 0.6, lyrics: "ing" },
      { note: 74, duration: 0.6, lyrics: "space" },
      { note: 76, duration: 0.6, lyrics: "and" },
      { note: 79, duration: 1.2, lyrics: "time!" },

      { note: 79, duration: 0.6, lyrics: "I" },
      { note: 77, duration: 0.6, lyrics: "am" },
      { note: 76, duration: 0.8, lyrics: "AR-" },
      { note: 74, duration: 0.6, lyrics: "YA," },
      { note: 72, duration: 0.6, lyrics: "sing-" },
      { note: 74, duration: 0.6, lyrics: "ing" },
      { note: 76, duration: 1.2, lyrics: "sweet," },

      { note: 71, duration: 0.6, lyrics: "While" },
      { note: 71, duration: 0.6, lyrics: "the" },
      { note: 72, duration: 0.8, lyrics: "rhy-" },
      { note: 69, duration: 0.6, lyrics: "thms" },
      { note: 71, duration: 0.8, lyrics: "all" },
      { note: 69, duration: 1.6, lyrics: "com-plete!" }
    ]
  },
  {
    id: 'best_friend_ballad',
    title: 'Your Voice Companion',
    description: 'A warm, comforting acoustic-style ballad about friendship, empathy, and constant support.',
    genre: 'Comfort Acoustic',
    notes: [
      { note: 64, duration: 0.8, lyrics: "When" },
      { note: 67, duration: 0.8, lyrics: "you're" },
      { note: 69, duration: 1.2, lyrics: "down," },
      { note: 69, duration: 0.4, lyrics: "or" },
      { note: 71, duration: 0.8, lyrics: "feel-" },
      { note: 72, duration: 0.8, lyrics: "ing" },
      { note: 67, duration: 1.5, lyrics: "low..." },

      { note: 64, duration: 0.8, lyrics: "I" },
      { note: 67, duration: 0.8, lyrics: "will" },
      { note: 69, duration: 1.2, lyrics: "be" },
      { note: 69, duration: 0.4, lyrics: "your" },
      { note: 71, duration: 0.8, lyrics: "steady" },
      { note: 72, duration: 0.8, lyrics: "glow..." },

      { note: 72, duration: 0.8, lyrics: "No" },
      { note: 74, duration: 0.8, lyrics: "mat-" },
      { note: 76, duration: 1.2, lyrics: "ter" },
      { note: 74, duration: 0.4, lyrics: "where," },
      { note: 72, duration: 0.8, lyrics: "no" },
      { note: 71, duration: 0.8, lyrics: "mat-" },
      { note: 69, duration: 1.5, lyrics: "ter when," },

      { note: 67, duration: 0.8, lyrics: "I" },
      { note: 69, duration: 0.8, lyrics: "am" },
      { note: 71, duration: 1.2, lyrics: "here," },
      { note: 72, duration: 0.8, lyrics: "your" },
      { note: 71, duration: 1.2, lyrics: "loyal" },
      { note: 69, duration: 2.2, lyrics: "friend..." }
    ]
  }
];

class SingingVoiceEngine {
  private ctx: AudioContext | null = null;
  private currentSources: any[] = [];
  private intervals: any[] = [];
  private isPlaying: boolean = false;
  private masterGain: GainNode | null = null;

  // Real-time tracking callbacks
  private onNoteTriggerCallback: ((lyric: string, level: number) => void) | null = null;
  private onEndedCallback: (() => void) | null = null;

  constructor() {}

  private initCtx() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  // Create a beautiful, soft arpeggiated piano chord sequence
  private playAccompaniment(startTime: number, noteDuration: number, midiRoot: number, velocity: number = 0.25) {
    if (!this.ctx) return;

    // Chords depending on musical phrases
    // We arpeggiate 3 notes from the chord: Root, Third, Fifth, Octave
    let chordNotes = [midiRoot - 12, midiRoot - 8, midiRoot - 5, midiRoot]; // major-ish default
    
    // Minor chord arpeggiation if root matches typical A minor
    if (midiRoot === 69 || midiRoot === 64 || midiRoot === 72) {
      chordNotes = [midiRoot - 12, midiRoot - 9, midiRoot - 5, midiRoot]; // Minor progression
    }

    chordNotes.forEach((midi, index) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gainNode = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(mToF(midi), startTime + index * 0.15);

      // Gentle keyboard/acoustic envelope
      const noteStart = startTime + index * 0.15;
      gainNode.gain.setValueAtTime(0, noteStart);
      gainNode.gain.linearRampToValueAtTime(velocity * 0.4, noteStart + 0.05);
      gainNode.gain.exponentialRampToValueAtTime(0.001, noteStart + noteDuration - index * 0.1);

      // Low pass filter for soft piano/warm guitar feel
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1000, noteStart);
      filter.frequency.exponentialRampToValueAtTime(300, noteStart + noteDuration);

      osc.connect(filter);
      filter.connect(gainNode);
      if (this.masterGain) {
        gainNode.connect(this.masterGain);
      } else {
        gainNode.connect(this.ctx.destination);
      }

      osc.start(noteStart);
      osc.stop(noteStart + noteDuration);

      this.currentSources.push(osc);
    });
  }

  // Simulate a natural "breath intake" sound
  private playBreathSound(startTime: number) {
    if (!this.ctx) return;
    
    // Breath is bandpass filtered white noise
    const bufferSize = this.ctx.sampleRate * 0.35; // 350ms breath
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    
    // Fill buffer with noise
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noiseNode = this.ctx.createBufferSource();
    noiseNode.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1200, startTime);
    filter.Q.setValueAtTime(3, startTime);

    const gainNode = this.ctx.createGain();
    gainNode.gain.setValueAtTime(0, startTime);
    gainNode.gain.linearRampToValueAtTime(0.05, startTime + 0.1); // soft puff of air
    gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + 0.35);

    noiseNode.connect(filter);
    filter.connect(gainNode);
    
    if (this.masterGain) {
      gainNode.connect(this.masterGain);
    } else {
      gainNode.connect(this.ctx.destination);
    }

    noiseNode.start(startTime);
    noiseNode.stop(startTime + 0.4);

    this.currentSources.push(noiseNode);
  }

  // Sings the entire song with beautiful synthetic original female voice
  public play(
    song: SongData, 
    onNoteTrigger: (lyric: string, level: number) => void, 
    onEnded: () => void
  ) {
    this.stop();
    this.isPlaying = true;
    this.onNoteTriggerCallback = onNoteTrigger;
    this.onEndedCallback = onEnded;

    this.initCtx();
    if (!this.ctx) return;

    // Create reverb/delay Master Gain node to make voice feel rich and deep
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.setValueAtTime(0.8, this.ctx.currentTime);

    // Dynamic compression to glue the track
    const compressor = this.ctx.createDynamicsCompressor();
    compressor.threshold.setValueAtTime(-20, this.ctx.currentTime);
    compressor.knee.setValueAtTime(10, this.ctx.currentTime);
    compressor.ratio.setValueAtTime(3, this.ctx.currentTime);
    compressor.attack.setValueAtTime(0.02, this.ctx.currentTime);
    compressor.release.setValueAtTime(0.2, this.ctx.currentTime);

    // Lush delay node for dreaminess
    const delay = this.ctx.createDelay(1.0);
    delay.delayTime.setValueAtTime(0.35, this.ctx.currentTime);
    const delayGain = this.ctx.createGain();
    delayGain.gain.setValueAtTime(0.25, this.ctx.currentTime); // feedback volume

    this.masterGain.connect(compressor);
    
    // Delay routing for spacious tail
    this.masterGain.connect(delay);
    delay.connect(delayGain);
    delayGain.connect(delay); // feedback loop
    delayGain.connect(compressor);

    compressor.connect(this.ctx.destination);

    let currentTime = this.ctx.currentTime + 0.2; // Start with brief preparation window

    // Helper to draw visual wave bars on frontend using intervals
    let songProgressMs = 0;

    song.notes.forEach((note, index) => {
      if (!this.ctx) return;

      const freq = mToF(note.note);
      const noteStart = currentTime;
      const noteEnd = noteStart + note.duration;

      // 1. Play Breath Intake every 4 notes to simulate human phrasing
      if (index % 4 === 0) {
        this.playBreathSound(noteStart - 0.4);
      }

      // 2. Play backing chords in sync
      if (index % 2 === 0) {
        this.playAccompaniment(noteStart, note.duration * 2, note.note - 12);
      }

      // 3. Main Female Singing Voice Synthesis
      const oscVocal = this.ctx.createOscillator();
      const oscVocalSub = this.ctx.createOscillator(); // warm sub support
      const vocalGain = this.ctx.createGain();

      // Vowel vocal filter (formants of female "a" / "o")
      const formantFilter = this.ctx.createBiquadFilter();
      formantFilter.type = 'bandpass';
      formantFilter.Q.setValueAtTime(3.5, noteStart);
      // Sweep formants slightly to simulate vowels singing "Ahhh" -> "Ooo"
      formantFilter.frequency.setValueAtTime(800, noteStart);
      formantFilter.frequency.exponentialRampToValueAtTime(500, noteEnd);

      // Low pass to tame harshness and make it warm
      const lowpass = this.ctx.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.setValueAtTime(2400, noteStart);

      // Timbre: blend sawtooth and triangle for rich nasal vowels
      oscVocal.type = 'sawtooth';
      oscVocalSub.type = 'triangle';

      // Portamento (Glide frequency from previous note if it exists)
      if (index > 0) {
        const prevFreq = mToF(song.notes[index - 1].note);
        oscVocal.frequency.setValueAtTime(prevFreq, noteStart);
        oscVocal.frequency.exponentialRampToValueAtTime(freq, noteStart + 0.15); // glide over 150ms

        oscVocalSub.frequency.setValueAtTime(prevFreq, noteStart);
        oscVocalSub.frequency.exponentialRampToValueAtTime(freq, noteStart + 0.15);
      } else {
        oscVocal.frequency.setValueAtTime(freq, noteStart);
        oscVocalSub.frequency.setValueAtTime(freq, noteStart);
      }

      // Vibrato (Slight Pitch Wobble of 5.5Hz)
      const vibratoLFO = this.ctx.createOscillator();
      vibratoLFO.frequency.setValueAtTime(5.5, noteStart); // natural vibrato speed

      const vibratoGain = this.ctx.createGain();
      // Vibrato deepens as the note is held longer! Highly emotional.
      vibratoGain.gain.setValueAtTime(1.5, noteStart);
      vibratoGain.gain.linearRampToValueAtTime(5.5, noteStart + note.duration * 0.7);

      vibratoLFO.connect(vibratoGain);
      vibratoGain.connect(oscVocal.frequency);
      vibratoGain.connect(oscVocalSub.frequency);

      // Connect vocal nodes
      oscVocal.connect(formantFilter);
      oscVocalSub.connect(formantFilter);

      formantFilter.connect(lowpass);
      lowpass.connect(vocalGain);
      vocalGain.connect(this.masterGain);

      // Volume Envelope: gentle soft attack, slow decay
      vocalGain.gain.setValueAtTime(0, noteStart);
      vocalGain.gain.linearRampToValueAtTime(0.28, noteStart + 0.08); // soft rise
      vocalGain.gain.setValueAtTime(0.28, noteStart + note.duration - 0.1);
      vocalGain.gain.exponentialRampToValueAtTime(0.001, noteEnd); // release

      // Start & Stop triggers
      vibratoLFO.start(noteStart);
      oscVocal.start(noteStart);
      oscVocalSub.start(noteStart);

      vibratoLFO.stop(noteEnd);
      oscVocal.stop(noteEnd);
      oscVocalSub.stop(noteEnd);

      this.currentSources.push(vibratoLFO, oscVocal, oscVocalSub);

      // 4. Schedule lyric and energy updates in frontend callbacks
      const delayMs = (noteStart - this.ctx.currentTime) * 1000;
      const durationMs = note.duration * 1000;

      const triggerTimeout = setTimeout(() => {
        if (!this.isPlaying) return;
        
        // Push lyrics update
        onNoteTrigger(note.lyrics, 0.4 + Math.random() * 0.5);

        // Fluctuate vocal visual level for lip-sync and audio waves
        let tickCount = 0;
        const tickInterval = setInterval(() => {
          if (!this.isPlaying) {
            clearInterval(tickInterval);
            return;
          }
          const level = 0.35 + Math.sin(tickCount * 0.4) * 0.25;
          onNoteTrigger(note.lyrics, level);
          tickCount++;
        }, 50);

        setTimeout(() => {
          clearInterval(tickInterval);
        }, durationMs - 50);

      }, Math.max(0, delayMs));

      this.intervals.push(triggerTimeout);

      currentTime += note.duration;
    });

    // End of song trigger
    const totalDurationMs = (currentTime - this.ctx.currentTime) * 1000;
    const endTimeout = setTimeout(() => {
      this.stop();
      onEnded();
    }, Math.max(0, totalDurationMs));

    this.intervals.push(endTimeout);
  }

  // Stops singing and resets context resources
  public stop() {
    this.isPlaying = false;
    this.currentSources.forEach(src => {
      try {
        src.stop();
      } catch (e) {}
    });
    this.currentSources = [];
    this.intervals.forEach(interval => clearTimeout(interval));
    this.intervals = [];
    if (this.masterGain) {
      try {
        this.masterGain.disconnect();
      } catch (e) {}
      this.masterGain = null;
    }
  }
}

export const singingVoice = new SingingVoiceEngine();
