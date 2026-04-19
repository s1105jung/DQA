import { useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';

const navItems = [
  { name: 'Dashboard', path: '/' },
  { name: 'Chatbot', path: '/chat' },
  { name: 'Canvas', path: '/canvas' },
  { name: 'Custom', path: '/custom' },
];

function MainLayout() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const location = useLocation();

  return (
    <div className="flex h-screen w-full bg-background text-foreground">
      <aside className={`${isCollapsed ? 'w-16' : 'w-64'} transition-all duration-300 bg-sidebar border-r border-border flex flex-col`}>
        <div className="p-4 flex items-center justify-between border-b border-border h-16">
          {!isCollapsed && <span className="text-xl font-bold text-accent">DQA</span>}
          <button onClick={() => setIsCollapsed(!isCollapsed)} className="p-1 hover:bg-slate-700 rounded">
            {isCollapsed ? '>' : '<'}
          </button>
        </div>
        <nav className="flex-1 p-2 space-y-2">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center p-3 rounded-lg transition-colors ${
                location.pathname === item.path ? 'bg-accent/20 text-accent' : 'hover:bg-slate-700'
              }`}
            >
              {!isCollapsed && <span className="font-medium">{item.name}</span>}
              {isCollapsed && <span className="font-medium text-xs">{item.name[0]}</span>}
            </Link>
          ))}
        </nav>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 border-b border-border flex items-center px-6 bg-sidebar/50">
          <h1 className="text-lg font-semibold">DQA Dashboard</h1>
        </header>
        <main className="flex-1 overflow-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default MainLayout;
