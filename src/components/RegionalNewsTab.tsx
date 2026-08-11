import React, { useState, useEffect } from 'react';
import { RegionalAdvisoryResult } from '../types';
import { Newspaper, Search, ExternalLink, MapPin, RefreshCw, AlertCircle, Radio } from 'lucide-react';

export const RegionalNewsTab: React.FC = () => {
  const [location, setLocation] = useState('Fresno, California');
  const [crop, setCrop] = useState('Almonds & Wine Grapes');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<RegionalAdvisoryResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const presetLocations = [
    { name: 'Fresno, California', crop: 'Almonds, Grapes & Tomatoes' },
    { name: 'Des Moines, Iowa', crop: 'Corn & Soybeans' },
    { name: 'Yakima Valley, Washington', crop: 'Apples, Hops & Cherries' },
    { name: 'Salinas Valley, California', crop: 'Lettuce & Strawberries' },
    { name: 'Lubbock, Texas', crop: 'Cotton & Sorghum' },
  ];

  const fetchNews = async (loc: string, crp: string) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/gemini/regional-advisory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ location: loc, crop: crp }),
      });

      const resData = await response.json();
      if (resData.success) {
        setData({
          summary: resData.summary,
          sources: resData.sources,
          location: resData.location,
        });
      } else {
        throw new Error(resData.error || 'Failed to fetch regional advisories');
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to connect to Google Search grounding API.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNews(location, crop);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchNews(location, crop);
  };

  return (
    <div className="space-y-8">
      {/* Banner */}
      <div className="bg-gradient-to-r from-teal-900 via-emerald-900 to-cyan-950 text-white rounded-2xl p-6 shadow-md border border-teal-800/60">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center space-x-2 bg-teal-500/20 text-teal-300 text-xs font-semibold px-3 py-1 rounded-full border border-teal-500/40 mb-2">
              <Radio className="w-3.5 h-3.5 animate-pulse text-teal-400" />
              <span>Google Search Grounding Engine</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white">Regional Pest Alerts & Agricultural News</h1>
            <p className="text-sm text-teal-200 mt-1 max-w-2xl">
              Live web-grounded crop intelligence synthesizing real-time weather risks, active pest outbreak notices, extension bulletins, and market updates for your region.
            </p>
          </div>
        </div>
      </div>

      {/* Location Search Form */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
        <form onSubmit={handleSearch} className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
          <div className="sm:col-span-5">
            <label className="block text-xs font-semibold text-slate-700 mb-1">Farming Region / City / County</label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Fresno CA, Yakima WA, Imperial County"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-9 pr-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
          </div>

          <div className="sm:col-span-4">
            <label className="block text-xs font-semibold text-slate-700 mb-1">Target Crop / Commodity</label>
            <input
              type="text"
              value={crop}
              onChange={(e) => setCrop(e.target.value)}
              placeholder="e.g. Corn, Almonds, Wine Grapes"
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div className="sm:col-span-3">
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-teal-700 hover:bg-teal-600 text-white font-semibold py-2.5 px-4 rounded-xl shadow-md disabled:opacity-50 transition-all flex items-center justify-center space-x-2"
            >
              {loading ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <Search className="w-4 h-4" />
                  <span>Fetch Live Alerts</span>
                </>
              )}
            </button>
          </div>
        </form>

        {/* Presets */}
        <div className="flex items-center space-x-2 overflow-x-auto pt-2 scrollbar-none">
          <span className="text-[11px] font-semibold text-slate-400 uppercase shrink-0">Popular Ag Hubs:</span>
          {presetLocations.map((preset, idx) => (
            <button
              key={idx}
              onClick={() => {
                setLocation(preset.name);
                setCrop(preset.crop);
                fetchNews(preset.name, preset.crop);
              }}
              className="text-xs bg-slate-100 hover:bg-teal-50 text-slate-700 hover:text-teal-800 px-2.5 py-1 rounded-lg border border-slate-200 transition-colors shrink-0"
            >
              {preset.name}
            </button>
          ))}
        </div>
      </div>

      {/* Advisory Content & Grounding Citations */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-sm space-y-3">
          <RefreshCw className="w-8 h-8 text-teal-600 animate-spin mx-auto" />
          <p className="text-sm font-semibold text-slate-800">Searching live regional ag databases & news feeds...</p>
          <p className="text-xs text-slate-500">Querying Google Search grounding for active pest advisories in {location}</p>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-red-800 text-xs flex items-center space-x-3">
          <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />
          <span>{error}</span>
        </div>
      ) : data ? (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center space-x-2">
              <Newspaper className="w-5 h-5 text-teal-700" />
              <h2 className="text-lg font-bold text-slate-900">Regional Intelligence Report: {data.location}</h2>
            </div>
            <span className="text-xs bg-teal-100 text-teal-800 font-semibold px-2.5 py-1 rounded-full">Live Search Grounded</span>
          </div>

          <div className="prose prose-slate max-w-none text-xs leading-relaxed text-slate-800 whitespace-pre-wrap font-sans bg-teal-50/40 p-5 rounded-xl border border-teal-100">
            {data.summary}
          </div>

          {/* Sources Grounding Chunks */}
          {data.sources && data.sources.length > 0 && (
            <div className="space-y-3 pt-2">
              <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Grounding Web Citations & Extension Bulletins:</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {data.sources.map((src, i) => (
                  <a
                    key={i}
                    href={src.uri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-teal-50 hover:border-teal-300 transition-all text-xs font-medium text-slate-800 group"
                  >
                    <span className="truncate pr-2">{src.title}</span>
                    <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-teal-600 shrink-0" />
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
