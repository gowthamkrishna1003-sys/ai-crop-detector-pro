import React, { useState, useEffect } from 'react';
import { MapsResult } from '../types';
import { MapPin, Search, ExternalLink, RefreshCw, Navigation, Building2, Store, TestTube, Tractor } from 'lucide-react';

export const AgMapsTab: React.FC = () => {
  const [location, setLocation] = useState('Fresno, CA');
  const [queryType, setQueryType] = useState('fertilizer and seed suppliers');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<MapsResult | null>(null);

  const categories = [
    { label: 'Fertilizer & Seed Dealers', value: 'fertilizer and seed suppliers', icon: Store },
    { label: 'Soil & Leaf Testing Labs', value: 'agricultural soil testing laboratory', icon: TestTube },
    { label: 'Ag Extension Offices', value: 'university agricultural extension office', icon: Building2 },
    { label: 'Farm Equipment & Repair', value: 'tractor and farm machinery dealers', icon: Tractor },
  ];

  const searchMaps = async (loc: string, qType: string) => {
    setLoading(true);
    try {
      const response = await fetch('/api/gemini/maps-search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ location: loc, queryType: qType }),
      });

      const resData = await response.json();
      if (resData.success) {
        setData({
          summary: resData.summary,
          places: resData.places,
          location: resData.location,
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    searchMaps(location, queryType);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    searchMaps(location, queryType);
  };

  return (
    <div className="space-y-8">
      {/* Banner */}
      <div className="bg-gradient-to-r from-emerald-950 via-green-900 to-teal-950 text-white rounded-2xl p-6 shadow-md border border-emerald-800/60">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center space-x-2 bg-emerald-500/20 text-emerald-300 text-xs font-semibold px-3 py-1 rounded-full border border-emerald-500/40 mb-2">
              <MapPin className="w-3.5 h-3.5 text-emerald-400" />
              <span>Google Maps Grounding Engine</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white">Local Agricultural Service & Extension Finder</h1>
            <p className="text-sm text-emerald-200 mt-1 max-w-2xl">
              Locate nearby seed suppliers, certified soil testing laboratories, equipment mechanics, and university agricultural extension advisors grounded in Google Maps data.
            </p>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
          <div className="sm:col-span-5">
            <label className="block text-xs font-semibold text-slate-700 mb-1">Location / Zip Code / County</label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Fresno CA, Lubbock TX, 93720"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-9 pr-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div className="sm:col-span-4">
            <label className="block text-xs font-semibold text-slate-700 mb-1">Service Category</label>
            <select
              value={queryType}
              onChange={(e) => setQueryType(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              {categories.map((cat, idx) => (
                <option key={idx} value={cat.value}>{cat.label}</option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-3">
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-2.5 px-4 rounded-xl shadow-md disabled:opacity-50 transition-all flex items-center justify-center space-x-2"
            >
              {loading ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <Navigation className="w-4 h-4" />
                  <span>Locate Services</span>
                </>
              )}
            </button>
          </div>
        </form>

        {/* Quick Category Chips */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
          {categories.map((cat, idx) => {
            const Icon = cat.icon;
            const isSelected = queryType === cat.value;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setQueryType(cat.value);
                  searchMaps(location, cat.value);
                }}
                className={`flex items-center space-x-2 p-2.5 rounded-xl text-xs font-medium border transition-all ${
                  isSelected
                    ? 'bg-emerald-100 text-emerald-900 border-emerald-400 font-bold shadow-sm'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-emerald-50'
                }`}
              >
                <Icon className={`w-4 h-4 ${isSelected ? 'text-emerald-700' : 'text-slate-400'}`} />
                <span className="truncate">{cat.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-sm space-y-3">
          <RefreshCw className="w-8 h-8 text-emerald-600 animate-spin mx-auto" />
          <p className="text-sm font-semibold text-slate-800">Querying Google Maps Grounding Database...</p>
          <p className="text-xs text-slate-500">Finding verified agricultural services near {location}</p>
        </div>
      ) : data ? (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-lg font-bold text-slate-900 flex items-center space-x-2">
              <Building2 className="w-5 h-5 text-emerald-600" />
              <span>Map Grounding Results for {data.location}</span>
            </h2>
            <span className="text-xs bg-emerald-100 text-emerald-800 font-semibold px-2.5 py-1 rounded-full">Google Maps Grounded</span>
          </div>

          <div className="prose prose-slate max-w-none text-xs leading-relaxed text-slate-800 whitespace-pre-wrap font-sans bg-emerald-50/40 p-5 rounded-xl border border-emerald-100">
            {data.summary}
          </div>

          {/* Place Cards */}
          {data.places && data.places.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Located Field Offices & Stores:</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {data.places.map((place, i) => (
                  <a
                    key={i}
                    href={place.uri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-emerald-50 hover:border-emerald-300 transition-all flex items-start justify-between group"
                  >
                    <div>
                      <p className="text-xs font-bold text-slate-800 group-hover:text-emerald-800">{place.title}</p>
                      <p className="text-[10px] text-emerald-600 mt-1 font-medium flex items-center space-x-1">
                        <Navigation className="w-3 h-3" />
                        <span>View on Google Maps</span>
                      </p>
                    </div>
                    <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-600 shrink-0 mt-0.5" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
};
