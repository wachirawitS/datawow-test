import AdminSidebar from '@/features/admin/components/AdminSidebar';
import RouteGuard from '@/features/shared/components/RouteGuard';

export default function AdminDashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <RouteGuard requiredRole="ADMIN">
      <div className="flex h-screen overflow-hidden bg-white">
        <AdminSidebar />
        <main className="flex-1 overflow-y-auto bg-gray-bg pt-14 md:pt-0">
          {children}
        </main>
      </div>
    </RouteGuard>
  );
}
