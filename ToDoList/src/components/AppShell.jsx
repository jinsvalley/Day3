import { useState } from 'react';
import {
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Clock3,
  Command,
  LayoutGrid,
  ListTodo,
  Plus,
  Search,
  Settings2,
  Sparkles,
  Sun,
} from 'lucide-react';
import { CalendarPanel } from './CalendarPanel.jsx';
import { TaskPanel } from './TaskPanel.jsx';
import { useAppStore } from '../store/useAppStore.js';

const sections = [
  { label: 'Today', icon: Sun, count: '4' },
  { label: 'Upcoming', icon: CalendarDays },
  { label: 'Tasks', icon: ListTodo, count: '8' },
];

export function AppShell() {
  const activeSection = useAppStore((state) => state.activeSection);
  const setActiveSection = useAppStore((state) => state.setActiveSection);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="app-frame">
      <aside className={`sidebar ${sidebarOpen ? 'sidebar-open' : ''}`}>
        <div className="brand-row">
          <div className="brand-mark"><Check size={17} strokeWidth={2.8} /></div>
          <span className="brand-name">daylight</span>
          <button className="icon-button mobile-close" onClick={() => setSidebarOpen(false)} aria-label="Close menu">
            <ChevronLeft size={18} />
          </button>
        </div>

        <button className="workspace-switcher">
          <span className="avatar">A</span>
          <span className="workspace-copy"><strong>My workspace</strong><small>Personal space</small></span>
          <ChevronDown size={15} className="muted-icon" />
        </button>

        <button className="search-button">
          <Search size={16} /><span>Search anything</span><kbd><Command size={11} /> K</kbd>
        </button>

        <div className="nav-label">WORKSPACE</div>
        <nav className="primary-nav" aria-label="Main navigation">
          {sections.map(({ label, icon: Icon, count }) => (
            <button
              className={`nav-item ${activeSection === label ? 'nav-item-active' : ''}`}
              key={label}
              onClick={() => { setActiveSection(label); setSidebarOpen(false); }}
            >
              <Icon size={17} strokeWidth={1.8} />
              <span>{label}</span>
              {count && <span className="nav-count">{count}</span>}
            </button>
          ))}
        </nav>

        <div className="calendar-label-row">
          <div className="nav-label">MY CALENDARS</div>
          <button className="tiny-icon-button" aria-label="Add calendar"><Plus size={15} /></button>
        </div>
        <div className="calendar-list">
          <button className="calendar-choice"><span className="calendar-dot dot-lilac" />Personal<span className="calendar-menu">···</span></button>
          <button className="calendar-choice"><span className="calendar-dot dot-mint" />Work<span className="calendar-menu">···</span></button>
          <button className="calendar-choice"><span className="calendar-dot dot-peach" />Family<span className="calendar-menu">···</span></button>
        </div>

        <div className="sidebar-bottom">
          <div className="upgrade-card">
            <div className="upgrade-icon"><Sparkles size={16} /></div>
            <strong>A little more focus</strong>
            <p>Your plans, thoughtfully brought together.</p>
            <span className="preview-pill">EARLY PREVIEW</span>
          </div>
          <button className="bottom-link"><CircleHelp size={16} />Help & feedback</button>
          <button className="bottom-link"><Settings2 size={16} />Preferences</button>
          <div className="profile-row"><span className="avatar avatar-small">A</span><span><strong>Alex Morgan</strong><small>Local preview</small></span><ChevronDown size={14} /></div>
        </div>
      </aside>
      {sidebarOpen && <button className="sidebar-scrim" onClick={() => setSidebarOpen(false)} aria-label="Close navigation" />}

      <main className="main-content">
        <header className="topbar">
          <button className="mobile-menu icon-button" onClick={() => setSidebarOpen(true)} aria-label="Open menu">
            <LayoutGrid size={18} />
          </button>
          <div className="breadcrumbs"><span>{activeSection === 'Today' ? 'My workspace' : activeSection}</span><ChevronRight size={14} /><strong>{activeSection}</strong></div>
          <div className="topbar-actions">
            <span className="today-date"><span className="status-dot" />Saturday, December 19</span>
            <button className="icon-button" aria-label="View options"><Settings2 size={17} /></button>
            <button className="new-button"><Plus size={16} />New task</button>
          </div>
        </header>

        <div className="page-scroll">
          <section className="welcome-row">
            <div>
              <div className="eyebrow">YOUR SATURDAY, AT A GLANCE</div>
              <h1>A good day to make space.</h1>
              <p className="welcome-subtitle">A little structure, a lot of room to breathe.</p>
            </div>
            <button className="date-nav"><ChevronLeft size={16} /><span>Today</span><ChevronRight size={16} /></button>
          </section>

          <div className="overview-grid">
            <section className="panel tasks-panel">
              <div className="panel-heading">
                <div><div className="panel-kicker"><ListTodo size={15} />YOUR TASKS</div><h2>A few things to do</h2></div>
                <button className="subtle-link">View all <ChevronRight size={14} /></button>
              </div>
              <TaskPanel />
            </section>

            <section className="panel focus-panel">
              <div className="focus-topline"><span className="focus-icon"><Clock3 size={16} /></span><span>UP NEXT</span><span className="live-dot" /></div>
              <div className="focus-event-time">12:30 <span>PM</span></div>
              <h2>Lunch with Mina</h2>
              <p>Personal <span className="event-separator">·</span> 1 hour</p>
              <div className="focus-progress"><span /></div>
              <div className="focus-footer"><span>Coming up in 25 min</span><button aria-label="More event options">···</button></div>
            </section>
          </div>

          <section className="panel calendar-panel">
            <div className="panel-heading calendar-heading">
              <div><div className="panel-kicker"><CalendarDays size={15} />YOUR SCHEDULE</div><h2>Find your rhythm</h2></div>
              <div className="calendar-heading-actions"><span className="demo-label">SAMPLE SCHEDULE</span><button className="subtle-link">Open calendar <ChevronRight size={14} /></button></div>
            </div>
            <CalendarPanel />
          </section>

          <footer className="page-footer"><span>Made for a more intentional day.</span><span>Private by design <span className="footer-sparkle">✳</span></span></footer>
        </div>
      </main>
    </div>
  );
}
