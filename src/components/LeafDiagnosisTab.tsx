import React, { useState } from 'react';
import { DiagnosisResult } from '../types';
import { 
  Upload, 
  Camera, 
  Sparkles, 
  CheckCircle2, 
  AlertTriangle, 
  ShieldAlert, 
  Bookmark, 
  RefreshCw, 
  Info, 
  Sprout, 
  Bug, 
  Droplets,
  Layers
} from 'lucide-react';

interface LeafDiagnosisTabProps {
  onSaveDiagnosis: (diagnosis: DiagnosisResult) => Promise<void>;
  isSaving: boolean;
}

// Built-in sample leaf images for instant testing
const SAMPLE_LEAVES = [
  {
    name: 'Tomato Leaf Blight',
    crop: 'Tomato',
    // SVG synthetic placeholder leaf with leaf spot pattern
    url: 'https://images.unsplash.com/photo-1592417817098-8f3d6eb23659?auto=format&fit=crop&w=600&q=80',
    description: 'Browning spot lesions with yellow concentric halos'
  },
  {
    name: 'Corn Rust Lesions',
    crop: 'Maize / Corn',
    url: 'https://images.unsplash.com/photo-1591857177580-dc82b9ac4e1e?auto=format&fit=crop&w=600&q=80',
    description: 'Elongated pustules along leaf veins'
  },
  {
    name: 'Grape Powdery Mildew',
    crop: 'Grapevine',
    url: 'https://images.unsplash.com/photo-1533038590840-1cde6e668a91?auto=format&fit=crop&w=600&q=80',
    description: 'White chalky flour-like coating on upper leaf'
  },
  {
    name: 'Healthy Citrus Leaf',
    crop: 'Citrus / Orange',
    url: 'https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&w=600&q=80',
    description: 'Vibrant glossy deep-green healthy foliage'
  }
];

