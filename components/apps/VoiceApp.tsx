'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Mic, Settings, Volume2, VolumeX, Loader2 } from 'lucide-react';
import { chatWithAssistant } from '@/app/actions/assistant';

type VoiceState = 'idle' | 'listening' | 'thinking' | 'speaking' | 'error';

export default function VoiceApp() {
  const [state, setState] = useState<VoiceState>('idle');
  const [transcript, setTranscript] = useState('');
  const [response, setResponse] = useState('');
  const [isMuted, setIsMuted] = useState(false);

  const transcriptRef = useRef('');
  const recognitionRef = useRef<any>(null);
  const synthRef = useRef<SpeechSynthesis | null>(null);
  const handleSpeechSubmitRef = useRef<() => void>(() => {});

  useEffect(() => {
    transcriptRef.current = transcript;
  }, [transcript]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      synthRef.current = window.speechSynthesis;
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = true;
        recognitionRef.current.interimResults = true;

        recognitionRef.current.onresult = (event: any) => {
          let currentTranscript = '';
          for (let i = event.resultIndex; i < event.results.length; ++i) {
            currentTranscript += event.results[i][0].transcript;
          }
          setTranscript(currentTranscript);

          clearTimeout((window as any).speechTimeout);
          (window as any).speechTimeout = setTimeout(() => {
            if (recognitionRef.current) recognitionRef.current.stop();
          }, 2000);
        };

        recognitionRef.current.onend = () => {
          if (transcriptRef.current.trim() && state === 'listening') {
             handleSpeechSubmitRef.current();
          } else {
             setState('idle');
          }
        };

        recognitionRef.current.onerror = (event: any) => {
          console.error('Speech recognition error', event.error);
          setResponse(`Mic Error: ${event.error}. Please ensure microphone permissions are granted.`);
          setState('error');
          setTimeout(() => setState('idle'), 5000);
        };
      }
    }

    return () => {
      if (synthRef.current) synthRef.current.cancel();
      if (recognitionRef.current) recognitionRef.current.abort();
    };
  }, []);

  useEffect(() => {
    // Synced below handleSpeechSubmit
  }, []);

  const toggleListening = () => {
    if (state === 'listening') {
      recognitionRef.current?.stop();
    } else {
      setTranscript('');
      setResponse('');
      setState('listening');
      recognitionRef.current?.start();
    }
  };

  const speak = useCallback((text: string) => {
    if (!synthRef.current || isMuted) {
      setState('idle');
      return;
    }

    setState('speaking');
    const utterance = new SpeechSynthesisUtterance(text);
    const voices = synthRef.current.getVoices();
    const premiumVoice = voices.find(v => v.lang.includes('en') && (v.name.includes('Google') || v.name.includes('Premium') || v.name.includes('Natural')));
    if (premiumVoice) utterance.voice = premiumVoice;

    utterance.pitch = 1.0;
    utterance.rate = 1.05;

    utterance.onend = () => {
      setState('idle');
    };

    synthRef.current.speak(utterance);
  }, [isMuted]);

  const handleSpeechSubmit = useCallback(async () => {
    if (!transcript.trim()) {
      setState('idle');
      return;
    }

    setState('thinking');
    try {
      const res = await chatWithAssistant(transcript, []);
      if (res.success) {
        setResponse(res.text || 'Action complete.');

        // Execute client commands
        if (res.commands && res.commands.length > 0) {
          for (const cmd of res.commands) {
            if (cmd.type === 'schedule_meeting') {
              const saved = localStorage.getItem('synapse-calendar-events');
              let events = [];
              try {
                events = saved ? JSON.parse(saved) : [];
              } catch (e) {
                console.error('Error parsing calendar events:', e);
                events = [];
              }
              const currentDate = new Date();
              events.push({
                id: Date.now().toString(),
                date: cmd.payload.date || currentDate.getDate(),
                month: currentDate.getMonth(),
                year: currentDate.getFullYear(),
                title: cmd.payload.title || 'Meeting',
                type: 'meeting',
                time: cmd.payload.time || '12:00',
                description: cmd.payload.description || ''
              });
              try {
                localStorage.setItem('synapse-calendar-events', JSON.stringify(events));
              } catch (e) {
                console.error('Error saving calendar events:', e);
              }
              window.dispatchEvent(new Event('storage'));
            } else if (cmd.type === 'set_timer') {
              const minutes = cmd.payload.minutes || 1;
              const timerId = setTimeout(() => {
                alert(`Voice Timer Finished: ${cmd.payload.label}`);
              }, minutes * 60000);
              // Store timer ID for cleanup if component unmounts
              (window as any).voiceTimers = (window as any).voiceTimers || [];
              (window as any).voiceTimers.push(timerId);
            }
          }
        }

        speak(res.text || 'Action complete.');
      } else {
        setResponse(`Error: ${res.error}`);
        speak('I encountered an error connecting to the neural network.');
        setState('error');
        setTimeout(() => setState('idle'), 3000);
      }
    } catch (error) {
      setResponse('Network failure.');
      speak('Network failure.');
      setState('error');
      setTimeout(() => setState('idle'), 3000);
    }
  }, [speak, transcript]);

  useEffect(() => {
    handleSpeechSubmitRef.current = handleSpeechSubmit;
  }, [handleSpeechSubmit]);

  const getOrbStateClasses = () => {
    switch (state) {
      case 'listening':
        return 'scale-110 shadow-[0_0_70px_rgba(10,132,255,0.48)]';
      case 'thinking':
        return 'scale-100 shadow-[0_0_48px_rgba(191,90,242,0.42)] animate-spin-slow';
      case 'speaking':
        return 'scale-105 shadow-[0_0_60px_rgba(50,215,75,0.34)] animate-bounce-slow';
      case 'error':
        return 'scale-95 shadow-[0_0_28px_rgba(255,69,58,0.48)]';
      default:
        return 'scale-100 shadow-[0_0_22px_rgba(255,255,255,0.12)] hover:shadow-[0_0_40px_rgba(10,132,255,0.28)] hover:scale-105';
    }
  };

  const getOrbGradient = () => {
    switch (state) {
      case 'listening': return 'linear-gradient(135deg, #0A84FF, #5E5CE6)';
      case 'thinking': return 'linear-gradient(135deg, #5E5CE6, #BF5AF2)';
      case 'speaking': return 'linear-gradient(135deg, #32D74B, #0A84FF)';
      case 'error': return 'linear-gradient(135deg, #FF453A, #FF9F0A)';
      default: return 'linear-gradient(135deg, #3A3A3C, #1C1C1E)';
    }
  };

  return (
    <div className="h-full flex flex-col bg-transparent text-white font-sans relative overflow-hidden">

      {/* ── Header ── */}
      <div className="px-5 py-3 border-b flex items-center justify-between z-10" style={{ borderColor: 'var(--glass-border)', background: 'rgba(28, 28, 30, 0.58)', backdropFilter: 'blur(24px)' }}>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-[10px] flex items-center justify-center shadow-lg"
            style={{ background: 'linear-gradient(135deg, #0A84FF, #5E5CE6)' }}>
            <Mic size={14} className="text-white" />
          </div>
          <div>
            <h1 className="text-[15px] font-semibold tracking-tight" style={{ color: 'var(--text-primary)' }}>Synapse Voice</h1>
            <p className="text-[11px]" style={{ color: 'var(--text-ghost)' }}>Neural interface active</p>
          </div>
        </div>

        <div className="flex gap-1">
          <button onClick={() => setIsMuted(!isMuted)} className="p-2 rounded-lg text-white/60 hover:text-white hover:bg-white/10 active:scale-95 transition-all" aria-label={isMuted ? 'Unmute voice' : 'Mute voice'}>
            {isMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
          </button>
          <button className="p-2 rounded-lg text-white/60 hover:text-white hover:bg-white/10 active:scale-95 transition-all" aria-label="Voice settings">
            <Settings size={15} />
          </button>
        </div>
      </div>

      {/* ── Main Interface ── */}
      <div className="flex-1 flex flex-col items-center justify-center p-8 relative">

        {/* Background Ambient Glow */}
        <div
          className="absolute inset-0 opacity-30 transition-all duration-1000 ease-in-out pointer-events-none"
          style={{ background: `radial-gradient(circle at 50% 38%, ${state === 'listening' ? '#0A84FF' : state === 'thinking' ? '#BF5AF2' : state === 'speaking' ? '#32D74B' : '#5E5CE6'} 0%, transparent 58%)` }}
        />

        {/* The Orb */}
        <div className="relative mb-14 cursor-pointer group" onClick={toggleListening} role="button" tabIndex={0} aria-label={state === 'listening' ? 'Stop listening' : 'Start listening'} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') toggleListening(); }}>
          <div
            className={`w-36 h-36 sm:w-40 sm:h-40 rounded-full flex items-center justify-center transition-all duration-700 ease-out z-10 relative border-white/20 ${getOrbStateClasses()}`}
            style={{ background: getOrbGradient(), boxShadow: `${state === 'idle' ? '0 18px 50px rgba(0,0,0,.35)' : '0 18px 70px rgba(10,132,255,.28)'}, inset 0 1px 0 rgba(255,255,255,.35)` }}
          >
            {state === 'thinking' ? (
              <Loader2 size={40} className="text-white opacity-80" />
            ) : state === 'listening' ? (
              <Mic size={40} className="text-white opacity-90 animate-pulse" />
            ) : (
              <Mic size={40} className="text-white opacity-40 group-hover:opacity-100 transition-opacity" />
            )}
          </div>

          {/* Decorative rings */}
          {state === 'speaking' && (
            <>
              <div className="absolute inset-0 rounded-full border border-emerald-400 animate-ping opacity-30" style={{ animationDuration: '2s' }}></div>
              <div className="absolute inset-[-20px] rounded-full border border-blue-400 animate-ping opacity-20" style={{ animationDuration: '3s', animationDelay: '0.5s' }}></div>
            </>
          )}
        </div>

        {/* Text Display */}
        <div className="text-center w-full max-w-2xl px-6 relative z-10 h-32 flex flex-col justify-end pb-8">
          {state === 'idle' && !transcript && !response && (
            <p className="text-[15px] text-white/50 animate-fade-in font-light tracking-tight">
              Tap the orb or say “Hey Synapse”
            </p>
          )}

          {(state === 'listening' || (state === 'thinking' && transcript)) && (
            <div className="animate-fade-in mb-4">
              <p className="text-[11px] text-white/40 uppercase tracking-[0.18em] mb-2 font-medium">You said</p>
              <p className="text-xl sm:text-2xl font-light text-white/90 leading-relaxed">{transcript || 'Listening...'}</p>
            </div>
          )}

          {(state === 'speaking' || (state === 'idle' && response)) && (
            <div className="animate-fade-in mb-4">
              <p className="text-[11px] uppercase tracking-[0.18em] mb-2 font-medium" style={{ color: 'var(--accent-primary)' }}>Synapse</p>
              <p className="text-xl sm:text-2xl font-light text-white/90 leading-relaxed line-clamp-3">{response}</p>
            </div>
          )}

          {state === 'error' && (
            <div className="animate-fade-in mb-4 text-red-400">
              <p className="text-sm font-light mb-4">{response || 'Connection lost. Realigning neural link...'}</p>

              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Type your command instead..."
                  className="flex-1 px-4 py-2 rounded-lg bg-black/40 border border-white/10 text-white placeholder-gray-500 outline-none focus:border-purple-500/50 transition-colors"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      setTranscript(e.currentTarget.value);
                      handleSpeechSubmit();
                    }
                  }}
                  onChange={(e) => setTranscript(e.target.value)}
                />
                <button
                  onClick={handleSpeechSubmit}
                  className="px-4 py-2.5 rounded-xl bg-[var(--accent-primary)] hover:bg-[#0077ed] active:scale-95 text-white transition-all"
                >
                  Send
                </button>
              </div>
            </div>
          )}
        </div>

      </div>

      <style dangerouslySetInnerHTML={{
        __html: `
        @media (prefers-reduced-motion: reduce) {
          .animate-pulse, .animate-ping, .animate-spin-slow, .animate-bounce-slow { animation: none !important; }
        }
      `}} />
    </div>
  );
}
