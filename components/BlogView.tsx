
import React from 'react';
import { DestinationDetail, Destination } from '../types';

interface BlogViewProps {
  detail: DestinationDetail;
  destination: Destination;
  onClose: () => void;
  onEdit: () => void;
}

const BlogView: React.FC<BlogViewProps> = ({ detail, destination, onClose, onEdit }) => {
  const getImageUrl = (keyword: string) => {
    const seed = `${destination.id}-${keyword}`.replace(/[^a-z0-9-]/gi, '-');
    return `https://picsum.photos/seed/${encodeURIComponent(seed)}/1200/800`;
  };
  
  const heroKeyword = detail.imageKeywords?.[0] || `${destination.name} landscape cityscape`;
  const heroImage = getImageUrl(`${heroKeyword}-hero`);
  const mediaSpotlight = detail.mediaSpotlight || [];
  const imageKeywords = detail.imageKeywords || [];
  const travelOptions = detail.travelOptions || [];
  const budgetBreakdown = detail.budgetBreakdown || { stay: 'Not available', food: 'Not available', activities: 'Not available' };
  const firstTravelTip = detail.travelTips?.[0] || 'Plan ahead and confirm local requirements before booking.';

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black text-white selection:bg-blue-500 overflow-x-hidden">
      <div className="relative min-h-screen">
        
        {/* Navigation */}
        <nav className="fixed top-0 left-0 right-0 z-[100] p-4 md:p-6 flex justify-between items-center pointer-events-none">
          <div className="pointer-events-auto flex gap-2 md:gap-4">
             <div className="px-3 md:px-4 py-1.5 bg-black/60 backdrop-blur-2xl border border-white/10 rounded-full text-[9px] md:text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
                {destination.category}
             </div>
             <button 
               onClick={onEdit}
               className="px-3 md:px-4 py-1.5 bg-black/60 backdrop-blur-2xl border border-white/10 rounded-full text-[9px] md:text-[10px] font-black uppercase tracking-widest hover:bg-white/20 transition-all flex items-center gap-2"
             >
                Modify Search
             </button>
          </div>
          <button 
            onClick={onClose}
            className="pointer-events-auto p-3 md:p-4 bg-white text-black rounded-full hover:scale-110 transition-all shadow-xl"
          >
            <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </nav>

        {/* Hero Header */}
        <header className="relative h-[90vh] w-full flex items-end overflow-hidden">
          <img 
            src={heroImage} 
            alt={destination.name}
            className="absolute inset-0 w-full h-full object-cover brightness-[0.7]"
            onError={(e) => {
              (e.target as HTMLImageElement).src = `https://picsum.photos/seed/${destination.id}/1920/1080`;
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />
          
          <div className="relative z-10 w-full max-w-7xl mx-auto px-6 pb-20">
            <p className="text-blue-500 font-bold tracking-[0.4em] uppercase text-[10px] md:text-xs mb-4">Grounded Destination Insight</p>
            <h1 className="text-5xl md:text-[10rem] font-serif leading-[0.8] tracking-tighter mb-6 break-words whitespace-normal overflow-wrap-anywhere">
              {destination.name}
            </h1>
            <div className="flex flex-wrap items-center gap-4 text-xl md:text-4xl font-light text-white/70 italic">
              <span className="break-words">{destination.country}</span>
              <span className="h-px w-8 md:w-16 bg-white/30" />
              <span className="font-serif">Curated for your vibe</span>
            </div>
          </div>
        </header>

        {/* Content Container */}
        <div className="max-w-7xl mx-auto px-6 -mt-16 relative z-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16">
            
            {/* Main Column */}
            <div className="lg:col-span-8 space-y-20 pb-40">
              
              {/* Context Panel */}
              <section className="bg-neutral-900 border border-white/10 rounded-[3rem] p-8 md:p-16 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-80 h-80 bg-blue-500/10 blur-[120px] -mr-40 -mt-40 rounded-full" />
                
                <div className="grid grid-cols-2 md:grid-cols-3 gap-8 mb-16 py-10 border-y border-white/5 relative z-10">
                  <div className="space-y-1">
                    <span className="text-[9px] font-black uppercase tracking-widest text-blue-500 block mb-2">Visa & Entry</span>
                    <p className="text-xs md:text-sm font-medium leading-relaxed break-words">{detail.visaStatus}</p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-[9px] font-black uppercase tracking-widest text-blue-500 block mb-2">Optimal Timing</span>
                    <p className="text-xs md:text-sm font-medium leading-relaxed break-words">{detail.bestTimeToVisit}</p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-[9px] font-black uppercase tracking-widest text-blue-500 block mb-2">Finance</span>
                    <p className="text-xs md:text-sm font-medium leading-relaxed uppercase break-words">{detail.currency}</p>
                  </div>
                </div>

                {/* Narrative Text */}
                <div className="prose prose-invert prose-lg max-w-none break-words overflow-hidden">
                  {detail.content.split('\n').map((para, i) => {
                    if (!para.trim()) return null;
                    if (para.startsWith('###')) return <h3 key={i} className="text-2xl font-bold mt-12 mb-6 text-white break-words">{para.replace('###', '')}</h3>;
                    if (para.startsWith('##')) return <h2 key={i} className="text-3xl md:text-4xl font-serif mt-16 mb-8 text-white leading-tight break-words">{para.replace('##', '')}</h2>;
                    return <p key={i} className="text-neutral-400 leading-relaxed mb-6 font-light text-base md:text-lg break-words hyphens-auto">{para}</p>;
                  })}
                </div>
              </section>

              {/* Cinematic Spotlight Section - NEW */}
              <section className="space-y-10">
                <div className="px-4">
                  <h4 className="text-3xl md:text-5xl font-serif italic mb-4">As Seen on Screen</h4>
                  <p className="text-neutral-500 text-sm md:text-base max-w-xl leading-relaxed">
                    Explore {destination.name} through the lens of legendary filmmakers. 
                    These Bollywood and Hollywood productions were captured right here.
                  </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {mediaSpotlight.map((media, i) => (
                    <div key={i} className="bg-neutral-900 border border-white/10 rounded-3xl p-8 flex flex-col justify-between group hover:border-blue-500/50 transition-all">
                      <div>
                        <div className="flex items-center gap-3 mb-4">
                          <span className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-[9px] font-black uppercase text-neutral-400">
                            {media.type}
                          </span>
                          <span className="px-3 py-1 bg-blue-500/10 text-blue-400 rounded-full text-[9px] font-black uppercase">
                            {media.language}
                          </span>
                        </div>
                        <h5 className="text-xl font-bold mb-3 group-hover:text-blue-400 transition-colors">{media.title}</h5>
                        <p className="text-sm text-neutral-400 leading-relaxed italic">"{media.context}"</p>
                      </div>
                      <div className="mt-6 flex items-center gap-2 text-[10px] font-bold uppercase text-neutral-600">
                        <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24"><path d="M21 3H3c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h18c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-9 9l-3 3-3-3h6zm0-1l3-3 3 3h-6z"/></svg>
                        Cinematic Reference
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Enhanced Visual Gallery */}
              <section className="space-y-10">
                <div className="px-4">
                  <h4 className="text-3xl md:text-5xl font-serif italic mb-4">Captured in Time</h4>
                  <p className="text-neutral-500 text-sm md:text-base max-w-xl leading-relaxed">
                    Visual journeys through the exact landscapes of {destination.name}.
                  </p>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6 auto-rows-[200px]">
                  {imageKeywords.map((kw, i) => (
                    <div key={i} className={`rounded-[2.5rem] overflow-hidden group shadow-2xl relative ${
                      i % 5 === 0 ? 'col-span-2 row-span-2' : 
                      i % 7 === 0 ? 'col-span-2' : ''
                    }`}>
                      <img 
                        src={getImageUrl(kw)} 
                        alt={kw}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-[2s]"
                        loading="lazy"
                        onError={(e) => (e.target as HTMLImageElement).src = `https://picsum.photos/seed/${i}${destination.id}/800/800`}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-6 pointer-events-none">
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/90 translate-y-4 group-hover:translate-y-0 transition-transform duration-500 truncate w-full">
                          {kw}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            {/* Sidebar Column */}
            <aside className="lg:col-span-4 space-y-8 pb-40">
              
              {/* Financial Outlook */}
              <div className="bg-gradient-to-br from-blue-700 to-indigo-900 rounded-[3rem] p-10 shadow-3xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rotate-45 -mr-20 -mt-20 group-hover:scale-125 transition-transform duration-1000" />
                
                <p className="text-[10px] font-black uppercase tracking-widest text-white/60 mb-3">Trip Budget Context</p>
                <div className="flex flex-col gap-1 mb-10">
                  <h4 className="text-4xl md:text-5xl font-serif break-words leading-none">{detail.overallBudget}</h4>
                  <span className="text-[10px] opacity-60 font-black uppercase tracking-tighter">{detail.currency} Total Projection</span>
                </div>
                
                <div className="space-y-6 pt-10 border-t border-white/10">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium opacity-80 italic">Lodging</span>
                    <span className="text-sm font-black tabular-nums">{budgetBreakdown.stay}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium opacity-80 italic">Food & Spirits</span>
                    <span className="text-sm font-black tabular-nums">{budgetBreakdown.food}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium opacity-80 italic">Excursions</span>
                    <span className="text-sm font-black tabular-nums">{budgetBreakdown.activities}</span>
                  </div>
                </div>

                <div className="mt-14 p-6 bg-black/30 rounded-3xl border border-white/5 backdrop-blur-md">
                  <h6 className="text-[10px] font-black uppercase text-blue-400 mb-3">Expert Advice</h6>
                  <p className="text-xs text-white/90 leading-relaxed italic break-words line-clamp-4">"{firstTravelTip}"</p>
                </div>
              </div>

              {/* Logistics */}
              <div className="bg-neutral-900 border border-white/10 rounded-[3rem] p-10 space-y-10">
                <h5 className="text-xl font-serif italic flex items-center gap-3">
                  <div className="w-2 h-2 bg-blue-500 rounded-full shadow-[0_0_10px_rgba(59,130,246,0.8)]" />
                  Grounded Logistics
                </h5>
                <div className="space-y-6">
                  {travelOptions.map((opt, i) => (
                    <div key={i} className="group p-6 bg-white/5 rounded-[2.5rem] border border-white/5 hover:border-blue-500/40 transition-all shadow-lg">
                      <div className="flex justify-between items-center mb-5">
                        <span className="px-4 py-1.5 bg-blue-600 text-white text-[9px] font-black uppercase tracking-widest rounded-full">
                          {opt.method}
                        </span>
                        <span className="text-[9px] font-black text-neutral-500 uppercase">{opt.duration}</span>
                      </div>
                      <p className="text-xl font-serif mb-3 text-white group-hover:text-blue-400 transition-colors break-words leading-tight">{opt.estimatedCost}</p>
                      <p className="text-xs text-neutral-400 leading-relaxed break-words">{opt.details}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Verified Locations */}
              {detail.mapsLinks && detail.mapsLinks.length > 0 && (
                <div className="bg-neutral-900 border border-white/10 rounded-[3rem] p-8 space-y-6">
                  <p className="text-[9px] font-black uppercase tracking-widest text-neutral-500">Maps Grounding</p>
                  <div className="flex flex-col gap-3">
                    {detail.mapsLinks.map((link, i) => (
                      <a 
                        key={i} 
                        href={link.uri} 
                        target="_blank" 
                        rel="noreferrer" 
                        className="text-xs text-neutral-300 hover:text-blue-400 transition-colors flex items-center gap-2 group"
                      >
                        <span className="w-1 h-1 bg-neutral-700 rounded-full group-hover:bg-blue-500 transition-colors" />
                        {link.title}
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </aside>
          </div>
        </div>

        {/* Action Button */}
        <div className="fixed bottom-10 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-4rem)] max-w-xs md:max-w-sm">
           <button 
             onClick={onClose}
             className="w-full px-10 py-6 bg-white text-black font-black rounded-full shadow-[0_30px_70px_-15px_rgba(255,255,255,0.5)] hover:scale-[1.05] active:scale-95 transition-all flex items-center justify-center gap-4 ring-8 ring-black/40 backdrop-blur-xl"
           >
             <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
             Explore Other Fates
           </button>
        </div>
      </div>
    </div>
  );
};

export default BlogView;
