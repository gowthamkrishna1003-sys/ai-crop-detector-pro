import React, { useState } from 'react';
import { BrainCircuit, Sparkles, RefreshCw, ChevronRight, FileText, CheckCircle2, ShieldCheck } from 'lucide-react';

export const DeepConsultTab: React.FC = () => {
  const [query, setQuery] = useState('');
  const [crop, setCrop] = useState('Corn / Maize');
  const [soilType, setSoilType] = useState('Silty Clay Loam, pH 6.5');
  const [irrigation, setIrrigation] = useState('Center Pivot / Overhead Sprinkler');
  const [weatherContext, setWeatherContext] = useState('High summer humidity with sudden heavy rainfall');
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<string | null>(null);
  const [modelUsed, setModelUsed] = useState<string | null>(null);

  const sampleQueries = [
    "Severe leaf chlorosis between veins with reduced kernel fill during dough stage",
    "Fungal leaf rust outbreak resistant to azoxystrobin fungicide spray",
    "Soil salinity accumulation causing edge necrosis in drip-irrigated almond orchard",
    "Bacterial wilt symptoms following root-knot nematode infestation"
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setReport(null);

    try {
      const response = await fetch('/api/gemini/deep-consult', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query,
          crop,
          soilType,
          irrigation,
          weatherContext,
        }),
      });

      const data = await response.json();
      if (data.success) {
        setReport(data.report);
        setModelUsed(data.modelUsed);
      } else {
        throw new Error(data.error || 'Consultation failed');
      }
    } catch (err: any) {
      console.error(err);
      setReport(`Error: ${err.message || 'Failed to generate deep agronomist report.'}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-2xl p-6 shadow-md border border-indigo-900/60">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center space-x-2 bg-indigo-500/20 text-indigo-300 text-xs font-semibold px-3 py-1 rounded-full border border-indigo-500/40 mb-2">
              <BrainCircuit className="w-3.5 h-3.5" />
              <span>Thinking Mode • ThinkingLevel.HIGH</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white">Deep Thinking Agronomist Consult</h1>
            <p className="text-sm text-indigo-200 mt-1 max-w-2xl">
              Leverage Gemini 3.1 Pro's deep reasoning model to evaluate multi-variate agricultural crises, soil biochemistry, differential pathogen diagnoses, and yield risk matrices.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Form Column */}
        <div className="lg:col-span-5 space-y-6">
          <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
            <h2 className="text-base font-bold text-slate-800 flex items-center space-x-2">
              <FileText className="w-5 h-5 text-indigo-600" />
              <span>Field Diagnostics Input</span>
            </h2>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Farming Problem / Clinical Query *
              </label>
              <textarea
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                rows={3}
                placeholder="Describe leaf symptoms, yield drop, soil conditions, or crop anomalies..."
                className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                required
              />
            </div>

            {/* Quick Sample Queries */}
            <div>
              <p className="text-[11px] font-semibold text-slate-500 uppercase mb-2">Sample Agronomic Queries:</p>
              <div className="space-y-1.5">
                {sampleQueries.map((q, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setQuery(q)}
                    className="w-full text-left text-xs bg-slate-50 hover:bg-indigo-50 text-slate-700 hover:text-indigo-800 p-2 rounded-lg border border-slate-200 transition-colors line-clamp-1 flex items-center justify-between"
                  >
                    <span>{q}</span>
                    <ChevronRight className="w-3.5 h-3.5 shrink-0 opacity-60" />
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Crop Type</label>
                <input
                  type="text"
                  value={crop}
                  onChange={(e) => setCrop(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Soil Profile / pH</label>
                <input
                  type="text"
                  value={soilType}
                  onChange={(e) => setSoilType(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Irrigation System</label>
                <input
                  type="text"
                  value={irrigation}
                  onChange={(e) => setIrrigation(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Weather Context</label>
                <input
                  type="text"
                  value={weatherContext}
                  onChange={(e) => setWeatherContext(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-xs"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || !query.trim()}
              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-3 px-4 rounded-xl shadow-md disabled:opacity-50 transition-all flex items-center justify-center space-x-2"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin" />
                  <span>Reasoning in Thinking Mode...</span>
                </>
              ) : (
                <>
                  <BrainCircuit className="w-5 h-5" />
                  <span>Generate Deep Agronomist Report</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Report Output Column */}
        <div className="lg:col-span-7">
          {report ? (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-md p-6 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center space-x-2">
                  <ShieldCheck className="w-5 h-5 text-indigo-600" />
                  <h3 className="text-base font-bold text-slate-900">Chief Agronomist Consultation Report</h3>
                </div>
                {modelUsed && (
                  <span className="text-[10px] font-mono bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-md border border-indigo-200">
                    {modelUsed}
                  </span>
                )}
              </div>

              <div className="prose prose-slate max-w-none text-xs leading-relaxed text-slate-800 whitespace-pre-wrap font-sans bg-slate-50 p-5 rounded-xl border border-slate-200 max-h-[600px] overflow-y-auto">
                {report}
              </div>
            </div>
          ) : (
            <div className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl p-12 text-center h-full flex flex-col items-center justify-center space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-indigo-100 text-indigo-700 flex items-center justify-center">
                <BrainCircuit className="w-8 h-8" />
              </div>
              <div className="max-w-sm">
                <h3 className="text-base font-bold text-slate-800">Deep Reasoning Engine Ready</h3>
                <p className="text-xs text-slate-500 mt-1">
                  Enter your complex crop diagnostic parameters on the left to initiate multi-phase reasoning in Thinking Mode.
                </p>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
