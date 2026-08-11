import React from 'react';
import { User } from 'firebase/auth';
import { loginWithGoogle, loginAnonymously, logoutUser } from '../firebase';
import { 
  Leaf, 
  BrainCircuit, 
  Newspaper, 
  MapPin, 
  MessageSquareText, 
  BookmarkCheck, 
  LogIn, 
  LogOut, 
  UserCheck, 
  Sparkles 
} from 'lucide-react';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  user: User | null;
  savedCount: number;
}

export const Header: React.FC<HeaderProps> = ({ activeTab, setActiveTab, user, savedCount }) => {
  const [authLoading, setAuthLoading] = React.useState(false);

  const handleGoogleLogin = async () => {
    setAuthLoading(true);
    try {
      await loginWithGoogle();
    } catch (err) {
      console.error(err);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleAnonLogin = async () => {
    setAuthLoading(true);
    try {
      await loginAnonymously();
    } catch (err) {
      console.error(err);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    await logoutUser();
  };

  const navItems = [
    { id: 'diagnose', label: 'Leaf Doctor', icon: Leaf, badge: 'Vision AI' },
    { id: 'deep-consult', label: 'Deep Consult', icon: BrainCircuit, badge: 'Thinking' },
    { id: 'news', label: 'Pest Alerts', icon: Newspaper, badge: 'Search' },
    { id: 'maps', label: 'Ag Finder', icon: MapPin, badge: 'Maps' },
    { id: 'chat', label: 'Agronomist Chat', icon: MessageSquareText, badge: 'Dr. Vance' },
    { id: 'history', label: 'Saved Logs', icon: BookmarkCheck, count: savedCount },
  ];

  return (
    <header className="sticky top-0 z-40 bg-emerald-950/95 backdrop-blur border-b border-emerald-800 text-emerald-50 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & Branding */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActiveTab('diagnose')}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-green-400 flex items-center justify-center text-emerald-950 shadow-md">
              <Leaf className="w-6 h-6 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-bold text-lg tracking-tight text-white">AI Crop Doctor</span>
                <span className="text-[10px] uppercase font-semibold tracking-wider px-2 py-0.5 rounded-full bg-emerald-800 text-emerald-200 border border-emerald-700">
                  Gemini 3.1 Pro
                </span>
              </div>
              <p className="text-xs text-emerald-300 hidden sm:block">Agronomic Pathology & Crop Intelligence</p>
            </div>
          </div>

          {/* User Auth Controls */}
          <div className="flex items-center space-x-3">
            {user ? (
              <div className="flex items-center space-x-3 bg-emerald-900/80 border border-emerald-700/60 rounded-full py-1 px-3">
                {user.photoURL ? (
                  <img src={user.photoURL} alt={user.displayName || 'User'} className="w-7 h-7 rounded-full border border-emerald-400" />
                ) : (
                  <div className="w-7 h-7 rounded-full bg-emerald-700 flex items-center justify-center text-emerald-200 text-xs font-bold">
                    <UserCheck className="w-4 h-4" />
                  </div>
                )}
                <div className="hidden sm:block text-left">
                  <p className="text-xs font-medium text-white line-clamp-1">{user.displayName || (user.isAnonymous ? 'Guest Farmer' : user.email)}</p>
                  <p className="text-[10px] text-emerald-300">{user.isAnonymous ? 'Temporary Account' : 'Cloud Synced'}</p>
                </div>
                <button
                  onClick={handleLogout}
                  title="Sign out"
                  className="p-1 rounded-full text-emerald-300 hover:text-white hover:bg-emerald-800 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <button
                  onClick={handleAnonLogin}
                  disabled={authLoading}
                  className="text-xs font-medium text-emerald-200 hover:text-white px-3 py-1.5 rounded-lg border border-emerald-700 hover:bg-emerald-800/60 transition-colors"
                >
                  Guest Access
                </button>
                <button
                  onClick={handleGoogleLogin}
                  disabled={authLoading}
                  className="text-xs font-medium bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-semibold px-3 py-1.5 rounded-lg flex items-center space-x-1.5 shadow transition-all"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Sign In</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center space-x-1 sm:space-x-2 overflow-x-auto py-2 scrollbar-none border-t border-emerald-900/60">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${
                  isActive
                    ? 'bg-emerald-500 text-emerald-950 font-semibold shadow-md'
                    : 'text-emerald-200 hover:bg-emerald-900/60 hover:text-white'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-950' : 'text-emerald-400'}`} />
                <span>{item.label}</span>
                {item.badge && (
                  <span className={`text-[10px] px-1.5 py-0.2 rounded ${
                    isActive ? 'bg-emerald-900/30 text-emerald-950 font-bold' : 'bg-emerald-900 text-emerald-300 border border-emerald-800'
                  }`}>
                    {item.badge}
                  </span>
                )}
                {typeof item.count === 'number' && item.count > 0 && (
                  <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                    isActive ? 'bg-emerald-950 text-emerald-200' : 'bg-emerald-700 text-emerald-100'
                  }`}>
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
