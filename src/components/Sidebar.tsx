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
      { id: 'video-lectures', label: 'Video Lectures', icon: Video },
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

const STUDENT_MENU: NavGroupConfig[] = [
  {
    label: 'STUDENT PORTAL',
    items: [
      { id: 'dashboard', label: 'My Dashboard', icon: LayoutDashboard },
      { id: 'live-classes', label: 'Zoom & Live Classes', icon: Video },
      { id: 'video-lectures', label: 'Video Lectures', icon: Video },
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
  activeUserName,
  onOpenHelp,
}: SidebarProps) {
  const groups = activeRole === 'Admin' ? ADMIN_MENU : STUDENT_MENU;

  const safeUserName = activeUserName || activeRole || 'LP';
  const initials = safeUserName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('') || 'LP';

  const roleBadgeStyle =
    activeRole === 'Student'
      ? 'bg-sky-500/20 text-sky-300'
      : 'bg-emerald-500/20 text-emerald-400';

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
        className={`fixed inset-y-0 left-0 z-50 flex flex-col bg-[#131c2e] text-slate-300 transition-all duration-200 lg:static lg:translate-x-0 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'
          } ${collapsed ? 'lg:w-[76px]' : 'w-[250px]'} shrink-0 select-none`}
      >
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
          <button
            type="button"
            onClick={() => onSelectTab('dashboard')}
            className="flex items-center gap-3 text-left focus:outline-none"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-md shadow-blue-900/40">
              <GraduationCap className="h-5 w-5" />
            </div>
            {!collapsed && (
              <div className="leading-tight">
                <div className="text-[15px] font-bold tracking-tight text-white">
                  Learn &amp; Practice
                </div>
                <div className="text-[11px] font-semibold tracking-wide text-emerald-400">
                  ERP + LMS
                </div>
              </div>
            )}
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {!collapsed && (
          <div className="px-3.5 pt-3.5 pb-1">
            <div className="flex items-center gap-3 rounded-xl bg-[#1b263b] p-2.5 ring-1 ring-white/5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-xs font-bold text-white ring-2 ring-blue-400/30">
                {initials}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-[11px] text-slate-400">Welcome,</div>
                <div className="truncate text-sm font-semibold text-white">{activeUserName}</div>
                <span
                  className={`mt-0.5 inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold ${roleBadgeStyle}`}
                >
                  {activeRole}
                </span>
              </div>
            </div>
          </div>
        )}

        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-5">
          {groups.map((group) => (
            <div key={group.label}>
              {!collapsed && (
                <div className="mb-1.5 px-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400/80">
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
                        className={`group flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-[13px] font-medium transition-all duration-150 ${isActive
                          ? 'bg-blue-600 text-white shadow-sm shadow-blue-950/50'
                          : 'text-slate-300 hover:bg-[#1c2841] hover:text-white'
                          }`}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <Icon
                            className={`h-4 w-4 shrink-0 ${isActive
                              ? 'text-white'
                              : 'text-slate-400 group-hover:text-slate-200'
                              }`}
                          />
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

        <div className="border-t border-white/10 p-3">
          <button
            type="button"
            onClick={onOpenHelp}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1b263b] px-3 py-2.5 text-xs font-medium text-slate-200 ring-1 ring-white/10 transition hover:bg-[#23324d] hover:text-white"
          >
            <Headphones className="h-4 w-4 text-blue-400 shrink-0" />
            {!collapsed && <span>Need Help?</span>}
          </button>
        </div>
      </aside>
    </>
  );
}
