import { useState, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { motion, AnimatePresence } from 'framer-motion';
import WorldScene from './components/WorldScene';
import Chapter1 from './components/Chapter1';
import Chapter2 from './components/Chapter2';

function FullscreenButton() {
  const [isFullscreen, setIsFullscreen] = useState(false);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(err => console.error(err));
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  return (
    <button
      onClick={toggleFullscreen}
      className="absolute top-6 right-6 z-[200] bg-white border-4 border-black rounded-full p-3 shadow-[0_4px_0_0_#000] hover:-translate-y-1 hover:shadow-[0_6px_0_0_#000] active:translate-y-1 active:shadow-none transition-all pointer-events-auto flex items-center justify-center"
      title="Toggle Fullscreen"
    >
      {isFullscreen ? 
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3"/></svg>
        : 
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>
      }
    </button>
  );
}

export default function MainApp() {
  const [chapter, setChapter] = useState(0); // 0 = Map, 1 = Chapter 1, 2 = Chapter 2
  const [started, setStarted] = useState(false);
  
  return (
    <div className="w-screen h-screen overflow-hidden m-0 p-0 relative bg-[#fffbeb]">
      
      {/* Dynamic 3D Scene based on Chapter State */}
      <Canvas shadows camera={{ position: [0, 40, 50], fov: 35 }}>
        <Suspense fallback={null}>
          <WorldScene chapter={chapter} onSelectChapter={setChapter} />
        </Suspense>
      </Canvas>

      {/* START SCREEN OVERLAY */}
      <AnimatePresence>
        {!started && (
          <motion.div 
            className="absolute inset-0 z-[100] flex flex-col items-center justify-center pointer-events-auto"
            initial={{ opacity: 1, backdropFilter: "blur(20px)" }}
            exit={{ opacity: 0, backdropFilter: "blur(0px)", transition: { duration: 1.5, ease: "easeInOut" } }}
          >
            <motion.h1 
              className="text-8xl font-extrabold text-[#fbbf24] font-quicksand tracking-widest mb-12 drop-shadow-[0_8px_4px_rgba(0,0,0,0.5)]"
              style={{ WebkitTextStroke: '3px black' }}
              initial={{ y: 0, scale: 1 }}
              exit={{ y: -150, scale: 0.4, opacity: 0, transition: { duration: 1.2, ease: "easeInOut" } }}
            >
              Picture Talk
            </motion.h1>

            <motion.button
              onClick={() => setStarted(true)}
              className="bg-[#4ade80] text-white px-12 py-4 rounded-full text-3xl font-extrabold shadow-[0_8px_0_0_#166534] border-4 border-white hover:scale-105 active:scale-95 active:translate-y-2 active:shadow-[0_0px_0_0_#166534] transition-all"
              initial={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 50, transition: { duration: 0.5 } }}
            >
              START NOW
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* OVERLAYS: Map Mode (chapter === 0) */}
      {chapter === 0 && started && (
        <div className="absolute inset-0 pointer-events-none z-50">
          {/* Right Context Bar */}
          <div className="absolute top-24 right-6 bg-white/90 backdrop-blur-sm p-4 rounded-3xl shadow-[0_8px_0_0_#000] border-4 border-black font-quicksand pointer-events-auto flex flex-col gap-2 w-64">
            <div className="font-bold text-xl border-b-2 border-black pb-2 mb-2">Activities Legend</div>
            <div className="flex items-center gap-2"><div className="w-4 h-4 bg-[#f59e0b] rounded-full border-2 border-black" /> Chapter 1: Picture Talk</div>
            <div className="flex items-center gap-2"><div className="w-4 h-4 bg-[#a855f7] rounded-full border-2 border-black" /> Chapter 2: Story Making</div>
          </div>
        </div>
      )}

      {/* OVERLAYS: Chapter 1 Mode (chapter === 1) */}
      {chapter === 1 && <Chapter1 onBack={() => setChapter(0)} />}

      {/* OVERLAYS: Chapter 2 Mode (chapter === 2) */}
      {chapter === 2 && <Chapter2 onBack={() => setChapter(0)} />}

      {/* Global Fullscreen Button */}
      <FullscreenButton />
    </div>
  );
}