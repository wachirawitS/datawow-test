import AdminSidebar from '@/components/AdminSidebar';
import RouteGuard from '@/components/RouteGuard';

export default function AdminDashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <RouteGuard requiredRole="ADMIN">
      <div className="flex h-screen overflow-hidden bg-white">
        <AdminSidebar />
        <main className="flex-1 overflow-y-auto bg-gray-bg">
          {children}
        </main>
      </div>
    </RouteGuard>
  );
}
