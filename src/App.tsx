import { useState, useEffect, useCallback } from 'react';
import { Square } from 'lucide-react';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import AuthLoginView from './components/AuthLoginModal';
import DashboardView from './components/DashboardView';
import { StudentDashboardView } from './components/RoleDashboards';
import {
  LiveClassesView,
  StudyMaterialsView,
  VideoLecturesView,
} from './components/LmsModules';
import { StudentsView } from './components/LmsAssessments';
import {
  UsersRolesView,
  SettingsView,
  BackupRestoreView,
} from './components/SettingsModules';
import {
  NotificationsView,
  ProfileView,
  AccessDeniedView,
} from './components/RoleExtraViews';
import {
  PdfPreviewModal,
  SampleDocumentModal,
  VideoPlayerModal,
  ZoomJoinModal,
  HelpModal,
} from './components/Modals';
import { useLectureRecorder } from './hooks/useLectureRecorder';
import {
  loadStore,
  saveStore,
  resetStore,
  loadEnvMode,
  makeNotification,
} from './store/erpStore';
import {
  canAccessTab,
  parseHashTab,
  setHashTab,
  getScopedStoreView,
} from './store/rbacGuard';
import type {
  EnvironmentMode,
  ErpLmsStore,
  LiveClassSession,
  NavTabId,
  PortalUser,
  SampleDocumentExercise,
  StudyMaterial,
  UserRole,
  VideoLecture,
} from './types/erp';

const PAGE_TITLES: Record<NavTabId, string> = {
  dashboard: 'Dashboard',
  'live-classes': 'Zoom & Live Meetings',
  'video-lectures': 'Video Lectures',
  'study-materials': 'Study Materials',
  students: 'Students',
  notifications: 'Notifications',
  profile: 'My Profile',
  'users-roles': 'Users & Roles',
  settings: 'Settings',
  'backup-restore': 'Backup & Restore',
};

