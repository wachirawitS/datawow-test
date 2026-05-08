import UserSidebar from '@/features/user/components/UserSidebar';
import RouteGuard from '@/features/shared/components/RouteGuard';

export default function UserDashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <RouteGuard>
      <div className="flex h-screen overflow-hidden bg-white">
        <UserSidebar />
        <main className="flex-1 overflow-y-auto bg-gray-bg pt-14 md:pt-0">
          {children}
        </main>
      </div>
    </RouteGuard>
  );
}