export const LeafDiagnosisTab: React.FC<LeafDiagnosisTabProps> = ({ onSaveDiagnosis, isSaving }) => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [cropContext, setCropContext] = useState<string>('Tomato');
  const [loading, setLoading] = useState<boolean>(false);
  const [result, setResult] = useState<DiagnosisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [savedSuccess, setSavedSuccess] = useState<boolean>(false);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setSelectedImage(reader.result as string);
        setResult(null);
        setError(null);
        setSavedSuccess(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSelectSample = (sampleUrl: string, sampleCrop: string) => {
    setSelectedImage(sampleUrl);
    setCropContext(sampleCrop);
    setResult(null);
    setError(null);
    setSavedSuccess(false);
  };

  const runDiagnosis = async () => {
    if (!selectedImage) return;

    setLoading(true);
    setError(null);
    setSavedSuccess(false);

    try {
      // Convert image URL to Base64 if needed
      let base64Data = selectedImage;
      if (selectedImage.startsWith('http')) {
        // Fetch sample image and convert to base64
        const resp = await fetch(selectedImage);
        const blob = await resp.blob();
        base64Data = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result as string);
          reader.readAsDataURL(blob);
        });
      }

      const response = await fetch('/api/gemini/diagnose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: base64Data,
          mimeType: 'image/jpeg',
          cropContext: cropContext,
        }),
      });

      const data = await response.json();

      if (data.success && data.result) {
        setResult({
          ...data.result,
          imagePreview: selectedImage,
        });
      } else {
        throw new Error(data.error || 'Failed to analyze crop leaf.');
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'An unexpected error occurred during crop diagnosis.');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!result) return;
    try {
      await onSaveDiagnosis(result);
      setSavedSuccess(true);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-8">
      
      {/* Tab Header Banner */}
      <div className="bg-gradient-to-r from-emerald-900 via-emerald-800 to-teal-900 text-white rounded-2xl p-6 shadow-md border border-emerald-700/60">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center space-x-2 bg-emerald-500/20 text-emerald-300 text-xs font-semibold px-3 py-1 rounded-full border border-emerald-500/40 mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Gemini 3.1 Pro Vision Engine</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white">Crop Leaf Disease AI Diagnosis</h1>
            <p className="text-sm text-emerald-200 mt-1 max-w-2xl">
              Upload or snap a photo of any leaf to identify pathogens, rusts, blights, pests, and nutrient deficiencies with agronomic pathology reports.
            </p>
          </div>
          <div className="flex items-center space-x-2 bg-emerald-950/60 px-4 py-2 rounded-xl border border-emerald-800 text-xs text-emerald-300">
            <Sprout className="w-5 h-5 text-emerald-400" />
            <span>Works on Tomatoes, Corn, Wheat, Grapes, Citrus & 100+ Crops</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Image Selection & Upload Controls */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-5">
            <h2 className="text-base font-bold text-slate-800 flex items-center space-x-2">
              <Camera className="w-5 h-5 text-emerald-600" />
              <span>1. Select or Upload Leaf Photo</span>
            </h2>

            {/* Crop Type Selector */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Crop Name / Category</label>
              <select
                value={cropContext}
                onChange={(e) => setCropContext(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="Tomato">Tomato (Solanum lycopersicum)</option>
                <option value="Maize / Corn">Corn / Maize (Zea mays)</option>
                <option value="Wheat">Wheat (Triticum aestivum)</option>
                <option value="Potato">Potato (Solanum tuberosum)</option>
                <option value="Grapevine">Grapevine (Vitis vinifera)</option>
                <option value="Citrus">Citrus (Orange, Lemon, Lime)</option>
                <option value="Rice">Rice (Oryza sativa)</option>
                <option value="Soybean">Soybean (Glycine max)</option>
                <option value="Cotton">Cotton (Gossypium)</option>
                <option value="Apple">Apple (Malus domestica)</option>
                <option value="Coffee">Coffee (Coffea arabica)</option>
                <option value="Other Crop">Other Commercial Crop</option>
              </select>
            </div>

            {/* Dropzone Upload */}
            <div className="relative border-2 border-dashed border-emerald-200 hover:border-emerald-500 bg-emerald-50/40 hover:bg-emerald-50 transition-all rounded-2xl p-6 text-center cursor-pointer group">
              <input
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              {selectedImage ? (
                <div className="relative group">
                  <img
                    src={selectedImage}
                    alt="Selected Leaf"
                    className="max-h-56 mx-auto rounded-xl shadow-md object-cover border border-emerald-200"
                  />
                  <div className="mt-3 text-xs text-emerald-700 font-medium">Click or drop to replace photo</div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto group-hover:scale-110 transition-transform">
                    <Upload className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-800">Click to upload leaf image</p>
                    <p className="text-xs text-slate-500 mt-1">Supports PNG, JPG, WEBP or phone camera capture</p>
                  </div>
                </div>
              )}
            </div>

            {/* Sample Image Presets */}
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Or Choose Sample Leaf Photo:</p>
              <div className="grid grid-cols-2 gap-2">
                {SAMPLE_LEAVES.map((sample, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSelectSample(sample.url, sample.crop)}
                    className="flex items-center space-x-2 p-2 rounded-xl border border-slate-200 hover:border-emerald-500 hover:bg-emerald-50/60 transition-all text-left group"
                  >
                    <img src={sample.url} alt={sample.name} className="w-10 h-10 rounded-lg object-cover" />
                    <div className="overflow-hidden">
                      <p className="text-xs font-semibold text-slate-800 group-hover:text-emerald-700 truncate">{sample.name}</p>
                      <p className="text-[10px] text-slate-500 truncate">{sample.crop}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Action Run Button */}
            <button
              onClick={runDiagnosis}
              disabled={!selectedImage || loading}
              className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-3 px-4 rounded-xl shadow-md disabled:opacity-50 transition-all flex items-center justify-center space-x-2"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin" />
                  <span>Analyzing with Gemini 3.1 Pro...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  <span>Run Vision AI Diagnosis</span>
                </>
              )}
            </button>

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs flex items-center space-x-2">
                <AlertTriangle className="w-4 h-4 shrink-0 text-red-500" />
                <span>{error}</span>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Diagnosis Report Results */}
        <div className="lg:col-span-7">
          {result ? (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-md p-6 space-y-6">
              
              {/* Header Status Bar */}
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                  <div className="flex items-center space-x-2">
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${
                      result.severity === 'High' ? 'bg-red-100 text-red-800 border border-red-300' :
                      result.severity === 'Moderate' ? 'bg-amber-100 text-amber-800 border border-amber-300' :
                      result.severity === 'Low' ? 'bg-yellow-100 text-yellow-800 border border-yellow-300' :
                      'bg-green-100 text-green-800 border border-green-300'
                    }`}>
                      {result.severity} Risk
                    </span>
                    <span className="text-xs text-slate-500 font-medium">
                      Confidence: <strong className="text-slate-800">{result.confidence}%</strong>
                    </span>
                  </div>
                  <h2 className="text-xl font-bold text-slate-900 mt-1">{result.disease}</h2>
                  <p className="text-xs text-slate-500 italic font-mono">{result.scientificName} • {result.crop}</p>
                </div>

                <button
                  onClick={handleSave}
                  disabled={isSaving || savedSuccess}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center space-x-1.5 transition-all ${
                    savedSuccess
                      ? 'bg-green-100 text-green-800 border border-green-300'
                      : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-300'
                  }`}
                >
                  {savedSuccess ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-green-600" />
                      <span>Saved to Cloud</span>
                    </>
                  ) : (
                    <>
                      <Bookmark className="w-4 h-4" />
                      <span>{isSaving ? 'Saving...' : 'Save Diagnosis Log'}</span>
                    </>
                  )}
                </button>
              </div>

              {/* Confidence Bar */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs text-slate-600 font-medium">
                  <span>Diagnostic Confidence Match</span>
                  <span>{result.confidence}%</span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-emerald-500 rounded-full transition-all duration-700" 
                    style={{ width: `${result.confidence}%` }}
                  />
                </div>
              </div>

              {/* Visual Symptoms Identified */}
              {result.symptoms && result.symptoms.length > 0 && (
                <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                  <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center space-x-1.5 mb-2">
                    <Bug className="w-4 h-4 text-emerald-600" />
                    <span>Identified Visual Symptoms</span>
                  </h3>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700">
                    {result.symptoms.map((symptom, idx) => (
                      <li key={idx} className="flex items-start space-x-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                        <span>{symptom}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Treatment Protocols */}
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-2 border-b border-slate-100 pb-2">
                  <ShieldAlert className="w-4 h-4 text-emerald-600" />
                  <span>Agronomic Action Plan & Treatment Protocol</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200/80">
                    <p className="text-xs font-bold text-amber-900 uppercase tracking-wider mb-1">Immediate Cultural Steps</p>
                    <p className="text-xs text-amber-800 leading-relaxed">{result.recommendation.immediate}</p>
                  </div>

                  <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200/80">
                    <p className="text-xs font-bold text-emerald-900 uppercase tracking-wider mb-1">Organic & Biological Control</p>
                    <p className="text-xs text-emerald-800 leading-relaxed">{result.recommendation.organic}</p>
                  </div>

                  <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200/80">
                    <p className="text-xs font-bold text-blue-900 uppercase tracking-wider mb-1">Chemical Fungicide / Treatment</p>
                    <p className="text-xs text-blue-800 leading-relaxed">{result.recommendation.chemical}</p>
                  </div>

                  <div className="p-4 rounded-xl bg-purple-50/70 border border-purple-200/80">
                    <p className="text-xs font-bold text-purple-900 uppercase tracking-wider mb-1">Long-term Prevention & Rotation</p>
                    <p className="text-xs text-purple-800 leading-relaxed">{result.recommendation.prevention}</p>
                  </div>
                </div>
              </div>

              {/* Environmental Risk Factors */}
              {result.environmentalRiskFactors && result.environmentalRiskFactors.length > 0 && (
                <div className="p-3 bg-slate-100 rounded-xl text-xs text-slate-600 flex items-center space-x-2">
                  <Droplets className="w-4 h-4 text-blue-500 shrink-0" />
                  <span><strong>Microclimate Risk Factors:</strong> {result.environmentalRiskFactors.join(', ')}</span>
                </div>
              )}

            </div>
          ) : (
            <div className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-2xl p-12 text-center h-full flex flex-col items-center justify-center space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <Layers className="w-8 h-8" />
              </div>
              <div className="max-w-sm">
                <h3 className="text-base font-bold text-slate-800">Ready for Crop Diagnosis</h3>
                <p className="text-xs text-slate-500 mt-1">
                  Upload a photo or choose a sample leaf on the left. Gemini 3.1 Pro will inspect pathogen structures and return an instant pathology report.
                </p>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
