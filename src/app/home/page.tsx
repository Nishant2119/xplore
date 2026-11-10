// app/page.tsx
'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';

// --------------------------------------------------------------------------
// DATA DECKS
// --------------------------------------------------------------------------
const DECKS: Record<string, Array<{
  id: string;
  title: string;
  snippet: string;
  distMeters: string;
  distFeet: string;
  category: string;
  meta: string;
  bg: string;
  detail: string;
  liked: boolean;
}>> = {
  food: [
    { id: "f1", title: "Gion Duck Ramen", snippet: "80-year-old traditional duck broth simmered slowly in Kyoto mountain spring water.", distMeters: "180m Nearby", distFeet: "590ft Nearby", category: "Artisanal Dining", meta: "⭐️ 4.9 • 6 min walk", bg: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=800&q=80", detail: "Prepared using slow-simmered local duck broth seasoned with rich dark soy sauce from nearby Shiga prefecture. Noodles are hand-rolled fresh every morning by third-generation noodle masters.", liked: false },
    { id: "f2", title: "Matcha Parfait Studio", snippet: "Ceremonial grade Uji green tea ice cream layered with sweet adzuki beans.", distMeters: "310m Nearby", distFeet: "1015ft Nearby", category: "Traditional Desserts", meta: "⭐ 4.8 • 8 min walk", bg: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=800&q=80", detail: "Uses first-harvest Uji matcha whisked directly to order. A celebrated sweet treat enjoyed by tea lovers and pilgrims visiting Kyoto since 1922.", liked: false }
  ],
  places: [
    { id: "p1", title: "Yasaka Pagoda Alley", snippet: "Cobblestone path framed by historic wooden machiya townhouses.", distMeters: "120m Nearby", distFeet: "390ft Nearby", category: "Historic Lane", meta: "⏱️ Open 24/7 • 2 min walk", bg: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=800&q=80", detail: "Walk through early in the morning or at dusk for soft lantern light. It is one of Japan's best-preserved Edo-period streetscapes.", liked: false },
    { id: "p2", title: "Kamo River Promenade", snippet: "Peaceful riverside walkway where locals and artists relax at dusk.", distMeters: "450m Nearby", distFeet: "1475ft Nearby", category: "Scenic Promenade", meta: "⏱️ Open 24/7 • 9 min walk", bg: "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=800&q=80", detail: "A popular social gathering riverbank for centuries. An ideal spot to enjoy evening breezes, street food, and acoustic music performances.", liked: false }
  ],
  lore: [
    { id: "l1", title: "Guardians of Fushimi", snippet: "Why sacred foxes hold rice granary keys in their jaws at local shrines.", distMeters: "500m Radius", distFeet: "1600ft Radius", category: "Mythology & Lore", meta: "📖 2 min read", bg: "https://images.unsplash.com/photo-1528164344705-47542687990d?auto=format&fit=crop&w=800&q=80", detail: "Kitsune (fox spirits) act as sacred messengers to Inari, deity of agriculture and wealth. Keys held in their mouths represent access to rice granaries and good fortune.", liked: false }
  ],
  culture: [
    { id: "c1", title: "Kyo-Yuzen Silk Dyeing", snippet: "Master artisans dye fine silk kimonos using natural river water currents.", distMeters: "Craft Heritage", distFeet: "Craft Heritage", category: "Traditional Wear", meta: "🎭 Workshop Nearby", bg: "https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?auto=format&fit=crop&w=800&q=80", detail: "Originating in the 17th century, Kyo-Yuzen involves hand-stenciling dynamic floral motifs directly onto raw silk, setting the standard for kimono fashion.", liked: false }
  ]
};

export default function HomePage() {
  const [domain, setDomain] = useState<string>('food');
  const [index, setIndex] = useState<number>(0);
  const [decksState, setDecksState] = useState(DECKS);
  const [unitMode, setUnitMode] = useState<'metric' | 'imperial'>('metric');
  const [radius, setRadius] = useState<number>(500);

  const [mobRadiusOpen, setMobRadiusOpen] = useState<boolean>(false);
  const [deskRadiusOpen, setDeskRadiusOpen] = useState<boolean>(false);
  const [sideDrawerOpen, setSideDrawerOpen] = useState<boolean>(false);
  const [itineraryModalOpen, setItineraryModalOpen] = useState<boolean>(false);
  const [cameraModalOpen, setCameraModalOpen] = useState<boolean>(false);
  const [voiceModalOpen, setVoiceModalOpen] = useState<boolean>(false);

  const cardRefMob = useRef<HTMLDivElement>(null);
  const cardRefDesk = useRef<HTMLDivElement>(null);
  
  // Drag tracking refs
  const dragRef = useRef({
    startX: 0,
    startY: 0,
    currentX: 0,
    currentY: 0,
    isDragging: false
  });

  const currentItem = decksState[domain][index];
  const distText = unitMode === 'metric' ? currentItem.distMeters : currentItem.distFeet;

  const savedCount = Object.values(decksState).reduce(
    (acc, deck) => acc + deck.filter(item => item.liked).length,
    0
  );

  const getImperialRadius = (m: number) => 
    m === 500 ? '1600ft' : m === 1000 ? '3200ft' : m === 5000 ? '3 miles' : Math.round(m * 3.28084) + 'ft';

  const switchDeck = (newDomain: string) => {
    if (!decksState[newDomain]) return;
    setDomain(newDomain);
    setIndex(0);
  };

  const toggleWishlist = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setDecksState(prev => {
      const updated = { ...prev };
      const item = updated[domain][index];
      item.liked = !item.liked;
      return updated;
    });
  };

  const changeRadius = (newRadius: number) => {
    setRadius(newRadius);
    setMobRadiusOpen(false);
    setDeskRadiusOpen(false);
  };

  const removeItem = (targetDomain: string, id: string) => {
    setDecksState(prev => {
      const updated = { ...prev };
      const item = updated[targetDomain].find(i => i.id === id);
      if (item) item.liked = false;
      return updated;
    });
  };

  // Robust Swipe Physics Handler using window listeners
  useEffect(() => {
    const onStart = (clientX: number, clientY: number, target: EventTarget | null) => {
      const activeCard = window.innerWidth >= 1024 ? cardRefDesk.current : cardRefMob.current;
      if (!activeCard || !target || !activeCard.contains(target as Node)) return;

      dragRef.current.isDragging = true;
      dragRef.current.startX = clientX;
      dragRef.current.startY = clientY;
      dragRef.current.currentX = 0;
      dragRef.current.currentY = 0;

      activeCard.classList.remove('reset-transition', 'swipe-out-transition');
    };

    const onMove = (clientX: number, clientY: number) => {
      if (!dragRef.current.isDragging) return;
      const activeCard = window.innerWidth >= 1024 ? cardRefDesk.current : cardRefMob.current;
      if (!activeCard) return;

      dragRef.current.currentX = clientX - dragRef.current.startX;
      dragRef.current.currentY = clientY - dragRef.current.startY;

      activeCard.style.transform = `translate3d(${dragRef.current.currentX}px, ${dragRef.current.currentY}px, 0) rotate(${dragRef.current.currentX * 0.06}deg)`;
    };

    const onEnd = () => {
      if (!dragRef.current.isDragging) return;
      dragRef.current.isDragging = false;

      const activeCard = window.innerWidth >= 1024 ? cardRefDesk.current : cardRefMob.current;
      if (!activeCard) return;

      const swipeThreshold = 90;
      const { currentX, currentY } = dragRef.current;

      if (currentX > swipeThreshold) {
        // Liked / Swiped Right
        setDecksState(prev => {
          const updated = { ...prev };
          const item = updated[domain][index];
          if (!item.liked) item.liked = true;
          return updated;
        });
        animateSwipeOut(activeCard, currentX, currentY);
      } else if (currentX < -swipeThreshold || currentY > swipeThreshold) {
        // Swiped Left or Down
        animateSwipeOut(activeCard, currentX, currentY);
      } else {
        // Snap back
        activeCard.classList.add('reset-transition');
        activeCard.style.transform = 'translate3d(0, 0, 0) rotate(0deg)';
        dragRef.current.currentX = 0;
        dragRef.current.currentY = 0;
      }
    };

    const animateSwipeOut = (activeCard: HTMLDivElement, currentX: number, currentY: number) => {
      activeCard.classList.add('swipe-out-transition');
      const throwX = currentX > 0 ? currentX + 350 : currentX - 350;

      activeCard.style.transform = `translate3d(${throwX}px, ${currentY + 150}px, 0) rotate(${currentX * 0.12}deg)`;
      activeCard.style.opacity = '0';

      setTimeout(() => {
        setIndex(prev => (prev + 1) % DECKS[domain].length);
        activeCard.classList.remove('swipe-out-transition');
        activeCard.style.transform = 'translate3d(0, 0, 0) rotate(0deg)';
        activeCard.style.opacity = '1';
        dragRef.current.currentX = 0;
        dragRef.current.currentY = 0;
      }, 350);
    };

    // Event Listeners
    const handleTouchStart = (e: TouchEvent) => onStart(e.touches[0].clientX, e.touches[0].clientY, e.target);
    const handleTouchMove = (e: TouchEvent) => {
      if (dragRef.current.isDragging) {
        if (e.cancelable) e.preventDefault();
        onMove(e.touches[0].clientX, e.touches[0].clientY);
      }
    };
    const handleTouchEnd = () => onEnd();

    const handleMouseDown = (e: MouseEvent) => onStart(e.clientX, e.clientY, e.target);
    const handleMouseMove = (e: MouseEvent) => onMove(e.clientX, e.clientY);
    const handleMouseUp = () => onEnd();

    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: false });
    window.addEventListener('touchend', handleTouchEnd);

    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);

      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [domain, index]);

  return (
    <div className="bg-slate-950 text-slate-100 min-h-screen flex justify-center items-center overflow-x-hidden font-sans select-none">
      <style jsx global>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        .glass-panel { background: rgba(15, 23, 42, 0.75); backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px); }
        .glass-card { background: rgba(30, 41, 59, 0.65); backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px); }
        .card-perspective { perspective: 1200px; }
        .stack-top { transform: translateY(0) scale(1) rotate(0deg); z-index: 30; opacity: 1; }
        .stack-back { transform: translateY(-16px) scale(0.94) rotate(-1.5deg); z-index: 10; opacity: 0.4; filter: blur(2px); }
        .reset-transition { transition: transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275); }
        .swipe-out-transition { transition: transform 0.35s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.35s ease-out; }
      `}</style>

      {/* MOBILE VIEW */}
      <div className="flex lg:hidden w-full max-w-sm h-[844px] bg-slate-950 rounded-[48px] border border-slate-800 shadow-[0_0_50px_rgba(0,0,0,0.9)] overflow-hidden flex-col justify-between relative my-auto">
        <header className="p-6 pt-8 flex justify-between items-center z-40">
          <div className="relative inline-block text-left">
            <button 
              onClick={(e) => { e.stopPropagation(); setMobRadiusOpen(!mobRadiusOpen); }} 
              className="glass-panel px-3.5 py-1.5 rounded-full border border-white/10 flex items-center space-x-1.5 focus:outline-none"
            >
              <span className="text-[11px] font-semibold tracking-wider uppercase text-slate-200">
                Kyoto • {unitMode === 'metric' ? `${radius}m` : getImperialRadius(radius)}
              </span>
              <svg className="w-3 h-3 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 9l-7 7-7-7"></path></svg>
            </button>
            {mobRadiusOpen && (
              <div className="absolute left-0 mt-2 w-36 rounded-2xl glass-card border border-slate-700 shadow-2xl overflow-hidden z-50">
                <button onClick={() => changeRadius(500)} className="block w-full text-left px-4 py-3 text-xs text-white hover:bg-slate-700 transition font-bold border-b border-slate-700/50">500m Radius</button>
                <button onClick={() => changeRadius(1000)} className="block w-full text-left px-4 py-3 text-xs text-white hover:bg-slate-700 transition font-bold border-b border-slate-700/50">1000m Radius</button>
                <button onClick={() => changeRadius(5000)} className="block w-full text-left px-4 py-3 text-xs text-white hover:bg-slate-700 transition font-bold">5000m Radius</button>
              </div>
            )}
          </div>
          <div className="flex items-center space-x-2">
            <button onClick={() => setItineraryModalOpen(true)} className="glass-panel px-3 py-1.5 rounded-full border border-white/10 flex items-center space-x-1.5 text-rose-400 hover:bg-slate-800/80 transition active:scale-95">
              <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>
              <span className="text-xs font-bold text-white">{savedCount}</span>
            </button>
            <button onClick={() => setSideDrawerOpen(true)} className="w-9 h-9 rounded-full bg-slate-800/80 hover:bg-slate-800 border border-white/15 flex items-center justify-center text-emerald-400 transition shadow-lg">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.2"><path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16m-7 6h7" /></svg>
            </button>
          </div>
        </header>

        <div className="px-6 z-30">
          <div className="glass-panel p-1 rounded-full border border-white/10 flex justify-between items-center text-xs">
            {['food', 'places', 'lore', 'culture'].map((d) => (
              <button 
                key={d} 
                onClick={() => switchDeck(d)} 
                className={`flex-1 py-2 rounded-full font-semibold transition capitalize ${domain === d ? 'bg-emerald-500 text-slate-950 shadow-lg' : 'text-slate-400 hover:text-white'}`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>

        <main className="relative flex-1 my-4 px-6 flex items-center justify-center card-perspective z-20">
          <div className="stack-back absolute w-[88%] h-[450px] bg-slate-800 rounded-[36px] border border-white/10 shadow-2xl"></div>
          
          <div ref={cardRefMob} className="stack-top cursor-grab active:cursor-grabbing absolute w-[96%] h-[460px] rounded-[36px] border border-white/15 shadow-[0_20px_50px_rgba(0,0,0,0.9)] overflow-hidden flex flex-col justify-end p-6 touch-none">
            <div className="absolute inset-0 bg-cover bg-center transition-all duration-700 scale-105 pointer-events-none" style={{ backgroundImage: `url('${currentItem.bg}')` }}></div>
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/50 to-transparent pointer-events-none"></div>
            <div className="absolute top-5 left-5 right-5 flex justify-between items-center z-20">
              <span className="glass-panel text-emerald-300 text-[10px] font-bold tracking-wider uppercase px-3.5 py-1.5 rounded-full border border-emerald-500/30">
                {distText}
              </span>
              <button 
                onClick={toggleWishlist} 
                className={`w-10 h-10 rounded-full border border-white/20 flex items-center justify-center transition shadow-lg ${currentItem.liked ? 'bg-rose-500/20 text-rose-500 border-rose-500' : 'glass-panel text-slate-300 hover:text-rose-400'}`}
              >
                <svg className={`w-5 h-5 ${currentItem.liked ? 'fill-current scale-125' : 'fill-none stroke-current'} transition-transform duration-150`} viewBox="0 0 24 24" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.684a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/></svg>
              </button>
            </div>
            <div className="relative z-10 space-y-2 pointer-events-none">
              <span className="text-emerald-400 text-[11px] font-bold uppercase tracking-widest">{currentItem.category}</span>
              <h1 className="text-2xl font-extrabold text-white tracking-tight leading-tight">{currentItem.title}</h1>
              <p className="text-xs text-slate-200 line-clamp-2 leading-relaxed font-medium">{currentItem.snippet}</p>
              <div className="pt-3 flex items-center justify-between border-t border-white/15 text-xs text-slate-300">
                <span className="font-semibold text-slate-200">{currentItem.meta}</span>
                <Link href={`/search/city/kyoto?spot=${currentItem.id}`} className="text-emerald-400 text-[11px] font-bold underline pointer-events-auto">View Details →</Link>
              </div>
            </div>
          </div>
        </main>

        <div className="px-6 pb-8 z-30">
          <div className="glass-panel border border-white/15 rounded-full p-2 flex items-center justify-between shadow-2xl">
            <button onClick={() => setCameraModalOpen(true)} className="w-12 h-12 rounded-full bg-slate-800/90 flex items-center justify-center text-emerald-400">📷</button>
            <button onClick={() => setVoiceModalOpen(true)} className="flex-1 mx-2 h-12 bg-gradient-to-r from-emerald-400 to-teal-500 rounded-full flex items-center justify-center space-x-2 text-slate-950 font-extrabold text-xs shadow-lg">🎙️ Ask Voice AI</button>
            <button onClick={() => setVoiceModalOpen(true)} className="w-12 h-12 rounded-full bg-slate-800/90 flex items-center justify-center">💬</button>
          </div>
        </div>

        {sideDrawerOpen && (
          <div className="absolute inset-0 z-50 flex justify-end">
            <div onClick={() => setSideDrawerOpen(false)} className="absolute inset-0 bg-slate-950/60 backdrop-blur-md transition-opacity"></div>
            <div className="relative w-[86%] bg-slate-950/95 backdrop-blur-2xl border-l border-white/15 p-5 pt-8 flex flex-col justify-between shadow-2xl overflow-y-auto z-10">
              <div className="space-y-5">
                <div className="flex justify-between items-center pb-3 border-b border-slate-800">
                  <span className="text-xs font-bold uppercase tracking-widest text-emerald-400">Categories</span>
                  <button onClick={() => setSideDrawerOpen(false)} className="w-8 h-8 rounded-full bg-slate-800 text-slate-300 font-bold">✕</button>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {[['food', '🍜'], ['places', '⛩️'], ['lore', '🌙'], ['culture', '🎭']].map(([d, icon]) => (
                    <button key={d} onClick={() => { switchDeck(d); setSideDrawerOpen(false); }} className="glass-card p-3 rounded-2xl border border-slate-800 text-left capitalize">
                      {icon} <span className="font-bold block text-white mt-2">{d}</span>
                    </button>
                  ))}
                </div>
                <button onClick={() => { setUnitMode(unitMode === 'metric' ? 'imperial' : 'metric'); setSideDrawerOpen(false); }} className="w-full py-3 bg-slate-900 border border-slate-700 text-emerald-400 font-bold rounded-xl text-xs">Toggle Distance Units</button>
              </div>
              <button onClick={() => setSideDrawerOpen(false)} className="w-full py-3 bg-slate-900 text-slate-300 font-bold rounded-full text-xs">Back</button>
            </div>
          </div>
        )}
      </div>

      {/* DESKTOP VIEW */}
      <div className="hidden lg:flex w-full h-screen overflow-hidden bg-slate-950">
        <aside className="w-72 bg-slate-900/90 backdrop-blur-2xl border-r border-slate-800/80 flex flex-col justify-between p-6 z-40">
          <div className="space-y-8">
            <div className="flex items-center space-x-3 px-2">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center shadow-lg shadow-emerald-500/20 text-slate-950 font-black text-xl">AI</div>
              <div>
                <h1 className="text-sm font-extrabold text-white">Tourist AI</h1>
                <p className="text-[10px] text-emerald-400 font-semibold tracking-wider uppercase">Desktop Suite v2.8</p>
              </div>
            </div>
            <div className="space-y-1.5">
              <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">Explore Domains</p>
              {[
                { id: 'food', label: 'Artisanal Food & Dining', icon: '🍜' },
                { id: 'places', label: 'Historic Places & Lanes', icon: '⛩️' },
                { id: 'lore', label: 'Mythology & Lore', icon: '🌙' },
                { id: 'culture', label: 'Culture & Workshops', icon: '🎭' }
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => switchDeck(item.id)}
                  className={`w-full flex items-center space-x-3 px-3.5 py-3 rounded-2xl text-xs transition ${domain === item.id ? 'bg-emerald-500 text-slate-950 font-semibold shadow-lg' : 'text-slate-400 hover:text-white hover:bg-slate-800/60 font-medium'}`}
                >
                  <span>{item.icon}</span><span>{item.label}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="glass-card p-3.5 rounded-2xl border border-slate-800 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-sm font-bold text-emerald-300">AR</div>
              <div>
                <h3 className="text-xs font-bold text-white">Alex Rivera</h3>
                <p className="text-[10px] text-emerald-400 font-medium">PRO Explorer</p>
              </div>
            </div>
            <button onClick={() => setUnitMode(unitMode === 'metric' ? 'imperial' : 'metric')} className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-emerald-400 text-[10px] font-bold rounded-xl transition">
              {unitMode === 'metric' ? `${radius}m` : getImperialRadius(radius)}
            </button>
          </div>
        </aside>

        <div className="flex-1 flex flex-col h-screen overflow-y-auto bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
          <header className="px-8 py-6 flex justify-between items-center border-b border-slate-800/60 bg-slate-950/40 backdrop-blur-md sticky top-0 z-40">
            <div className="relative inline-block text-left">
              <button onClick={(e) => { e.stopPropagation(); setDeskRadiusOpen(!deskRadiusOpen); }} className="glass-panel px-4 py-2 rounded-full border border-white/10 flex items-center space-x-2.5 hover:bg-slate-800/80 transition cursor-pointer">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
                <span className="text-xs font-bold tracking-wider uppercase text-slate-200">
                  Kyoto • {unitMode === 'metric' ? `${radius}m Radius` : `${getImperialRadius(radius)} Radius`}
                </span>
                <svg className="w-3.5 h-3.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 9l-7 7-7-7"></path></svg>
              </button>
              {deskRadiusOpen && (
                <div className="absolute left-0 mt-2 w-48 rounded-2xl glass-card border border-slate-700 shadow-2xl overflow-hidden z-50">
                  <button onClick={() => changeRadius(500)} className="block w-full text-left px-5 py-3.5 text-xs text-white hover:bg-slate-700 font-bold border-b border-slate-700/50">500m Radius</button>
                  <button onClick={() => changeRadius(1000)} className="block w-full text-left px-5 py-3.5 text-xs text-white hover:bg-slate-700 font-bold border-b border-slate-700/50">1000m Radius</button>
                  <button onClick={() => changeRadius(5000)} className="block w-full text-left px-5 py-3.5 text-xs text-white hover:bg-slate-700 font-bold">5000m Radius</button>
                </div>
              )}
            </div>
            <div className="flex items-center space-x-3">
              <button onClick={() => setItineraryModalOpen(true)} className="glass-panel px-4 py-2 rounded-full border border-white/10 flex items-center space-x-2 text-rose-400 hover:bg-slate-800/80 transition shadow-lg">
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>
                <span className="text-xs font-extrabold text-white">{savedCount} Saved</span>
              </button>
              <button onClick={() => setCameraModalOpen(true)} className="px-4 py-2 rounded-full bg-slate-800/80 hover:bg-slate-800 border border-white/15 text-xs font-bold text-slate-200 flex items-center space-x-2">
                <span className="text-emerald-400">📷</span><span>Visual Scan</span>
              </button>
              <button onClick={() => setVoiceModalOpen(true)} className="px-5 py-2 rounded-full bg-gradient-to-r from-emerald-400 to-teal-500 text-xs font-black text-slate-950 flex items-center space-x-2 shadow-lg shadow-emerald-500/20">
                <span>🎙️</span><span>Ask Voice AI</span>
              </button>
            </div>
          </header>

          <main className="flex-1 max-w-7xl w-full mx-auto p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center justify-center z-20">
            <div className="lg:col-span-7 flex flex-col items-center justify-center relative card-perspective h-[540px]">
              <div className="stack-back absolute w-[390px] h-[480px] bg-slate-900 rounded-[36px] border border-white/10 shadow-2xl"></div>
              <div ref={cardRefDesk} className="stack-top cursor-grab active:cursor-grabbing absolute w-[400px] h-[490px] rounded-[36px] border border-white/20 shadow-2xl overflow-hidden flex flex-col justify-end p-7">
                <div className="absolute inset-0 bg-cover bg-center transition-all duration-700 scale-105 pointer-events-none" style={{ backgroundImage: `url('${currentItem.bg}')` }}></div>
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-transparent pointer-events-none"></div>
                <div className="absolute top-6 left-6 right-6 flex justify-between items-center z-20">
                  <span className="glass-panel text-emerald-300 text-xs font-bold tracking-wider uppercase px-3.5 py-1.5 rounded-full border border-emerald-500/30">
                    {distText}
                  </span>
                  <button 
                    onClick={toggleWishlist} 
                    className={`w-11 h-11 rounded-full border border-white/20 flex items-center justify-center transition shadow-xl ${currentItem.liked ? 'bg-rose-500/20 text-rose-500 border-rose-500' : 'glass-panel text-slate-300 hover:text-rose-400'}`}
                  >
                    <svg className={`w-5 h-5 ${currentItem.liked ? 'fill-current scale-125' : 'fill-none stroke-current'} transition-transform duration-150`} viewBox="0 0 24 24" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.684a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/></svg>
                  </button>
                </div>
                <div className="relative z-10 space-y-2 pointer-events-none">
                  <span className="text-emerald-400 text-xs font-extrabold uppercase tracking-widest">{currentItem.category}</span>
                  <h2 className="text-3xl font-black text-white tracking-tight leading-tight">{currentItem.title}</h2>
                  <p className="text-sm text-slate-200 line-clamp-2 leading-relaxed font-medium">{currentItem.snippet}</p>
                  <div className="pt-4 flex items-center justify-between border-t border-white/15 text-xs text-slate-300">
                    <span className="font-bold text-slate-200">{currentItem.meta}</span>
                    <span className="text-emerald-400 text-xs font-extrabold">Swipe Right to Like →</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 h-[490px] glass-card rounded-[32px] border border-white/10 p-7 flex flex-col justify-between shadow-2xl relative overflow-hidden">
              <div className="space-y-4">
                <div className="flex justify-between items-center pb-3 border-b border-slate-800">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 px-3.5 py-1 rounded-full border border-emerald-500/20">
                    {currentItem.category}
                  </span>
                  <span className="text-xs font-semibold text-slate-400">{distText}</span>
                </div>
                <div className="space-y-1">
                  <h3 className="text-2xl font-black text-white tracking-tight">{currentItem.title}</h3>
                  <p className="text-xs font-bold text-amber-400">{currentItem.meta}</p>
                </div>
                <div className="space-y-2 pt-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Curated AI Context & History</h4>
                  <p className="text-sm text-slate-200 leading-relaxed font-normal">{currentItem.detail}</p>
                </div>
              </div>
              <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
                <Link href={`/search/city/kyoto?spot=${currentItem.id}`} className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 rounded-xl border border-white/10 pointer-events-auto">
                  Full View 🔍
                </Link>
                <button onClick={() => setVoiceModalOpen(true)} className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-xs font-extrabold text-slate-950 rounded-xl shadow-lg">Ask AI 💬</button>
              </div>
            </div>
          </main>
        </div>
      </div>

      {/* MODALS */}
      {itineraryModalOpen && (
        <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-2xl z-50 flex items-center justify-center p-6">
          <div className="max-w-lg w-full glass-card rounded-[36px] border border-white/15 p-8 flex flex-col justify-between space-y-6 shadow-2xl relative max-h-[80vh]">
            <div className="flex justify-between items-center pb-3 border-b border-slate-800">
              <div>
                <h2 className="text-lg font-black text-white">Trip Itinerary & Wishlist</h2>
                <p className="text-[11px] text-emerald-400 font-semibold">Your saved custom Kyoto spots</p>
              </div>
              <button onClick={() => setItineraryModalOpen(false)} className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-slate-300 font-bold">✕</button>
            </div>
            <div className="space-y-3 overflow-y-auto max-h-[50vh] pr-1">
              {savedCount === 0 ? (
                <div className="text-center py-8 text-xs text-slate-400">No saved spots yet. Swipe any card to the right!</div>
              ) : (
                Object.keys(decksState).map(d => 
                  decksState[d].filter(i => i.liked).map(item => (
                    <div key={item.id} className="glass-card p-4 rounded-2xl border border-slate-800 flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-12 h-12 rounded-xl bg-cover bg-center border border-slate-700" style={{ backgroundImage: `url('${item.bg}')` }}></div>
                        <div>
                          <h4 className="text-xs font-extrabold text-white">{item.title}</h4>
                          <p className="text-[10px] text-emerald-400 font-semibold">{item.category}</p>
                        </div>
                      </div>
                      <button onClick={() => removeItem(d, item.id)} className="text-slate-400 hover:text-rose-400 text-xs font-bold px-2 py-1">✕</button>
                    </div>
                  ))
                )
              )}
            </div>
            <button onClick={() => setItineraryModalOpen(false)} className="w-full py-3.5 bg-emerald-500 text-slate-950 font-extrabold rounded-2xl text-xs shadow-lg">Done</button>
          </div>
        </div>
      )}

      {cameraModalOpen && (
        <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-2xl z-50 flex items-center justify-center p-6">
          <div className="max-w-md w-full glass-card rounded-[36px] border border-white/15 p-8 flex flex-col items-center space-y-6 shadow-2xl">
            <div className="w-full flex justify-between items-center"><span className="text-sm font-bold text-white">AI Visual Scanner</span><button onClick={() => setCameraModalOpen(false)} className="text-white font-bold">✕</button></div>
            <div className="w-full h-64 rounded-3xl border border-emerald-500/30 bg-slate-900 flex flex-col items-center justify-center space-y-3"><span className="text-5xl">📷</span><p className="text-xs text-slate-300">Point at menus or signs</p></div>
            <button onClick={() => setCameraModalOpen(false)} className="w-full py-3.5 bg-emerald-500 text-slate-950 font-bold rounded-2xl text-xs">Capture</button>
          </div>
        </div>
      )}

      {voiceModalOpen && (
        <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-2xl z-50 flex items-center justify-center p-6">
          <div className="max-w-md w-full glass-card rounded-[36px] border border-white/15 p-8 flex flex-col items-center space-y-8 shadow-2xl">
            <div className="w-full flex justify-between items-center"><span className="text-sm font-bold text-white">Multimodal Voice AI</span><button onClick={() => setVoiceModalOpen(false)} className="text-white font-bold">✕</button></div>
            <div className="w-28 h-28 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center animate-ping"><div className="w-16 h-16 rounded-full bg-emerald-500 flex items-center justify-center text-slate-950 font-bold">🎙</div></div>
            <button onClick={() => setVoiceModalOpen(false)} className="w-full py-3.5 bg-slate-800 text-slate-200 font-bold rounded-2xl text-xs border">Stop Listening</button>
          </div>
        </div>
      )}
    </div>
  );
}
