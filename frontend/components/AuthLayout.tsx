'use client';

import { ReactNode } from 'react';

interface AuthLayoutProps {
  quote: string;
  description: string;
  children: ReactNode;
}

export default function AuthLayout({ quote, description, children }: AuthLayoutProps) {
  return (
    <div className="flex min-h-screen">
      {/* Left panel */}
      <div className="hidden md:flex w-1/2 bg-primary flex-col justify-between p-10">
        <div className="flex items-center gap-3">
          <div className="h-7 w-7 rounded-full bg-white" />
          <span className="text-white font-semibold text-2xl">BRAND</span>
        </div>
        <div className="mb-8">
          <h2 className="text-white text-3xl font-bold leading-tight mb-4">{quote}</h2>
          <p className="text-white/70 text-sm leading-relaxed">{description}</p>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex flex-col items-center justify-center bg-white px-8 py-12">
        <div className="w-full max-w-md">{children}</div>
      </div>
    </div>
  );
}
