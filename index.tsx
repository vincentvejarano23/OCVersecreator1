
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.tsx'; // Changed to explicitly include .tsx extension

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

// --- Typewriter Sound Global Setup ---
let audioContextInstance: AudioContext | null = null;

const getAudioContext = (): AudioContext | null => {
  if (typeof window !== 'undefined' && !audioContextInstance) {
    if (window.AudioContext || (window as any).webkitAudioContext) {
      audioContextInstance = new (window.AudioContext || (window as any).webkitAudioContext)();
    } else {
      console.warn("Web Audio API is not supported in this browser.");
    }
  }
  return audioContextInstance;
};

(window as any).playTypewriterKeySound = () => {
  const audioContext = getAudioContext();
  if (!audioContext || audioContext.state === 'suspended') {
    // Attempt to resume context if it's suspended (e.g., due to user interaction policy)
    audioContext?.resume().then(() => {
        if(audioContext && audioContext.state === 'running') {
            // console.log("AudioContext resumed, attempting to play sound again.");
            (window as any).playTypewriterKeySound(); // Retry playing
        }
    }).catch(e => console.warn("Error resuming AudioContext:", e));
    return;
  }
  if (audioContext.state !== 'running') {
    // console.warn("AudioContext is not running. State:", audioContext.state);
    return;
  }

  try {
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain(); // Corrected from createGainNode

    oscillator.type = 'triangle'; // A softer, clicky sound
    oscillator.frequency.setValueAtTime(1500, audioContext.currentTime); // Higher pitch for a 'tick'
    gainNode.gain.setValueAtTime(0.15, audioContext.currentTime); // Start a bit quieter
    gainNode.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + 0.06); // Quick decay

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.06); // Sound duration 60ms
  } catch (e) {
    console.warn("Error playing typewriter sound:", e);
    // If context gets into a bad state, could try re-initializing it, but that's complex.
    // For now, just log the error.
  }
};
// --- End Typewriter Sound Global Setup ---


const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);