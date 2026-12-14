import { useState, useRef, useEffect } from 'react';
import {
  Menu,
  Search,
  Bell,
  MessageSquare,
  ChevronDown,
  FileText,
  Video,
  Users,
  Receipt,
  CheckCheck,
  LogOut,
  Send,
} from 'lucide-react';
import { formatINR } from '../store/erpStore';
import { canAccessTab } from '../store/rbacGuard';
import type { ErpLmsStore, NavTabId, UserRole } from '../types/erp';

interface TopbarProps {
  onToggleSidebar: () => void;
  store: ErpLmsStore;
  onNavigate: (tab: NavTabId) => void;
  onSwitchRole: (role: UserRole) => void;
  onMarkAllRead: () => void;
  onSendAnnouncement: (title: string, desc: string) => void;
  onSignOut: () => void;
  pageTitle?: string;
}

const ROLES: UserRole[] = ['Admin', 'Student'];

export default function Topbar({
  onToggleSidebar,
  store,
  onNavigate,
  onSwitchRole,
  onMarkAllRead,
  onSendAnnouncement,
  onSignOut,
  pageTitle,
}: TopbarProps) {
  const [query, setQuery] = useState('');
  const [announcementText, setAnnouncementText] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [showNotif, setShowNotif] = useState(false);
  const [showMessages, setShowMessages] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const msgRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      const target = e.target as Node;
      if (searchRef.current && !searchRef.current.contains(target)) setShowSearch(false);
      if (notifRef.current && !notifRef.current.contains(target)) setShowNotif(false);
      if (msgRef.current && !msgRef.current.contains(target)) setShowMessages(false);
      if (profileRef.current && !profileRef.current.contains(target)) setShowProfile(false);
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const unreadCount = store.notifications.filter((n) => n.unread).length;

  const q = query.trim().toLowerCase();
  const searchResults = q
    ? [
        ...store.liveClasses
          .filter((c) => c.title.toLowerCase().includes(q) || c.meetingId.toLowerCase().includes(q))
          .slice(0, 2)
          .map((c) => ({
            id: c.id,
            title: c.title,
            subtitle: `${c.platform} • ${c.date} ${c.time}`,
            tab: 'live-classes' as NavTabId,
            icon: Video,
          })),
      ...store.studyMaterials
        .filter((m) => m.title.toLowerCase().includes(q) || m.module.toLowerCase().includes(q))
        .slice(0, 4)
        .map((m) => ({
          id: m.id,
          title: m.title,
          subtitle: `PDF Material • ${m.module} (${m.size})`,
          tab: 'study-materials' as NavTabId,
          icon: FileText,
        })),
      ...store.sampleDocuments
        .filter((d) => d.title.toLowerCase().includes(q) || d.partyName.toLowerCase().includes(q))
        .slice(0, 3)
        .map((d) => ({
          id: d.id,
          title: d.title,
          subtitle: `${d.category} • ${formatINR(d.amount)}`,
          tab: 'study-materials' as NavTabId,
          icon: Receipt,
        })),
      ...store.videoLectures
        .filter((v) => v.title.toLowerCase().includes(q) || v.module.toLowerCase().includes(q))
        .slice(0, 3)
        .map((v) => ({
          id: v.id,
          title: v.title,
          subtitle: `Video Lecture • ${v.duration}`,
          tab: 'video-lectures' as NavTabId,
          icon: Video,
        })),
      ...store.students
        .filter((s) => s.name.toLowerCase().includes(q) || s.rollNo.toLowerCase().includes(q))
        .slice(0, 3)
        .map((s) => ({
          id: s.id,
          title: s.name,
          subtitle: `Student • ${s.rollNo} (${s.batch})`,
          tab: 'students' as NavTabId,
          icon: Users,
        })),
    ].filter((res) => canAccessTab(store.activeRole, res.tab))
    : [];

  return (
    <header className="glass sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200/70 px-4 lg:px-6">
      {/* Left: Hamburger & Search */}
      <div className="flex items-center gap-3 flex-1 max-w-2xl">
        <button
          type="button"
          onClick={onToggleSidebar}
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700"
          aria-label="Toggle sidebar"
        >
          <Menu className="h-5 w-5" />
        </button>

        {pageTitle && (
          <h2 className="hidden xl:block shrink-0 pr-2 font-display text-base font-bold text-slate-900">
            {pageTitle}
          </h2>
        )}

        <div ref={searchRef} className="relative flex-1 max-w-md">
          <div className="flex items-center rounded-xl border border-slate-200 bg-slate-100/70 pl-3.5 pr-1 py-1 focus-within:border-blue-400 focus-within:bg-white focus-within:ring-4 focus-within:ring-blue-100 transition">
            <input
              type="text"
              value={query}
              onFocus={() => setShowSearch(true)}
              onChange={(e) => {
                setQuery(e.target.value);
                setShowSearch(true);
              }}
              placeholder="Search classes, PDFs, videos, students…"
              aria-label="Search"
              className="w-full bg-transparent text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowSearch(true)}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-200/70 hover:text-slate-700"
              aria-label="Search"
            >
              <Search className="h-4 w-4" />
            </button>
          </div>

          {showSearch && q && (
            <div className="absolute left-0 right-0 mt-2 rounded-xl border border-slate-200 bg-white p-2 shadow-xl z-50">
              {searchResults.length === 0 ? (
                <div className="px-3 py-4 text-center text-xs text-slate-500">
                  No matches found for &ldquo;{query}&rdquo;
                </div>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {searchResults.map((res) => {
                    const Icon = res.icon;
                    return (
                      <li key={res.id}>
                        <button
                          type="button"
                          onClick={() => {
                            onNavigate(res.tab);
                            setShowSearch(false);
                            setQuery('');
                          }}
                          className="flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left hover:bg-slate-50"
                        >
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                            <Icon className="h-4 w-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-xs font-semibold text-slate-800">
                              {res.title}
                            </div>
                            <div className="truncate text-[11px] text-slate-500">{res.subtitle}</div>
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right: Role Switcher + Alerts + Profile */}
      <div className="flex items-center gap-2 sm:gap-2.5">
        <div className="hidden md:flex items-center rounded-xl border border-slate-200 bg-slate-100/80 p-1">
          {ROLES.map((role) => (
            <button
              key={role}
              type="button"
              onClick={() => onSwitchRole(role)}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-all ${store.activeRole === role
                ? 'bg-white text-blue-700 shadow-xs ring-1 ring-slate-200'
                : 'text-slate-600 hover:text-slate-900'
                }`}
            >
              {role}
            </button>
          ))}
        </div>

        {/* Notifications */}
        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setShowNotif((v) => !v);
              setShowMessages(false);
              setShowProfile(false);
            }}
            className="relative rounded-xl p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Notifications"
          >
            <Bell className="h-5 w-5" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotif && (
            <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl z-50">
              <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                <span className="text-xs font-semibold text-slate-800">Notifications</span>
                <button
                  type="button"
                  onClick={onMarkAllRead}
                  className="flex items-center gap-1 text-[11px] font-medium text-blue-600 hover:underline"
                >
                  <CheckCheck className="h-3.5 w-3.5" />
                  Mark all read
                </button>
              </div>
              <div className="mt-2 max-h-60 overflow-y-auto space-y-1.5">
                {store.notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`rounded-xl p-2 text-xs ${n.unread ? 'bg-blue-50/70' : 'bg-slate-50/50'
                      }`}
                  >
                    <div className="flex items-center justify-between font-semibold text-slate-800">
                      <span>{n.title}</span>
                      <span className="text-[10px] font-normal text-slate-400">{n.time}</span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-600">{n.desc}</p>
                  </div>
                ))}
              </div>
              {store.activeRole === 'Admin' && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!announcementText.trim()) return;
                    onSendAnnouncement('Institute Announcement', announcementText.trim());
                    setAnnouncementText('');
                  }}
                  className="mt-2.5 flex gap-1.5 border-t border-slate-100 pt-2.5"
                >
                  <input
                    type="text"
                    placeholder="Send reminder to students..."
                    value={announcementText}
                    onChange={(e) => setAnnouncementText(e.target.value)}
                    className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px]"
                  />
                  <button
                    type="submit"
                    className="rounded-lg bg-blue-600 px-2.5 py-1.5 text-white hover:bg-blue-700"
                    title="Send Announcement"
                  >
                    <Send className="h-3.5 w-3.5" />
                  </button>
                </form>
              )}
            </div>
          )}
        </div>

        {/* Messages */}
        <div ref={msgRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setShowMessages((v) => !v);
              setShowNotif(false);
              setShowProfile(false);
            }}
            className="relative rounded-xl p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Messages"
          >
            <MessageSquare className="h-5 w-5" />
            <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
              2
            </span>
          </button>

          {showMessages && (
            <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl z-50">
              <div className="text-xs font-semibold text-slate-800 pb-2 border-b border-slate-100">
                Institute Inbox
              </div>
              <div className="mt-2 space-y-2 text-xs">
                <div className="rounded-lg bg-slate-50 p-2">
                  <div className="font-semibold text-slate-800">Aarav Mehta (Student)</div>
                  <div className="text-[11px] text-slate-500">
                    Sir, aaj ke notes PDF Study Materials me download ho gaye.
                  </div>
                </div>
                <div className="rounded-lg bg-slate-50 p-2">
                  <div className="font-semibold text-slate-800">Priya Desai (Student)</div>
                  <div className="text-[11px] text-slate-500">
                    Sir, sample bill PDF open kar liya hai.
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Profile / Role Switcher */}
        <div ref={profileRef} className="relative pl-1">
          <button
            type="button"
            onClick={() => {
              setShowProfile((v) => !v);
              setShowNotif(false);
              setShowMessages(false);
            }}
            className="flex items-center gap-2.5 rounded-xl py-1 pl-1.5 pr-2 hover:bg-slate-100 transition"
          >
            <div className="hidden sm:block text-right leading-tight">
              <div className="text-xs font-semibold text-slate-800">
                {store.activeUserName || store.activeRole}
              </div>
              <div className="text-[11px] text-slate-500">
                {store.activeRole === 'Admin' ? 'Administrator' : 'Student'}
              </div>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-violet-700 text-xs font-bold text-white ring-2 ring-white shadow-sm">
              {(store.activeUserName || store.activeRole).split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join('') || 'LP'}
            </div>
            <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
          </button>

          {showProfile && (
            <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl z-50">
              <div className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Switch Dashboard Role
              </div>
              {ROLES.map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => {
                    onSwitchRole(role);
                    setShowProfile(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium ${store.activeRole === role
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-700 hover:bg-slate-50'
                    }`}
                >
                  <span>{role} Dashboard</span>
                  {store.activeRole === role && (
                    <span className="h-2 w-2 rounded-full bg-blue-600" />
                  )}
                </button>
              ))}
              {store.activeRole === 'Admin' && (
                <>
                  <div className="my-1.5 border-t border-slate-100" />
                  <button
                    type="button"
                    onClick={() => {
                      onNavigate('users-roles');
                      setShowProfile(false);
                    }}
                    className="flex w-full items-center rounded-lg px-2.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
                  >
                    Users &amp; Roles
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onNavigate('backup-restore');
                      setShowProfile(false);
                    }}
                    className="flex w-full items-center rounded-lg px-2.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
                  >
                    Backup &amp; Restore
                  </button>
                </>
              )}
              <div className="my-1.5 border-t border-slate-100" />
              <button
                type="button"
                onClick={() => {
                  setShowProfile(false);
                  onSignOut();
                }}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out / Switch Login</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
