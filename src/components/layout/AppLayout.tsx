import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import TopBar from './TopBar';

export default function AppLayout() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#f4f6fa]">
      <Sidebar mobileOpen={mobileNavOpen} onClose={() => setMobileNavOpen(false)} />
      <TopBar onMenuClick={() => setMobileNavOpen(true)} />
      <main className="lg:ml-[232px] pt-20 pb-10 px-3 sm:px-6 lg:px-8">
        <div className="max-w-[1520px] mx-auto animate-fade-in">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
