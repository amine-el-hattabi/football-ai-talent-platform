'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { getStoredUser, isLoggedIn, api } from '@/lib/api';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export default function DashboardShell({ children }: DashboardLayoutProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<any>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!isLoggedIn()) {
      router.push('/login');
      return;
    }
    setUser(getStoredUser());
    api.getNotifications({ unreadOnly: 'true' }).then(res => {
      setUnreadCount(res.meta?.unreadCount || 0);
    }).catch(() => {});
  }, [router]);

  const handleLogout = () => {
    api.logout();
    router.push('/login');
  };

  if (!user) return null;

  const playerLinks: { href: string; icon: string; label: string; badge?: number }[] = [
    { href: '/dashboard', icon: '📊', label: 'Dashboard' },
    { href: '/upload', icon: '📹', label: 'Upload Video' },
    { href: '/profile/edit', icon: '👤', label: 'My Profile' },
    { href: '/notifications', icon: '🔔', label: 'Notifications', badge: unreadCount },
    { href: '/settings', icon: '⚙️', label: 'Settings' },
  ];

  const scoutLinks: { href: string; icon: string; label: string; badge?: number }[] = [
    { href: '/scout/dashboard', icon: '📊', label: 'Dashboard' },
    { href: '/scout/discover', icon: '🔍', label: 'Discover Players' },
    { href: '/scout/shortlists', icon: '⭐', label: 'Shortlists' },
    { href: '/notifications', icon: '🔔', label: 'Notifications', badge: unreadCount },
    { href: '/settings', icon: '⚙️', label: 'Settings' },
  ];

  const adminLinks: { href: string; icon: string; label: string; badge?: number }[] = [
    { href: '/admin', icon: '📊', label: 'Admin Dashboard' },
    { href: '/notifications', icon: '🔔', label: 'Notifications' },
    { href: '/settings', icon: '⚙️', label: 'Settings' },
  ];

  const links = user.role === 'SCOUT' ? scoutLinks :
                user.role === 'ADMIN' ? adminLinks : playerLinks;

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <aside style={{
        width: sidebarOpen ? 240 : 68,
        background: 'var(--bg-secondary)',
        borderRight: '1px solid var(--border-subtle)',
        display: 'flex', flexDirection: 'column',
        transition: 'width var(--transition-base)',
        flexShrink: 0,
        position: 'sticky', top: 0, height: '100vh',
        overflow: 'hidden',
      }}>
        {/* Logo */}
        <div style={{
          padding: '20px 16px', display: 'flex', alignItems: 'center', gap: 10,
          borderBottom: '1px solid var(--border-subtle)',
        }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10, flexShrink: 0,
            background: 'var(--accent-gradient)', display: 'flex',
            alignItems: 'center', justifyContent: 'center', fontSize: 18,
          }}>⚽</div>
          {sidebarOpen && <span style={{ fontWeight: 700, fontSize: '1.125rem' }}>ScoutLens</span>}
        </div>

        {/* Nav Links */}
        <nav style={{ flex: 1, padding: '12px 8px', display: 'flex', flexDirection: 'column', gap: 4 }}>
          {links.map(link => {
            const active = pathname === link.href;
            return (
              <a key={link.href} href={link.href} style={{
                display: 'flex', alignItems: 'center', gap: 12,
                padding: '10px 12px', borderRadius: 'var(--radius-md)',
                background: active ? 'rgba(59,130,246,0.1)' : 'transparent',
                color: active ? 'var(--accent-primary)' : 'var(--text-secondary)',
                textDecoration: 'none', fontSize: '0.9375rem', fontWeight: active ? 600 : 400,
                transition: 'all var(--transition-fast)',
                position: 'relative',
              }}>
                <span style={{ fontSize: '1.125rem', flexShrink: 0 }}>{link.icon}</span>
                {sidebarOpen && <span>{link.label}</span>}
                {link.badge && link.badge > 0 && (
                  <span style={{
                    position: sidebarOpen ? 'static' : 'absolute', top: 6, right: 6,
                    background: 'var(--status-error)', color: 'white',
                    fontSize: '0.6875rem', fontWeight: 700, borderRadius: 'var(--radius-full)',
                    padding: '2px 6px', marginLeft: sidebarOpen ? 'auto' : 0,
                    minWidth: 20, textAlign: 'center',
                  }}>{link.badge}</span>
                )}
              </a>
            );
          })}
        </nav>

        {/* User section */}
        <div style={{
          padding: '16px', borderTop: '1px solid var(--border-subtle)',
          display: 'flex', alignItems: 'center', gap: 10,
        }}>
          <div className="avatar" style={{ width: 32, height: 32, fontSize: '0.75rem' }}>
            {user.email?.charAt(0).toUpperCase()}
          </div>
          {sidebarOpen && (
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: '0.8125rem', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {user.email}
              </div>
              <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                {user.role}
              </div>
            </div>
          )}
          {sidebarOpen && (
            <button onClick={handleLogout} className="btn btn-ghost btn-sm" title="Log Out" style={{ padding: 6 }}>
              🚪
            </button>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main style={{ flex: 1, overflow: 'auto' }}>
        <div className="page-container animate-fade-in">
          {children}
        </div>
      </main>
    </div>
  );
}
