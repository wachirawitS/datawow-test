import UserSidebar from '@/components/UserSidebar';
import RouteGuard from '@/components/RouteGuard';

export default function UserDashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <RouteGuard>
      <div className="flex h-screen overflow-hidden bg-white">
        <UserSidebar />
        <main className="flex-1 overflow-y-auto bg-gray-bg">
          {children}
        </main>
      </div>
    </RouteGuard>
  );
}
