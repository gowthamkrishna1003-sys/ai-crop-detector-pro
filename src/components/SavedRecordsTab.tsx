import React, { useState } from 'react';
import { User } from 'firebase/auth';
import { DiagnosisResult, FieldNote } from '../types';
import { 
  BookmarkCheck, 
  Trash2, 
  ExternalLink, 
  Calendar, 
  Leaf, 
  Plus, 
  MapPin, 
  UserCheck, 
  LogIn, 
  MessageSquare, 
  ShieldAlert,
  Sprout
} from 'lucide-react';
import { loginWithGoogle, loginAnonymously } from '../firebase';

interface SavedRecordsTabProps {
  user: User | null;
  savedDiagnoses: DiagnosisResult[];
  fieldNotes: FieldNote[];
  savedChats: any[];
  onDeleteDiagnosis: (id: string) => Promise<void>;
  onDeleteNote: (id: string) => Promise<void>;
  onAddFieldNote: (note: string, locationName: string) => Promise<void>;
}

export const SavedRecordsTab: React.FC<SavedRecordsTabProps> = ({
  user,
  savedDiagnoses,
  fieldNotes,
  savedChats,
  onDeleteDiagnosis,
  onDeleteNote,
  onAddFieldNote,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'diagnoses' | 'notes' | 'chats'>('diagnoses');
  const [newNote, setNewNote] = useState('');
  const [newLocation, setNewLocation] = useState('North Field Block A');
  const [addingNote, setAddingNote] = useState(false);

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote.trim()) return;

    setAddingNote(true);
    try {
      await onAddFieldNote(newNote, newLocation);
      setNewNote('');
    } catch (err) {
      console.error(err);
    } finally {
      setAddingNote(false);
    }
  };

  if (!user) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center max-w-xl mx-auto space-y-6 shadow-sm my-8">
        <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
          <UserCheck className="w-8 h-8" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-900">Sign In to View Saved Farm Records</h2>
          <p className="text-xs text-slate-500 mt-2 leading-relaxed">
            Connect your Google account or use Guest Access to sync diagnosis logs, treatment histories, and field notes securely in Cloud Firestore.
          </p>
        </div>

        <div className="flex items-center justify-center space-x-3 pt-2">
          <button
            onClick={() => loginAnonymously()}
            className="text-xs font-semibold px-4 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 transition-colors"
          >
            Guest Access
          </button>
          <button
            onClick={() => loginWithGoogle()}
            className="text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-2.5 rounded-xl flex items-center space-x-2 shadow transition-all"
          >
            <LogIn className="w-4 h-4" />
            <span>Sign In with Google</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      
      {/* Banner */}
      <div className="bg-gradient-to-r from-emerald-950 via-emerald-900 to-teal-950 text-white rounded-2xl p-6 shadow-md border border-emerald-800/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 bg-emerald-500/20 text-emerald-300 text-xs font-semibold px-3 py-1 rounded-full border border-emerald-500/40 mb-2">
            <BookmarkCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Firebase Firestore Cloud Database</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Saved Crop Records & Field Notes</h1>
          <p className="text-sm text-emerald-200 mt-1">
            Logged-in as: <strong className="text-white">{user.displayName || user.email || 'Guest Farmer'}</strong>
          </p>
        </div>

        {/* Subtab Toggle */}
        <div className="flex items-center space-x-1 bg-emerald-900/80 p-1 rounded-xl border border-emerald-800">
          <button
            onClick={() => setActiveSubTab('diagnoses')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeSubTab === 'diagnoses' ? 'bg-emerald-500 text-emerald-950 shadow' : 'text-emerald-200 hover:text-white'
            }`}
          >
            Diagnoses ({savedDiagnoses.length})
          </button>
          <button
            onClick={() => setActiveSubTab('notes')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeSubTab === 'notes' ? 'bg-emerald-500 text-emerald-950 shadow' : 'text-emerald-200 hover:text-white'
            }`}
          >
            Field Notes ({fieldNotes.length})
          </button>
          <button
            onClick={() => setActiveSubTab('chats')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeSubTab === 'chats' ? 'bg-emerald-500 text-emerald-950 shadow' : 'text-emerald-200 hover:text-white'
            }`}
          >
            Saved Chats ({savedChats.length})
          </button>
        </div>
      </div>

      {/* Subtab Content: Diagnoses */}
      {activeSubTab === 'diagnoses' && (
        <div className="space-y-4">
          {savedDiagnoses.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500 text-xs shadow-sm">
              No saved disease diagnosis logs found yet. Run a Leaf AI diagnosis and click "Save Diagnosis Log".
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {savedDiagnoses.map((diag) => (
                <div key={diag.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-3 relative group">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center space-x-3">
                      {diag.imagePreview ? (
                        <img src={diag.imagePreview} alt={diag.disease} className="w-12 h-12 rounded-xl object-cover border border-slate-200" />
                      ) : (
                        <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
                          <Leaf className="w-6 h-6" />
                        </div>
                      )}
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">{diag.disease}</h3>
                        <p className="text-[11px] text-slate-500 italic">{diag.scientificName} • {diag.crop}</p>
                      </div>
                    </div>

                    <button
                      onClick={() => diag.id && onDeleteDiagnosis(diag.id)}
                      className="text-slate-400 hover:text-red-500 p-1.5 rounded-lg hover:bg-red-50 transition-colors"
                      title="Delete record"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center space-x-2 text-xs">
                    <span className="px-2 py-0.5 rounded-full bg-slate-100 font-semibold text-slate-700">
                      Severity: {diag.severity}
                    </span>
                    <span className="text-slate-500">Confidence: {diag.confidence}%</span>
                  </div>

                  {diag.recommendation && (
                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs space-y-1">
                      <p className="text-[11px] font-bold text-slate-700">Immediate Action:</p>
                      <p className="text-slate-600 line-clamp-2">{diag.recommendation.immediate}</p>
                    </div>
                  )}

                  {diag.createdAt && (
                    <div className="text-[10px] text-slate-400 flex items-center space-x-1 pt-1">
                      <Calendar className="w-3 h-3" />
                      <span>Saved on {new Date(diag.createdAt).toLocaleDateString()}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Subtab Content: Field Notes */}
      {activeSubTab === 'notes' && (
        <div className="space-y-6">
          
          {/* Add Field Note Form */}
          <form onSubmit={handleAddNote} className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-3">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center space-x-1.5">
              <Plus className="w-4 h-4 text-emerald-600" />
              <span>Log New Farm Field Note</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <div className="sm:col-span-4">
                <input
                  type="text"
                  value={newLocation}
                  onChange={(e) => setNewLocation(e.target.value)}
                  placeholder="Field location (e.g. Pivot 2 North)"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs text-slate-800"
                  required
                />
              </div>

              <div className="sm:col-span-6">
                <input
                  type="text"
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  placeholder="Note (e.g. Applied copper fungicide, soil moisture at 45%)..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs text-slate-800"
                  required
                />
              </div>

              <div className="sm:col-span-2">
                <button
                  type="submit"
                  disabled={addingNote || !newNote.trim()}
                  className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-2.5 px-3 rounded-xl shadow disabled:opacity-50 text-xs transition-all"
                >
                  {addingNote ? 'Saving...' : 'Add Note'}
                </button>
              </div>
            </div>
          </form>

          {/* List Field Notes */}
          {fieldNotes.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500 text-xs shadow-sm">
              No field notes recorded yet. Add field logs above.
            </div>
          ) : (
            <div className="space-y-3">
              {fieldNotes.map((fn) => (
                <div key={fn.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                      <span className="text-xs font-bold text-slate-900">{fn.locationName}</span>
                      <span className="text-[10px] text-slate-400">
                        {new Date(fn.createdAt).toLocaleDateString()} {new Date(fn.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed pl-5">{fn.note}</p>
                  </div>

                  <button
                    onClick={() => fn.id && onDeleteNote(fn.id)}
                    className="text-slate-400 hover:text-red-500 p-1.5 rounded-lg hover:bg-red-50 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Subtab Content: Saved Chats */}
      {activeSubTab === 'chats' && (
        <div className="space-y-4">
          {savedChats.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500 text-xs shadow-sm">
              No saved chat sessions. Chat with Dr. Vance in the "Agronomist Chat" tab and click "Save Chat Session".
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {savedChats.map((chat) => (
                <div key={chat.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <MessageSquare className="w-4 h-4 text-emerald-600" />
                      <h3 className="text-sm font-bold text-slate-900">{chat.title || 'Agronomist Chat'}</h3>
                    </div>
                    <span className="text-[10px] text-slate-400">
                      {chat.updatedAt ? new Date(chat.updatedAt).toLocaleDateString() : ''}
                    </span>
                  </div>

                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs text-slate-600 space-y-1 max-h-32 overflow-y-auto">
                    {chat.messages && chat.messages.map((m: any, idx: number) => (
                      <p key={idx} className="line-clamp-1">
                        <strong className="text-slate-800">{m.role === 'user' ? 'You:' : 'Dr. Vance:'}</strong> {m.content}
                      </p>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

    </div>
  );
};
