'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { clearToken } from '@/features/auth/api/auth';

function HomeIcon() {
  return (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  );
}

function SwitchIcon() {
  return (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="17 1 21 5 17 9" />
      <path d="M3 11V9a4 4 0 0 1 4-4h14" />
      <polyline points="7 23 3 19 7 15" />
      <path d="M21 13v2a4 4 0 0 1-4 4H3" />
    </svg>
  );
}

function LogoutIcon() {
  return (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  );
}

export default function UserSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { role } = useAuth();
  const active = pathname === '/user/home';
  const isAdmin = role === 'ADMIN';

  function handleLogout() {
    clearToken();
    router.push('/');
  }

  function handleSwitchToAdmin() {
    if (isAdmin) {
      router.push('/admin/home');
    } else {
      router.push('/admin/login');
    }
  }

  return (
    <aside className="w-52 flex flex-col border-r border-gray-200 bg-white h-screen flex-shrink-0">
      <div className="px-5 pt-7 pb-5">
        <span className="text-2xl font-bold">User</span>
      </div>

      <nav className="flex flex-col gap-1 px-3 flex-1">
        <Link
          href="/user/home"
          className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
            active ? 'bg-sidebar-active text-primary' : 'text-gray-700 hover:bg-gray-50'
          }`}
        >
          <HomeIcon />
          Home
        </Link>

        <button
          onClick={handleSwitchToAdmin}
          title={isAdmin ? 'Switch to Admin' : 'Admin login required'}
          className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium w-full text-left transition-colors ${
            isAdmin
              ? 'text-gray-700 hover:bg-gray-50'
              : 'text-gray-400 cursor-not-allowed'
          }`}
        >
          <SwitchIcon />
          Switch to Admin
        </button>
      </nav>

      <div className="px-3 pb-6">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors w-full text-left"
        >
          <LogoutIcon />
          Logout
        </button>
      </div>
    </aside>
  );
}
