
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { gsap } from 'gsap';
import BackgroundExperience from './components/BackgroundExperience';
import { Phase } from './types';
import { QUESTIONS, REVERSE_PSYCHOLOGY_MESSAGES } from './constants';

const App: React.FC = () => {
  const [phase, setPhase] = useState<Phase>(Phase.INTRO);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [noButtonScale, setNoButtonScale] = useState(1);
  const [yesButtonScale, setYesButtonScale] = useState(1);
  const [toast, setToast] = useState<string | null>(null);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const noButtonRef = useRef<HTMLButtonElement | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Initialize GSAP fades
  useEffect(() => {
    gsap.fromTo('.fade-in', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 1.2, ease: 'power3.out' });
  }, [phase]);

  const handleStart = () => {
    if (audioRef.current) {
      audioRef.current.play().catch(e => console.log("Audio failed to play", e));
      gsap.to(audioRef.current, { volume: 0.5, duration: 2 });
    }
    setPhase(Phase.Q1);
  };

  const handleNextQuestion = () => {
    const nextIndex = currentQuestionIndex + 1;
    setAnswers([...answers, inputValue]);
    setInputValue('');

    if (nextIndex < QUESTIONS.length) {
      gsap.to('.question-container', { 
        opacity: 0, 
        y: -20, 
        duration: 0.5, 
        onComplete: () => {
          setCurrentQuestionIndex(nextIndex);
          setPhase(QUESTIONS[nextIndex].id);
          gsap.to('.question-container', { opacity: 1, y: 0, duration: 0.8 });
        }
      });
    } else {
      setPhase(Phase.FINALE);
    }
  };

  const showToast = () => {
    const randomMsg = REVERSE_PSYCHOLOGY_MESSAGES[Math.floor(Math.random() * REVERSE_PSYCHOLOGY_MESSAGES.length)];
    setToast(randomMsg);
    setTimeout(() => setToast(null), 3000);
  };

  const handleNoClick = () => {
    setNoButtonScale(prev => Math.max(0.1, prev - 0.2));
    setYesButtonScale(prev => prev + 0.2);
    showToast();
  };

  const handleNoMouseMove = useCallback((e: React.MouseEvent) => {
    if (window.innerWidth < 768) return; // Touch handling is different
    if (!noButtonRef.current) return;

    const btn = noButtonRef.current;
    const rect = btn.getBoundingClientRect();
    const mouseX = e.clientX;
    const mouseY = e.clientY;

    const btnCenterX = rect.left + rect.width / 2;
    const btnCenterY = rect.top + rect.height / 2;

    const dist = Math.hypot(mouseX - btnCenterX, mouseY - btnCenterY);

    if (dist < 120) {
      // Aggressive flee logic
      const rectParent = containerRef.current?.getBoundingClientRect();
      if (!rectParent) return;

      const buffer = 100;
      const newX = Math.random() * (rectParent.width - rect.width - buffer) + buffer / 2;
      const newY = Math.random() * (rectParent.height - rect.height - buffer) + buffer / 2;
      
      gsap.to(btn, {
        x: newX - (btnCenterX - (rect.width / 2)),
        y: newY - (btnCenterY - (rect.height / 2)),
        duration: 0.2,
        ease: 'power2.out'
      });
      
      // Every time it flees, it triggers a tiny shrink and grow for the main buttons too
      setNoButtonScale(prev => Math.max(0.3, prev - 0.01));
      setYesButtonScale(prev => prev + 0.01);
    }
  }, []);

  const handleFinalYes = () => {
    if (audioRef.current) {
      gsap.to(audioRef.current, { volume: 0, duration: 3, onComplete: () => audioRef.current?.pause() });
    }
    setPhase(Phase.SUCCESS);
  };

  const goToInstagram = () => {
    window.location.href = "https://instagram.com";
  };

  return (
    <div ref={containerRef} className="relative w-full h-screen overflow-hidden flex flex-col items-center justify-center px-4">
      <BackgroundExperience />
      
      {/* Background Music Template */}
      <audio 
        ref={audioRef} 
        loop 
        src="https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3" 
      />

      {/* UI Layers */}
      <div className="z-10 text-center max-w-2xl w-full flex flex-col items-center pointer-events-none">
        
        {phase === Phase.INTRO && (
          <div className="fade-in space-y-8 pointer-events-auto">
            <h1 className="text-6xl md:text-8xl font-serif text-glow italic">Eternity.</h1>
            <p className="text-gray-400 font-light tracking-widest uppercase text-sm">A story of us</p>
            <p className="text-white/20 text-[10px] mt-2 italic">(Click the background to scatter the heart)</p>
            <button 
              onClick={handleStart}
              className="mt-8 px-10 py-4 border border-white/20 rounded-full hover:bg-white/10 transition-all duration-500 backdrop-blur-sm group"
            >
              <span className="group-hover:tracking-[0.2em] transition-all">START OUR STORY</span>
            </button>
          </div>
        )}

        {(phase === Phase.Q1 || phase === Phase.Q2 || phase === Phase.Q3) && (
          <div className="question-container space-y-12 w-full pointer-events-auto">
            <h2 className="text-3xl md:text-5xl font-serif leading-tight italic">
              {QUESTIONS[currentQuestionIndex].text}
            </h2>
            <div className="relative w-full max-w-md mx-auto">
              <textarea
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder={QUESTIONS[currentQuestionIndex].placeholder}
                className="w-full bg-transparent border-b border-white/30 py-4 text-center focus:outline-none focus:border-white transition-colors text-xl font-light resize-none h-24"
              />
              <button 
                onClick={handleNextQuestion}
                className="mt-12 text-sm uppercase tracking-widest border-b border-white/50 pb-1 hover:border-white transition-all opacity-70 hover:opacity-100"
              >
                Next Step
              </button>
            </div>
          </div>
        )}

        {phase === Phase.FINALE && (
          <div className="fade-in space-y-12 pointer-events-auto w-full flex flex-col items-center">
            <h2 className="text-4xl md:text-6xl font-serif leading-tight italic px-4">
              Fuck Valentine, I love you everyday!<br/>
              <span className="text-2xl md:text-4xl opacity-80 mt-6 block font-sans">Would you like to grow up old together?</span>
            </h2>
            
            <div className="flex flex-col md:flex-row items-center justify-center gap-12 mt-16 relative w-full h-48">
              <button
                onClick={handleFinalYes}
                style={{ transform: `scale(${yesButtonScale})` }}
                className="px-16 py-6 bg-pink-600 rounded-full font-bold shadow-2xl shadow-pink-500/50 hover:bg-pink-500 transition-all active:scale-95 z-30"
              >
                YES, ALWAYS
              </button>
              
              <button
                ref={noButtonRef}
                onMouseMove={handleNoMouseMove}
                onClick={handleNoClick}
                style={{ transform: `scale(${noButtonScale})` }}
                className="px-12 py-5 border border-white/30 rounded-full font-light text-white/50 hover:text-white transition-all z-30 pointer-events-auto"
              >
                No
              </button>
            </div>

            <button 
              onClick={goToInstagram}
              className="mt-20 px-6 py-2 border border-white/10 rounded-full text-[10px] uppercase tracking-[0.2em] text-white/30 hover:text-white/80 hover:bg-white/5 transition-all z-10"
            >
              Go back to Instagram
            </button>

            {toast && (
              <div className="fixed top-10 left-1/2 -translate-x-1/2 bg-red-900/90 backdrop-blur-xl px-8 py-4 rounded-full text-sm font-bold border border-red-400/50 shadow-2xl z-[100] whitespace-nowrap animate-pulse">
                {toast}
              </div>
            )}
          </div>
        )}

        {phase === Phase.SUCCESS && (
          <div className="fade-in space-y-8 pointer-events-auto">
            <div className="text-7xl mb-4 animate-bounce">❤️</div>
            <h2 className="text-5xl md:text-7xl font-serif italic text-glow">I Knew It.</h2>
            <p className="text-gray-400 font-light italic text-xl">
              "To the moon and back, across all lifetimes."
            </p>
            <div className="flex flex-col items-center gap-6 mt-12">
              <button 
                onClick={goToInstagram}
                className="px-8 py-3 bg-white/5 border border-white/20 rounded-full text-sm tracking-widest hover:bg-white/10 transition-all flex items-center gap-3 group"
              >
                <svg className="w-5 h-5 group-hover:scale-110 transition-transform" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                </svg>
                GO BACK TO INSTAGRAM
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Decorative Overlays */}
      <div className="fixed inset-0 pointer-events-none border-[10px] md:border-[20px] border-white/5 mix-blend-overlay"></div>
      <div className="fixed top-0 left-0 w-full h-32 bg-gradient-to-b from-black to-transparent opacity-50"></div>
      <div className="fixed bottom-0 left-0 w-full h-32 bg-gradient-to-t from-black to-transparent opacity-50"></div>
    </div>
  );
};

export default App;
