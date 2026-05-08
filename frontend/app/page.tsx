import Link from 'next/link';

function UserIcon() {
  return (
    <svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      <circle cx="12" cy="9" r="2.5" />
    </svg>
  );
}

function AdminIcon() {
  return (
    <svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <circle cx="19" cy="19" r="2" />
      <path d="M19 15v2M19 21v2M15 19h2M21 19h2" />
    </svg>
  );
}

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Header */}
      <div className="px-6 py-5 md:px-10 md:py-7 flex items-center gap-3">
        <div className="h-5 w-5 md:h-6 md:w-6 rounded-full bg-primary" />
        <p className="text-primary font-semibold text-xl md:text-2xl">BRAND</p>
      </div>

      {/* Main content */}
      <div className="flex-1 bg-gray-bg flex flex-col items-center justify-center px-4 py-10 sm:px-8 sm:py-16">
        <div className="mb-8 sm:mb-12 text-center px-2">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-semibold mb-3">Select Access Level</h1>
          <p className="text-sm sm:text-base text-gray-500">
            Lorem ipsum dolor sit amet consectetur. Elit purus nam.
          </p>
        </div>

        {/* Cards — stack on mobile, side-by-side on sm+ */}
        <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 w-full max-w-xs sm:max-w-xl md:max-w-2xl">
          {/* User Card */}
          <div className="flex-1 bg-white rounded-2xl border border-gray-200 p-6 sm:p-8 flex flex-col gap-4 shadow-sm">
            <div className="text-primary">
              <UserIcon />
            </div>
            <h2 className="text-lg sm:text-xl font-semibold text-primary">User</h2>
            <p className="text-sm text-gray-500 flex-1 leading-relaxed">
              Lorem ipsum dolor sit amet consectetur. Elit purus nam gravida porttitor nibh urna sit ornare a. Proin dolor morbi id ornare aenean non
            </p>
            <Link
              href="/user/login"
              className="block w-full text-center bg-primary text-white py-3 rounded-lg text-sm sm:text-base font-medium hover:opacity-90 transition-opacity"
            >
              Enter Workspace →
            </Link>
          </div>

          {/* Admin Card */}
          <div className="flex-1 bg-primary rounded-2xl p-6 sm:p-8 flex flex-col gap-4 shadow-sm">
            <div className="text-white">
              <AdminIcon />
            </div>
            <h2 className="text-lg sm:text-xl font-semibold text-white">Administrator</h2>
            <p className="text-sm text-white/80 flex-1 leading-relaxed">
              Lorem ipsum dolor sit amet consectetur. Elit purus nam gravida porttitor nibh urna sit ornare a. Proin dolor morbi id ornare aenean non
            </p>
            <Link
              href="/admin/login"
              className="block w-full text-center bg-white text-primary py-3 rounded-lg text-sm sm:text-base font-medium hover:bg-gray-100 transition-colors"
            >
              Enter Portal →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