export default function App() {
  const [envMode] = useState<EnvironmentMode>(() => loadEnvMode());
  const [store, setStore] = useState<ErpLmsStore>(() => loadStore(loadEnvMode()));
  const [activeTab, setActiveTab] = useState<NavTabId>(() => parseHashTab());
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const [selectedMaterial, setSelectedMaterial] = useState<StudyMaterial | null>(null);
  const [selectedSampleDoc, setSelectedSampleDoc] = useState<SampleDocumentExercise | null>(null);
  const [selectedVideo, setSelectedVideo] = useState<VideoLecture | null>(null);
  const [selectedZoomClass, setSelectedZoomClass] = useState<LiveClassSession | null>(null);
  const [helpOpen, setHelpOpen] = useState(false);

  useEffect(() => {
    saveStore(store, envMode);
  }, [store, envMode]);

  useEffect(() => {
    setHashTab(activeTab);
  }, [activeTab]);

  useEffect(() => {
    const onHashChange = () => {
      setActiveTab(parseHashTab());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateTo = useCallback((tab: NavTabId) => {
    setActiveTab(tab);
    setHashTab(tab);
  }, []);

  const updateStore = useCallback(
    (updater: ErpLmsStore | ((prev: ErpLmsStore) => ErpLmsStore)) => {
      setStore((prev) => (typeof updater === 'function' ? updater(prev) : updater));
    },
    []
  );

  const recorder = useLectureRecorder(updateStore, store.activeUserName || 'Admin');

  const handleSwitchRole = (role: UserRole) => {
    const matchedUser = store.users.find((u) => u.role === role);
    updateStore((prev) => ({
      ...prev,
      activeRole: role,
      activeUserName: matchedUser?.name || role,
      activeUserEmail: matchedUser?.email || prev.activeUserEmail,
    }));
    navigateTo('dashboard');
  };

  const handleLogin = (user: PortalUser) => {
    updateStore((prev) => ({
      ...prev,
      isAuthenticated: true,
      activeRole: user.role,
      activeUserName: user.name,
      activeUserEmail: user.email,
      users: prev.users.map((u) =>
        u.id === user.id ? { ...u, lastLogin: 'Just now' } : u
      ),
    }));
    navigateTo('dashboard');
  };

  const handleToggleVideoWatched = (videoId: string) => {
    updateStore((prev) => ({
      ...prev,
      videoLectures: prev.videoLectures.map((v) =>
        v.id === videoId ? { ...v, watched: !v.watched } : v
      ),
    }));
    setSelectedVideo((prev) =>
      prev && prev.id === videoId ? { ...prev, watched: !prev.watched } : prev
    );
  };

  const handleToggleSidebar = () => {
    if (window.innerWidth < 1024) {
      setMobileOpen((v) => !v);
    } else {
      setSidebarCollapsed((v) => !v);
    }
  };

  if (!store.isAuthenticated) {
    return <AuthLoginView users={store.users} onLogin={handleLogin} />;
  }

  const scopedStore = getScopedStoreView(store);

  const renderDashboardByRole = () => {
    if (store.activeRole === 'Student') {
      return (
        <StudentDashboardView
          store={scopedStore}
          onNavigate={navigateTo}
          onSelectMaterial={setSelectedMaterial}
          onSelectSampleDoc={setSelectedSampleDoc}
          onSelectVideo={setSelectedVideo}
          onJoinZoom={setSelectedZoomClass}
        />
      );
    }
    return (
      <DashboardView
        store={store}
        envMode={envMode}
        onNavigate={navigateTo}
        onSelectMaterial={setSelectedMaterial}
        onSelectSampleDoc={setSelectedSampleDoc}
        onSelectVideo={setSelectedVideo}
        onJoinZoom={setSelectedZoomClass}
        isRecording={recorder.isRecording}
        elapsedFormatted={recorder.elapsedFormatted}
        onStartQuickRecord={() =>
          recorder.startRecording('Live Practical Lecture', 'Taught Notes')
        }
        onStopQuickRecord={recorder.stopRecording}
      />
    );
  };

  const renderContent = () => {
    if (!canAccessTab(store.activeRole, activeTab)) {
      return (
        <AccessDeniedView
          role={store.activeRole}
          attemptedTab={activeTab}
          onBack={() => navigateTo('dashboard')}
        />
      );
    }

    switch (activeTab) {
      case 'dashboard':
        return renderDashboardByRole();
      case 'live-classes':
        return (
          <LiveClassesView
            store={scopedStore}
            updateStore={updateStore}
            onJoinZoom={setSelectedZoomClass}
            isRecording={recorder.isRecording}
            elapsedFormatted={recorder.elapsedFormatted}
            recorderError={recorder.recorderError}
            onStartRecording={recorder.startRecording}
            onStopRecording={recorder.stopRecording}
          />
        );
      case 'study-materials':
        return (
          <StudyMaterialsView
            store={scopedStore}
            updateStore={updateStore}
            onSelectMaterial={setSelectedMaterial}
            onSelectSampleDoc={setSelectedSampleDoc}
          />
        );
      case 'video-lectures':
        return (
          <VideoLecturesView
            store={scopedStore}
            updateStore={updateStore}
            onSelectVideo={setSelectedVideo}
          />
        );
      case 'students':
        return <StudentsView store={scopedStore} updateStore={updateStore} />;
      case 'notifications':
        return (
          <NotificationsView
            store={store}
            onMarkAllRead={() =>
              updateStore((prev) => ({
                ...prev,
                notifications: prev.notifications.map((n) => ({ ...n, unread: false })),
              }))
            }
          />
        );
      case 'profile':
        return <ProfileView store={store} updateStore={updateStore} />;
      case 'users-roles':
        return (
          <UsersRolesView
            store={store}
            updateStore={updateStore}
            onSwitchRole={handleSwitchRole}
          />
        );
      case 'settings':
        return <SettingsView store={store} updateStore={updateStore} />;
      case 'backup-restore':
        return (
          <BackupRestoreView
            store={store}
            onRestoreData={(data) => setStore({ ...loadStore(envMode), ...data })}
            onResetDemo={() => setStore(resetStore(envMode))}
          />
        );
      default:
        return renderDashboardByRole();
    }
  };

  return (
    <div className="flex min-h-screen text-slate-800">
      <div className="aurora-bg" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <Sidebar
        activeTab={activeTab}
        onSelectTab={navigateTo}
        collapsed={sidebarCollapsed}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        activeRole={store.activeRole}
        activeUserName={store.activeUserName}
        onOpenHelp={() => setHelpOpen(true)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          onToggleSidebar={handleToggleSidebar}
          store={store}
          onNavigate={navigateTo}
          onSwitchRole={handleSwitchRole}
          onMarkAllRead={() =>
            updateStore((prev) => ({
              ...prev,
              notifications: prev.notifications.map((n) => ({ ...n, unread: false })),
            }))
          }
          onSendAnnouncement={(title, desc) =>
            updateStore((prev) => ({
              ...prev,
              notifications: [makeNotification(title, desc, 'System'), ...prev.notifications],
            }))
          }
          onSignOut={() => updateStore((prev) => ({ ...prev, isAuthenticated: false }))}
          pageTitle={PAGE_TITLES[activeTab]}
        />

        {recorder.isRecording && (
          <div className="bg-rose-600 px-4 sm:px-6 py-2 text-xs text-white flex flex-wrap items-center justify-between gap-2 shadow-sm">
            <span className="inline-flex items-center gap-2 font-semibold">
              <span className="h-2.5 w-2.5 rounded-full bg-white animate-ping" />
              Recording &ldquo;{recorder.recordingTitle}&rdquo; • {recorder.elapsedFormatted} — will auto-save to Dashboard &amp; Video Lectures on stop
            </span>
            <button
              type="button"
              onClick={recorder.stopRecording}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1 text-[11px] font-bold text-rose-700 hover:bg-rose-50"
            >
              <Square className="h-3 w-3 fill-rose-700" /> Stop &amp; Auto-Save
            </button>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div key={activeTab} data-tab={activeTab} className="page-shell mx-auto w-full max-w-[1440px]">
            {renderContent()}
          </div>
        </main>

        <footer className="border-t border-slate-200/70 bg-white/60 px-6 py-4 text-xs text-slate-400 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>&copy; {new Date().getFullYear()} Learn &amp; Practice. All rights reserved.</span>
          <span>37 years of practical accounting excellence</span>
        </footer>
      </div>

      <PdfPreviewModal
        material={selectedMaterial}
        onClose={() => setSelectedMaterial(null)}
      />
      <SampleDocumentModal
        doc={selectedSampleDoc}
        onClose={() => setSelectedSampleDoc(null)}
      />
      <VideoPlayerModal
        video={selectedVideo}
        onClose={() => setSelectedVideo(null)}
        onToggleWatched={handleToggleVideoWatched}
      />
      <ZoomJoinModal
        liveClass={selectedZoomClass}
        onClose={() => setSelectedZoomClass(null)}
        canRecord={store.activeRole === 'Admin'}
        isRecording={recorder.isRecording}
        elapsedFormatted={recorder.elapsedFormatted}
        onStartRecording={recorder.startRecording}
        onStopRecording={recorder.stopRecording}
      />
      <HelpModal isOpen={helpOpen} onClose={() => setHelpOpen(false)} />
    </div>
  );
}
