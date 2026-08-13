
import React, { useState, useCallback, useRef, useEffect } from 'react';
import { UserPreferences, Destination, DestinationDetail, AppStep } from './types';
import { generateDestinations, getDestinationDetail } from './services/geminiService';
import InputForm from './components/InputForm';
import Wheel from './components/Wheel';
import BlogView from './components/BlogView';

const App: React.FC = () => {
  const [step, setStep] = useState<AppStep>('welcome');
  const [prefs, setPrefs] = useState<UserPreferences | null>(null);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [spinning, setSpinning] = useState(false);
  const [winner, setWinner] = useState<Destination | null>(null);
  const [detailsCache, setDetailsCache] = useState<Record<string, DestinationDetail>>({});
  const [loadingBlog, setLoadingBlog] = useState(false);
  
  const preFetchQueue = useRef<Set<string>>(new Set());
  const searchId = useRef(0);
  const winnerDetailRequestId = useRef(0);

  const handleStartPlanning = () => setStep('setup');

  const startBackgroundPrefetch = useCallback(async (items: Destination[], currentPrefs: UserPreferences) => {
    const activeSearchId = searchId.current;
    setDetailsCache({});
    preFetchQueue.current.clear();
    
    // Batch process pre-fetching for all destinations in background
    items.forEach(async (dest) => {
      if (preFetchQueue.current.has(dest.id)) return;
      preFetchQueue.current.add(dest.id);
      
      try {
        const detail = await getDestinationDetail(dest, currentPrefs);
        if (searchId.current === activeSearchId) {
          setDetailsCache(prev => ({ ...prev, [dest.id]: detail }));
        }
      } catch (e) {
        console.warn(`Silent pre-fetch failed for ${dest.name}`, e);
      } finally {
        preFetchQueue.current.delete(dest.id);
      }
    });
  }, []);

  const prepareWinnerDetail = useCallback(async (selected: Destination, currentPrefs: UserPreferences) => {
    const requestId = ++winnerDetailRequestId.current;
    try {
      const detail = await getDestinationDetail(selected, currentPrefs);
      if (winnerDetailRequestId.current === requestId) {
        setDetailsCache(prev => ({ ...prev, [selected.id]: detail }));
      }
    } catch (e) {
      console.warn(`Winner guide failed for ${selected.name}`, e);
    }
  }, []);

  const handleSetupSubmit = async (newPrefs: UserPreferences) => {
    setPrefs(newPrefs);
    setStep('generating');
    searchId.current += 1;
    try {
      const results = await generateDestinations(newPrefs);
      if (results.length < 2) {
        throw new Error('Gemini returned too few destinations to create a wheel.');
      }
      setDestinations(results);
      setStep('wheel');
      
      // Start fetching all details in the background immediately
      startBackgroundPrefetch(results, newPrefs);
    } catch (error) {
      console.error(error);
      alert("Something went wrong curating your trip. Please try again.");
      setStep('setup');
    }
  };

  const handleSpin = () => {
    if (spinning) return;
    setWinner(null);
    setSpinning(true);
  };

  const handleSpinFinish = (selected: Destination) => {
    setSpinning(false);
    setWinner(selected);
    if (prefs) {
      prepareWinnerDetail(selected, prefs);
    }
  };

  const handleOpenBlog = async () => {
    if (!winner || !prefs) return;
    
    if (detailsCache[winner.id]) {
      setStep('blog');
      return;
    }

    setLoadingBlog(true);
    try {
      const detail = await getDestinationDetail(winner, prefs);
      setDetailsCache(prev => ({ ...prev, [winner.id]: detail }));
      setStep('blog');
    } catch (error) {
      console.error(error);
      alert("Could not load travel guide.");
    } finally {
      setLoadingBlog(false);
    }
  };

  const handleEditSettings = () => {
    setStep('setup');
  };

  const handleRestart = () => {
    setStep('welcome');
    setPrefs(null);
    setDestinations([]);
    setWinner(null);
    setDetailsCache({});
    preFetchQueue.current.clear();
    searchId.current += 1;
  };

  return (
    <div className="min-h-screen bg-black text-white selection:bg-blue-500 selection:text-white overflow-x-hidden">
      <div className="fixed inset-0 overflow-hidden pointer-events-none opacity-20">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-600/30 blur-[150px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-purple-600/20 blur-[150px] rounded-full" />
      </div>

      <main className="relative z-10 container mx-auto px-6 py-12 md:py-24">
        {step === 'welcome' && (
          <div className="max-w-4xl mx-auto text-center space-y-12">
            <h2 className="text-sm font-bold tracking-[0.5em] uppercase text-blue-500 animate-pulse">Your Journey Begins Here</h2>
            <h1 className="text-7xl md:text-9xl font-serif leading-none tracking-tight">
              Escape the <br /> 
              <span className="italic text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400">Ordinary.</span>
            </h1>
            <p className="text-xl md:text-2xl text-neutral-400 max-w-2xl mx-auto font-light leading-relaxed">
              WanderWheel uses artificial intelligence to find your next soul-searching adventure. 
              Tell us your vibe, and let fate do the rest.
            </p>
            <button 
              onClick={handleStartPlanning}
              className="group relative px-12 py-6 bg-white text-black font-black text-lg rounded-2xl overflow-hidden transition-all hover:scale-105 active:scale-95 shadow-[0_20px_50px_rgba(255,255,255,0.15)]"
            >
              <span className="relative z-10">Start Discovering</span>
              <div className="absolute inset-0 bg-blue-500 translate-y-[100%] group-hover:translate-y-0 transition-transform duration-500" />
            </button>
          </div>
        )}

        {step === 'setup' && (
          <div className="max-w-4xl mx-auto space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-700">
            <div className="text-center space-y-4">
              <h2 className="text-4xl md:text-6xl font-serif">{prefs ? 'Update Journey' : 'Plan Your Escape'}</h2>
              <p className="text-neutral-500">Refine your search to find the perfect match.</p>
            </div>
            <InputForm onSubmit={handleSetupSubmit} initialPrefs={prefs || undefined} />
            <div className="text-center">
              <button onClick={handleRestart} className="text-sm text-neutral-500 hover:text-white transition-colors">Start from scratch</button>
            </div>
          </div>
        )}

        {step === 'generating' && (
          <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-12 text-center">
            <div className="relative">
              <div className="w-24 h-24 border-t-4 border-blue-500 border-solid rounded-full animate-spin"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-12 h-12 bg-blue-500/20 rounded-full animate-ping"></div>
              </div>
            </div>
            <div className="space-y-4">
              <h2 className="text-4xl font-serif animate-pulse">Scanning the globe...</h2>
              <p className="text-neutral-500 max-w-sm mx-auto">
                Checking logistics and curating 8 unique adventures for your vibe.
              </p>
            </div>
          </div>
        )}

        {step === 'wheel' && (
          <div className="max-w-5xl mx-auto space-y-16 animate-in fade-in zoom-in-95 duration-500">
            <div className="flex justify-between items-center">
               <div className="text-left space-y-1">
                 <h2 className="text-3xl md:text-5xl font-serif">The Wheel of Fate</h2>
                 <p className="text-neutral-500 uppercase tracking-widest text-[10px] font-bold">Spin to lock your next destination</p>
               </div>
               <button 
                 onClick={handleEditSettings}
                 className="px-6 py-3 bg-white/5 border border-white/10 rounded-xl text-xs font-bold hover:bg-white/10 transition-all flex items-center gap-2"
               >
                 <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                 Edit Search
               </button>
            </div>

            <div className="flex flex-col items-center space-y-12">
              <Wheel 
                destinations={destinations} 
                onFinish={handleSpinFinish} 
                spinning={spinning} 
              />
              
              {!winner && !spinning && (
                <button 
                  onClick={handleSpin}
                  className="px-16 py-6 bg-blue-600 hover:bg-blue-500 text-white font-black text-xl rounded-full shadow-[0_10px_40px_-10px_rgba(37,99,235,0.6)] transition-all animate-bounce"
                >
                  Spin the Wheel
                </button>
              )}

              {winner && (
                <div className="w-full max-w-md animate-in fade-in slide-in-from-top-4 duration-500">
                  <div className="bg-neutral-900 border border-white/10 rounded-3xl p-8 text-center space-y-6 shadow-2xl overflow-hidden relative">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 blur-3xl -mr-16 -mt-16 rounded-full" />
                    <div>
                      <span className="text-xs font-bold uppercase text-blue-500 tracking-widest mb-2 block">{winner.category}</span>
                      <h3 className="text-4xl font-serif">{winner.name}</h3>
                      <p className="text-neutral-400 mt-2">{winner.country}</p>
                    </div>
                    <p className="text-neutral-300 italic">"{winner.shortDescription}"</p>
                    <div className="pt-4 flex flex-col gap-4">
                      <button 
                        onClick={handleOpenBlog}
                        disabled={loadingBlog}
                        className={`w-full py-4 font-bold rounded-xl transition-all active:scale-[0.98] flex items-center justify-center gap-3 ${
                          detailsCache[winner.id] ? 'bg-white text-black hover:scale-[1.02]' : 'bg-white/10 text-white hover:bg-white/15'
                        }`}
                      >
                        {loadingBlog ? (
                          <>
                            <div className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                            Opening...
                          </>
                        ) : detailsCache[winner.id] ? (
                          'Explore Destination'
                        ) : (
                          'Open Guide'
                        )}
                      </button>
                      <button 
                        onClick={() => setWinner(null)}
                        className="w-full py-4 bg-neutral-800 text-white font-bold rounded-xl transition-all hover:bg-neutral-700"
                      >
                        Spin Again
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {step === 'blog' && winner && detailsCache[winner.id] && (
          <BlogView 
            detail={detailsCache[winner.id]} 
            destination={winner} 
            onClose={() => setStep('wheel')}
            onEdit={handleEditSettings}
          />
        )}
      </main>

      {step !== 'welcome' && (
        <button 
          onClick={handleRestart}
          className="fixed bottom-8 right-8 z-40 p-4 bg-neutral-900/80 backdrop-blur-lg border border-white/10 rounded-full hover:bg-white/10 transition-all shadow-xl group"
          title="Restart App"
        >
          <svg className="w-6 h-6 transition-transform group-hover:rotate-180 duration-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </button>
      )}
    </div>
  );
};

export default App;
