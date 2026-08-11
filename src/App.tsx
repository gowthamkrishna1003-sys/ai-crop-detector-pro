import React, { useState, useEffect } from 'react';
import { auth, onAuthStateChanged, User, loginAnonymously } from './firebase';
import { Header } from './components/Header';
import { LeafDiagnosisTab } from './components/LeafDiagnosisTab';
import { DeepConsultTab } from './components/DeepConsultTab';
import { RegionalNewsTab } from './components/RegionalNewsTab';
import { AgMapsTab } from './components/AgMapsTab';
import { AgronomistChatTab } from './components/AgronomistChatTab';
import { SavedRecordsTab } from './components/SavedRecordsTab';
import { DiagnosisResult, FieldNote, ChatMessage } from './types';
import { 
  saveDiagnosisToFirestore, 
  getSavedDiagnoses, 
  deleteDiagnosisFromFirestore,
  addFieldNoteToFirestore,
  getFieldNotes,
  deleteFieldNoteFromFirestore,
  saveChatThreadToFirestore,
  getSavedChats
} from './services/firestore';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('diagnose');
  const [user, setUser] = useState<User | null>(null);
  const [authChecked, setAuthChecked] = useState<boolean>(false);

  // Firestore Saved Data State
  const [savedDiagnoses, setSavedDiagnoses] = useState<DiagnosisResult[]>([]);
  const [fieldNotes, setFieldNotes] = useState<FieldNote[]>([]);
  const [savedChats, setSavedChats] = useState<any[]>([]);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  // Monitor Firebase Auth State
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setAuthChecked(true);

      if (currentUser) {
        loadUserData(currentUser.uid);
      } else {
        // Auto-login anonymously as guest farmer so users can try immediately
        try {
          await loginAnonymously();
        } catch (e) {
          console.error("Auto guest login error:", e);
        }
      }
    });

    return () => unsubscribe();
  }, []);

  const loadUserData = async (uid: string) => {
    const [diags, notes, chats] = await Promise.all([
      getSavedDiagnoses(uid),
      getFieldNotes(uid),
      getSavedChats(uid),
    ]);

    setSavedDiagnoses(diags);
    setFieldNotes(notes);
    setSavedChats(chats);
  };

  const handleSaveDiagnosis = async (diagnosis: DiagnosisResult) => {
    if (!user) return;
    setIsSaving(true);
    try {
      const saved = await saveDiagnosisToFirestore(user.uid, diagnosis);
      setSavedDiagnoses(prev => [saved, ...prev]);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteDiagnosis = async (id: string) => {
    if (!user) return;
    try {
      await deleteDiagnosisFromFirestore(user.uid, id);
      setSavedDiagnoses(prev => prev.filter(d => d.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddFieldNote = async (note: string, locationName: string) => {
    if (!user) return;
    try {
      const newNote = await addFieldNoteToFirestore(user.uid, note, locationName);
      setFieldNotes(prev => [newNote, ...prev]);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteFieldNote = async (id: string) => {
    if (!user) return;
    try {
      await deleteFieldNoteFromFirestore(user.uid, id);
      setFieldNotes(prev => prev.filter(n => n.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveChat = async (title: string, messages: ChatMessage[]) => {
    if (!user) return;
    setIsSaving(true);
    try {
      const savedChat = await saveChatThreadToFirestore(user.uid, title, messages);
      setSavedChats(prev => [savedChat, ...prev]);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 font-sans flex flex-col antialiased">
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        user={user}
        savedCount={savedDiagnoses.length + fieldNotes.length}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'diagnose' && (
          <LeafDiagnosisTab
            onSaveDiagnosis={handleSaveDiagnosis}
            isSaving={isSaving}
          />
        )}

        {activeTab === 'deep-consult' && <DeepConsultTab />}

        {activeTab === 'news' && <RegionalNewsTab />}

        {activeTab === 'maps' && <AgMapsTab />}

        {activeTab === 'chat' && (
          <AgronomistChatTab
            onSaveChat={handleSaveChat}
            isSaving={isSaving}
          />
        )}

        {activeTab === 'history' && (
          <SavedRecordsTab
            user={user}
            savedDiagnoses={savedDiagnoses}
            fieldNotes={fieldNotes}
            savedChats={savedChats}
            onDeleteDiagnosis={handleDeleteDiagnosis}
            onDeleteNote={handleDeleteFieldNote}
            onAddFieldNote={handleAddFieldNote}
          />
        )}
      </main>

      <footer className="bg-emerald-950 text-emerald-300 py-6 border-t border-emerald-900 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© 2026 AI Crop Doctor • Powered by Gemini 3.1 Pro & Firebase Firestore</p>
          <div className="flex items-center space-x-4 text-emerald-400">
            <span>Vision AI Pathology</span>
            <span>•</span>
            <span>Thinking Mode</span>
            <span>•</span>
            <span>Google Search & Maps Grounding</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
