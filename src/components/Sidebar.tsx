import React from 'react';
import { 
  LayoutDashboard, 
  Send, 
  FileText, 
  Users, 
  Settings, 
  LogOut,
  Mail,
  Menu,
  X
} from 'lucide-react';

interface SidebarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  userEmail: string | null;
  onLogout: () => void;
}

export default function Sidebar({ currentTab, setCurrentTab, userEmail, onLogout }: SidebarProps) {
  const [isOpen, setIsOpen] = React.useState(false);

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'campaigns', label: 'Campaigns', icon: Send },
    { id: 'templates', label: 'Templates', icon: FileText },
    { id: 'contacts', label: 'Contacts', icon: Users },
    { id: 'settings', label: 'SMTP Settings', icon: Settings },
  ];

  return (
    <>
      {/* Mobile Header */}
      <header className="md:hidden bg-white/5 backdrop-blur-md text-white flex items-center justify-between p-4 border-b border-white/10 sticky top-0 z-50" id="mobile-header">
        <div className="flex items-center gap-2">
          <div className="bg-gradient-to-tr from-indigo-500 to-purple-500 p-1.5 rounded-lg">
            <Mail className="h-5 w-5 text-white" />
          </div>
          <span className="font-display font-bold text-lg tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">Maileo AI</span>
        </div>
        <button 
          onClick={() => setIsOpen(!isOpen)} 
          className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/5 transition-colors"
          id="mobile-menu-toggle"
        >
          {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </header>

      {/* Sidebar Container */}
      <aside 
        className={`fixed md:sticky top-0 left-0 h-screen w-64 bg-white/5 backdrop-blur-2xl text-white flex flex-col justify-between border-r border-white/10 transition-transform duration-300 z-40
          ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        `}
        id="app-sidebar"
      >
        <div className="flex flex-col gap-6 p-6">
          {/* Brand/Logo */}
          <div className="hidden md:flex items-center gap-3 border-b border-white/10 pb-5">
            <div className="bg-gradient-to-tr from-indigo-500 to-purple-500 p-2.5 rounded-xl shadow-lg shadow-indigo-500/20">
              <Mail className="h-6 w-6 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="font-display font-bold text-xl tracking-tight leading-none bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">Maileo AI</span>
              <span className="text-[10px] text-slate-400 mt-1 uppercase tracking-widest font-mono">Marketing Engine</span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="flex flex-col gap-1.5" id="sidebar-nav">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id || (item.id === 'campaigns' && currentTab === 'editor');
              return (
                <button
                  key={item.id}
                  id={`nav-link-${item.id}`}
                  onClick={() => {
                    setCurrentTab(item.id);
                    setIsOpen(false);
                  }}
                  className={`flex items-center gap-3.5 px-4 py-3 rounded-xl font-medium text-sm transition-all duration-200 group border
                    ${isActive 
                      ? 'bg-white/10 text-white border-white/10 shadow-lg' 
                      : 'text-slate-400 border-transparent hover:bg-white/5 hover:text-white'
                    }
                  `}
                >
                  <Icon className={`h-4.5 w-4.5 transition-transform group-hover:scale-110 duration-200
                    ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-white'}
                  `} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* User / Footer Block */}
        <div className="p-6 border-t border-white/10 bg-white/5 flex flex-col gap-4">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-sm font-semibold font-display shadow-inner">
              {userEmail ? userEmail[0].toUpperCase() : 'U'}
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-sm font-medium text-slate-200 truncate">{userEmail || 'Active User'}</span>
              <span className="text-xs text-slate-500 font-mono truncate">Administrator</span>
            </div>
          </div>
          <button
            id="logout-button"
            onClick={onLogout}
            className="flex items-center justify-center gap-2 w-full py-2.5 px-4 bg-white/5 hover:bg-red-500/10 hover:text-red-400 border border-white/5 hover:border-red-500/20 text-slate-300 font-medium text-sm rounded-xl transition-all duration-200"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Backdrop for mobile */}
      {isOpen && (
        <div 
          onClick={() => setIsOpen(false)} 
          className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs md:hidden z-30"
          id="sidebar-overlay"
        />
      )}
    </>
  );
}
