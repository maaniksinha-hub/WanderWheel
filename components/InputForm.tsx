
import React, { useState } from 'react';
import { UserPreferences } from '../types';

interface InputFormProps {
  onSubmit: (prefs: UserPreferences) => void;
  initialPrefs?: UserPreferences;
}

const InputForm: React.FC<InputFormProps> = ({ onSubmit, initialPrefs }) => {
  const [prefs, setPrefs] = useState<UserPreferences>(initialPrefs || {
    originPlace: 'Mumbai',
    originCountry: 'India',
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    intention: '',
    budget: '$2,000',
    isInternational: true
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prefs.intention || !prefs.budget) return;
    if (prefs.endDate < prefs.startDate) {
      alert('Your return date must be on or after your departure date.');
      return;
    }
    onSubmit(prefs);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 max-w-2xl mx-auto p-8 bg-neutral-900/50 backdrop-blur-xl rounded-3xl border border-white/10 shadow-2xl">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="text-xs font-bold uppercase tracking-wider text-neutral-400">Where are you starting from?</label>
          <input 
            type="text" 
            value={prefs.originPlace}
            onChange={e => setPrefs({...prefs, originPlace: e.target.value})}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
            placeholder="City"
            required
          />
        </div>
        <div className="space-y-2">
          <label className="text-xs font-bold uppercase tracking-wider text-neutral-400">Country</label>
          <input 
            type="text" 
            value={prefs.originCountry}
            onChange={e => setPrefs({...prefs, originCountry: e.target.value})}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
            placeholder="Country"
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="text-xs font-bold uppercase tracking-wider text-neutral-400">Departure</label>
          <input 
            type="date" 
            value={prefs.startDate}
            onChange={e => setPrefs({...prefs, startDate: e.target.value})}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all color-scheme-dark"
            required
          />
        </div>
        <div className="space-y-2">
          <label className="text-xs font-bold uppercase tracking-wider text-neutral-400">Return</label>
          <input 
            type="date" 
            value={prefs.endDate}
            onChange={e => setPrefs({...prefs, endDate: e.target.value})}
            min={prefs.startDate}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all color-scheme-dark"
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2 col-span-1">
          <label className="text-xs font-bold uppercase tracking-wider text-neutral-400">What's your budget?</label>
          <input 
            type="text" 
            value={prefs.budget}
            onChange={e => setPrefs({...prefs, budget: e.target.value})}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
            placeholder="e.g. $2,000 or 'Affordable'"
            required
          />
        </div>
        <div className="space-y-2 col-span-1">
          <label className="text-xs font-bold uppercase tracking-wider text-neutral-400">Scope</label>
          <div className="flex items-center gap-2 h-[50px] bg-white/5 rounded-xl border border-white/10 p-1">
            <button
              type="button"
              onClick={() => setPrefs({...prefs, isInternational: false})}
              className={`flex-1 h-full rounded-lg text-xs font-bold transition-all ${!prefs.isInternational ? 'bg-white text-black' : 'text-neutral-500 hover:text-white'}`}
            >
              Local
            </button>
            <button
              type="button"
              onClick={() => setPrefs({...prefs, isInternational: true})}
              className={`flex-1 h-full rounded-lg text-xs font-bold transition-all ${prefs.isInternational ? 'bg-white text-black' : 'text-neutral-500 hover:text-white'}`}
            >
              International
            </button>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-xs font-bold uppercase tracking-wider text-neutral-400">What's the vibe of this trip?</label>
        <textarea 
          value={prefs.intention}
          onChange={e => setPrefs({...prefs, intention: e.target.value})}
          className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-4 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all min-h-[100px]"
          placeholder="e.g., 'Peaceful mountain retreat to write' or 'Adventurous surfing and nightlife'"
          required
        />
      </div>

      <button 
        type="submit"
        className="w-full py-5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold rounded-2xl shadow-[0_10px_40px_-10px_rgba(37,99,235,0.5)] transition-all active:scale-[0.98]"
      >
        {initialPrefs ? 'Save & Re-discover' : 'Curate My Destinations'}
      </button>
    </form>
  );
};

export default InputForm;
