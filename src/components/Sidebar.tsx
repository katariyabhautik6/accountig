import {
  LayoutDashboard,
  FileText,
  Video,
  Users,
  GraduationCap,
  ShieldCheck,
  Settings,
  HardDriveDownload,
  Headphones,
  PlayCircle,
  ChevronRight,
  Bell,
  UserCircle,
  X,
  type LucideIcon,
} from 'lucide-react';
import type { NavTabId, UserRole } from '../types/erp';

interface NavItemConfig {
  id: NavTabId;
  label: string;
  icon: LucideIcon;
  hasChevron?: boolean;
}

interface NavGroupConfig {
  label: string;
  items: NavItemConfig[];
}

const ADMIN_MENU: NavGroupConfig[] = [
  {
    label: 'MAIN',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    ],
  },
  {
    label: 'TRAINING & CONTENT',
    items: [
      { id: 'live-classes', label: 'Zoom & Live Meetings', icon: Video },
      { id: 'video-lectures', label: 'Video Lectures', icon: PlayCircle },
      { id: 'study-materials', label: 'Study Materials', icon: FileText },
      { id: 'students', label: 'Students', icon: Users },
    ],
  },
  {
    label: 'SETTINGS',
    items: [
      { id: 'users-roles', label: 'Users & Roles', icon: ShieldCheck },
      { id: 'settings', label: 'Settings', icon: Settings },
      { id: 'backup-restore', label: 'Backup & Restore', icon: HardDriveDownload },
    ],
  },
];

const ICON_TILES: Record<NavTabId, string> = {
  dashboard: 'bg-blue-100 text-blue-600',
  'live-classes': 'bg-sky-100 text-sky-600',
  'video-lectures': 'bg-pink-100 text-pink-600',
  'study-materials': 'bg-amber-100 text-amber-600',
  students: 'bg-emerald-100 text-emerald-600',
  notifications: 'bg-orange-100 text-orange-600',
  profile: 'bg-indigo-100 text-indigo-600',
  'users-roles': 'bg-fuchsia-100 text-fuchsia-600',
  settings: 'bg-slate-200/70 text-slate-600',
  'backup-restore': 'bg-teal-100 text-teal-600',
};

const STUDENT_MENU: NavGroupConfig[] = [
  {
    label: 'STUDENT PORTAL',
    items: [
      { id: 'dashboard', label: 'My Dashboard', icon: LayoutDashboard },
      { id: 'live-classes', label: 'Zoom & Live Classes', icon: Video },
      { id: 'video-lectures', label: 'Video Lectures', icon: PlayCircle },
      { id: 'study-materials', label: 'Study Materials (PDF)', icon: FileText },
      { id: 'notifications', label: 'Notifications', icon: Bell },
      { id: 'profile', label: 'My Profile', icon: UserCircle },
    ],
  },
];

interface SidebarProps {
  activeTab: NavTabId;
  onSelectTab: (tab: NavTabId) => void;
  collapsed: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  activeRole: UserRole;
  activeUserName: string;
  onOpenHelp: () => void;
}

export default function Sidebar({
  activeTab,
  onSelectTab,
  collapsed,
  mobileOpen,
  onCloseMobile,
  activeRole,
  onOpenHelp,
}: SidebarProps) {
  const groups = activeRole === 'Admin' ? ADMIN_MENU : STUDENT_MENU;

  const isTabHighlighted = (itemId: NavTabId) => activeTab === itemId;

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col bg-white text-slate-600 border-r border-slate-200/80 shadow-pop lg:shadow-none transition-all duration-200 lg:sticky lg:top-0 lg:h-screen lg:self-start lg:translate-x-0 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'
          } ${collapsed ? 'lg:w-[76px]' : 'w-[250px]'} shrink-0 select-none`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-200/80 px-4">
          <button
            type="button"
            onClick={() => onSelectTab('dashboard')}
            className="flex items-center gap-3 text-left focus:outline-none"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-glow">
              <GraduationCap className="h-5 w-5" />
            </div>
            {!collapsed && (
              <div className="leading-tight">
                <div className="font-display text-[15px] font-extrabold tracking-tight text-slate-900">
                  Learn &amp; Practice
                </div>
                <div className="text-[11px] font-semibold tracking-wide text-gold-600">
                  ERP + LMS Portal
                </div>
              </div>
            )}
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav aria-label="Main navigation" className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          {groups.map((group) => (
            <div key={group.label}>
              {!collapsed && (
                <div className="mb-2 px-2.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                  {group.label}
                </div>
              )}
              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = isTabHighlighted(item.id);
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => {
                          onSelectTab(item.id);
                          onCloseMobile();
                        }}
                        title={collapsed ? item.label : undefined}
                        className={`group relative flex w-full items-center justify-between rounded-xl px-2 py-1.5 text-[13px] font-medium transition-all duration-150 ${isActive
                          ? 'bg-blue-50 text-blue-700 font-semibold ring-1 ring-blue-100'
                          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                          }`}
                      >
                        {isActive && (
                          <span className="absolute -left-3 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-blue-600" />
                        )}
                        <span className="flex items-center gap-2.5 min-w-0">
                          <span
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-6 ${isActive ? 'bg-blue-600 text-white shadow-sm' : ICON_TILES[item.id]
                              }`}
                          >
                            <Icon className="h-4 w-4" />
                          </span>
                          {!collapsed && <span className="truncate">{item.label}</span>}
                        </span>
                        {!collapsed && item.hasChevron && (
                          <ChevronRight
                            className={`h-3.5 w-3.5 shrink-0 ${isActive
                              ? 'text-white/90'
                              : 'text-slate-500 group-hover:text-slate-300'
                              }`}
                          />
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="p-3">
          {collapsed ? (
            <button
              type="button"
              onClick={onOpenHelp}
              title="Need help?"
              className="flex w-full items-center justify-center rounded-xl bg-blue-50 py-2.5 text-blue-600 hover:bg-blue-100"
            >
              <Headphones className="h-4 w-4" />
            </button>
          ) : (
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-50 to-slate-50 p-3.5 ring-1 ring-blue-100">
              <img
                src="/illustrations/help.svg"
                alt=""
                className="animate-float pointer-events-none absolute -right-2 -top-1 h-16 w-20"
              />
              <div className="pr-16">
                <div className="text-[13px] font-bold text-slate-900">Need help?</div>
                <div className="text-[11px] leading-snug text-slate-500">We&rsquo;re here for you</div>
              </div>
              <button
                type="button"
                onClick={onOpenHelp}
                className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-lg bg-white px-3 py-2 text-xs font-semibold text-blue-700 shadow-xs ring-1 ring-blue-100 hover:bg-blue-50"
              >
                <Headphones className="h-3.5 w-3.5" /> Contact support
              </button>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
