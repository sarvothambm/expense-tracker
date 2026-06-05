'use client';

import { signOut, useSession } from 'next-auth/react';
import { LogOut, User, Wallet } from 'lucide-react';

export default function Navbar() {
  const { data: session } = useSession();

  return (
    <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-xl sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-2">
          {/* Logo Brand */}
          <div className="flex items-center gap-2 min-w-0">
            <div className="p-2 bg-gradient-to-tr from-indigo-500 to-violet-500 rounded-xl shadow-lg shadow-indigo-500/30 shrink-0">
              <Wallet className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
            </div>
            <span className="font-bold text-base sm:text-xl bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-violet-400 truncate">
              Antigravity Pay
            </span>
          </div>

          {/* User Controls */}
          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            {session?.user && (
              <div className="flex items-center gap-1.5 px-2.5 py-1 bg-slate-800/60 border border-slate-700/50 rounded-full text-xs sm:text-sm text-slate-300 min-w-0">
                <User className="h-3.5 w-3.5 text-indigo-400 shrink-0" />
                <span className="max-w-[100px] xs:max-w-[140px] sm:max-w-none truncate font-medium">
                  {session.user.email}
                </span>
              </div>
            )}
            <button
              onClick={() => signOut({ callbackUrl: '/login' })}
              className="flex items-center gap-2 px-3 py-1.5 sm:px-4 sm:py-2 bg-slate-800 hover:bg-slate-700/80 text-slate-300 hover:text-white rounded-xl text-xs sm:text-sm font-medium border border-slate-700/50 hover:border-slate-600/50 transition-all cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
