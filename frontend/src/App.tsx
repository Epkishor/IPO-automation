
import { useEffect, useState, type FormEvent } from "react";
import {
  LayoutDashboard,
  Users,
  TrendingUp,
  ClipboardList,
  Settings,
  Bell,
  Search,
  Plus,
  ArrowUpRight,
  CircleCheck,
  Menu,
  X,
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
  MoreHorizontal,
  CalendarDays,
  Activity,
  Mail,
  UserRound,
} from "lucide-react";
import "./App.css";

type Page = "Dashboard" | "Accounts" | "IPOs" | "Applications" | "Settings";
type AccountStatus = "Active" | "Pending" | "Inactive";
type IPOStatus = "Open" | "Upcoming" | "Closing Soon";
type ApplicationStatus = "Submitted" | "Pending" | "Successful" | "Failed";

type ManagedAccount = {
  id: string;
  name: string;
  email: string;
  status: AccountStatus;
  lastActivity: string;
};

const navigation = [
  { name: "Dashboard" as Page, icon: LayoutDashboard },
  { name: "Accounts" as Page, icon: Users },
  { name: "IPOs" as Page, icon: TrendingUp },
  { name: "Applications" as Page, icon: ClipboardList },
];

const stats = [
  {
    title: "Total Accounts",
    value: "20",
    change: "+2 this month",
    positive: true,
    icon: Users,
    color: "purple",
  },
  {
    title: "Active IPOs",
    value: "04",
    change: "2 closing soon",
    positive: true,
    icon: TrendingUp,
    color: "blue",
  },
  {
    title: "Applications",
    value: "156",
    change: "+12 this week",
    positive: true,
    icon: ClipboardList,
    color: "orange",
  },
  {
    title: "Successful",
    value: "142",
    change: "91% success rate",
    positive: true,
    icon: CircleCheck,
    color: "green",
  },
];

const ipoData: Array<{
  company: string;
  symbol: string;
  units: string;
  opening: string;
  closing: string;
  status: IPOStatus;
}> = [
  {
    company: "Himalayan Hydropower",
    symbol: "HHPL",
    units: "10 Units",
    opening: "Dec 08, 2026",
    closing: "Dec 12, 2026",
    status: "Open",
  },
  {
    company: "Nepal Infrastructure",
    symbol: "NIFRA",
    units: "10 Units",
    opening: "Dec 09, 2026",
    closing: "Dec 14, 2026",
    status: "Upcoming",
  },
  {
    company: "Everest Energy Limited",
    symbol: "EEL",
    units: "10 Units",
    opening: "Dec 02, 2026",
    closing: "Dec 07, 2026",
    status: "Closing Soon",
  },
];

const activityData: Array<{
  name: string;
  id: string;
  company: string;
  date: string;
  status: ApplicationStatus;
}> = [
  {
    name: "Account 01",
    id: "ACC-001",
    company: "Himalayan Hydropower",
    date: "Today, 10:42 AM",
    status: "Submitted",
  },
  {
    name: "Account 05",
    id: "ACC-005",
    company: "Nepal Infrastructure",
    date: "Today, 09:18 AM",
    status: "Pending",
  },
  {
    name: "Account 08",
    id: "ACC-008",
    company: "Everest Energy",
    date: "Yesterday, 03:20 PM",
    status: "Successful",
  },
  {
    name: "Account 12",
    id: "ACC-012",
    company: "Himalayan Hydropower",
    date: "Yesterday, 11:15 AM",
    status: "Failed",
  },
];

const initialAccounts: ManagedAccount[] = [
  { id: "ACC-001", name: "Account 01", email: "account01@example.com", status: "Active", lastActivity: "Today, 10:42 AM" },
  { id: "ACC-002", name: "Account 02", email: "account02@example.com", status: "Active", lastActivity: "Today, 09:18 AM" },
  { id: "ACC-003", name: "Account 03", email: "account03@example.com", status: "Pending", lastActivity: "Yesterday, 03:20 PM" },
  { id: "ACC-004", name: "Account 04", email: "account04@example.com", status: "Active", lastActivity: "Yesterday, 11:15 AM" },
  { id: "ACC-005", name: "Account 05", email: "account05@example.com", status: "Inactive", lastActivity: "Dec 02, 2026" },
  { id: "ACC-006", name: "Account 06", email: "account06@example.com", status: "Pending", lastActivity: "Not yet applied" },
];

function App() {
  const [activePage, setActivePage] = useState<Page>("Dashboard");
  const [now, setNow] = useState(() => new Date());
  const [menuOpen, setMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [search, setSearch] = useState("");
  const [accounts, setAccounts] = useState(initialAccounts);
  const [accountStatusFilter, setAccountStatusFilter] = useState<AccountStatus | "All">("All");
  const [accountDialogOpen, setAccountDialogOpen] = useState(false);
  const [ipoStatusFilter, setIpoStatusFilter] = useState<IPOStatus | "All">("All");
  const [applicationStatusFilter, setApplicationStatusFilter] = useState<ApplicationStatus | "All">("All");
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const dateLabel = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kathmandu",
    month: "long",
    day: "2-digit",
    year: "numeric",
  }).format(now).toUpperCase();
  const liveTime = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kathmandu",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  }).format(now);
  const activeAccountCount = accounts.filter((account) => account.status === "Active").length;
  const pendingAccountCount = accounts.filter((account) => account.status === "Pending").length;
  const inactiveAccountCount = accounts.filter((account) => account.status === "Inactive").length;
  const accountCount = accounts.length;
  const filteredIPOs = ipoData.filter((ipo) => {
    const matchesSearch = `${ipo.company} ${ipo.symbol}`.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = ipoStatusFilter === "All" || ipo.status === ipoStatusFilter;
    return matchesSearch && matchesStatus;
  });
  const filteredApplications = activityData.filter((application) => {
    const matchesSearch = `${application.name} ${application.id} ${application.company}`
      .toLowerCase()
      .includes(search.toLowerCase());
    const matchesStatus =
      applicationStatusFilter === "All" || application.status === applicationStatusFilter;
    return matchesSearch && matchesStatus;
  });

  const filteredAccounts = accounts.filter((account) => {
    const matchesSearch = `${account.name} ${account.id} ${account.email}`
      .toLowerCase()
      .includes(search.toLowerCase());
    const matchesStatus = accountStatusFilter === "All" || account.status === accountStatusFilter;
    return matchesSearch && matchesStatus;
  });

  const openAccountForm = () => {
    setActivePage("Accounts");
    setAccountDialogOpen(true);
    setMenuOpen(false);
  };

  const addAccount = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("accountName") ?? "").trim();
    const email = String(formData.get("accountEmail") ?? "").trim();
    const nextNumber = Math.max(0, ...accounts.map((account) => Number(account.id.slice(4)))) + 1;

    setAccounts((currentAccounts) => [
      ...currentAccounts,
      {
        id: `ACC-${String(nextNumber).padStart(3, "0")}`,
        name,
        email,
        status: "Pending",
        lastActivity: "Not yet applied",
      },
    ]);
    setAccountStatusFilter("All");
    setSearch("");
    setAccountDialogOpen(false);
  };

  const toggleAccountStatus = (accountId: string) => {
    setAccounts((currentAccounts) =>
      currentAccounts.map((account) =>
        account.id === accountId
          ? { ...account, status: account.status === "Active" ? "Inactive" : "Active" }
          : account,
      ),
    );
  };

  const pageDescriptions: Record<Page, string> = {
    Dashboard: "Here's what's happening with your IPO activities.",
    Accounts: "Manage your MeroShare account profiles.",
    IPOs: "Browse IPOs and track their application windows.",
    Applications: "Review recent application records across your accounts.",
    Settings: "Manage your application preferences.",
  };

  return (
    <div className={`app-shell ${sidebarCollapsed ? "sidebar-is-collapsed" : ""}`}>
      <aside
        id="primary-sidebar"
        className={`sidebar ${menuOpen ? "sidebar-open" : ""} ${sidebarCollapsed ? "sidebar-collapsed" : ""}`}
      >
        <div className="brand">
          <div className="brand-icon">I</div>
          <div>
            <h2>IPO<span>Automation</span></h2>
            <small>APPLICATION MANAGER</small>
          </div>
          <button
            type="button"
            className="sidebar-collapse-toggle"
            aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            onClick={() => setSidebarCollapsed((collapsed) => !collapsed)}
          >
            {sidebarCollapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
          </button>
          <button
            type="button"
            className="mobile-close"
            aria-label="Close navigation"
            onClick={() => setMenuOpen(false)}
          >
            <X size={19} />
          </button>
        </div>

        <div className="workspace-label">WORKSPACE</div>

        <nav className="navigation" aria-label="Workspace navigation">
          {navigation.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.name;
            return (
              <button
                type="button"
                key={item.name}
                className={`nav-item ${isActive ? "active" : ""}`}
                aria-label={item.name}
                aria-current={isActive ? "page" : undefined}
                title={item.name}
                onClick={() => {
                  setActivePage(item.name);
                  setMenuOpen(false);
                }}
              >
                <Icon size={19} />
                <span>{item.name}</span>
                {activePage === item.name && <span className="active-dot" />}
              </button>
            );
          })}
        </nav>

        <div className="workspace-label tools-label">PREFERENCES</div>
        <button
          type="button"
          className={`nav-item ${activePage === "Settings" ? "active" : ""}`}
          aria-label="Settings"
          aria-current={activePage === "Settings" ? "page" : undefined}
          title="Settings"
          onClick={() => {
            setActivePage("Settings");
            setMenuOpen(false);
          }}
        >
          <Settings size={19} />
          <span>Settings</span>
        </button>

        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-icon"><Activity size={18} /></div>
            <strong>Everything under control</strong>
            <p>Manage your IPO activities from one place.</p>
          </div>

          <div className="profile">
            <div className="avatar">KP</div>
            <div className="profile-info">
              <strong>My Workspace</strong>
              <small>Administrator</small>
            </div>
            <MoreHorizontal size={20} className="profile-more" />
          </div>
        </div>
      </aside>

      {menuOpen && (
        <button
          type="button"
          className="mobile-overlay"
          aria-label="Close navigation"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb">
            <button
              type="button"
              className="mobile-menu"
              aria-label="Open navigation"
              aria-expanded={menuOpen}
              aria-controls="primary-sidebar"
              onClick={() => setMenuOpen(true)}
            >
              <Menu size={22} />
            </button>
            <span>Workspace</span>
            <ChevronRight size={15} />
            <strong>{activePage}</strong>
          </div>

          <div className="topbar-actions">
            <time className="live-clock" dateTime={now.toISOString()}>
              {liveTime}
            </time>
            <div className="search-box">
              <Search size={17} />
              <input
                placeholder="Search anything..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <kbd>⌘ K</kbd>
            </div>
            <button className="notification-button" aria-label="Notifications">
              <Bell size={19} />
              <span />
            </button>
            <div className="top-avatar">KP</div>
          </div>
        </header>

        <div className="page-container">
          <div className="page-heading">
            <div>
              <div className="date-label">
                <CalendarDays size={14} />
                {dateLabel}
              </div>
              <h1>{activePage === "Dashboard" ? "Dashboard Overview" : activePage}</h1>
              <p>{pageDescriptions[activePage]}</p>
            </div>
            {(activePage === "Dashboard" || activePage === "Accounts") && (
              <button className="primary-button" onClick={openAccountForm}>
                <Plus size={18} />
                Add Account
              </button>
            )}
          </div>

          {activePage === "Dashboard" ? (
            <>
              <section className="stats-grid">
                {stats.map((stat) => {
                  const Icon = stat.icon;
                  return (
                    <div className="stat-card" key={stat.title}>
                      <div className="stat-top">
                        <span>{stat.title}</span>
                        <div className={`stat-icon ${stat.color}`}>
                          <Icon size={20} />
                        </div>
                      </div>
                      <h2>{stat.title === "Total Accounts" ? accountCount : stat.value}</h2>
                      <div className="stat-footer">
                        <span className="trend">
                          <ArrowUpRight size={15} />
                          {stat.change}
                        </span>
                        <span className="stat-period">vs last month</span>
                      </div>
                    </div>
                  );
                })}
              </section>

              <section className="middle-grid">
                <div className="panel ipo-panel">
                  <div className="panel-heading">
                    <div>
                      <h3>IPO Opportunities</h3>
                      <p>Track currently available IPOs</p>
                    </div>
                    <button className="text-button" onClick={() => setActivePage("IPOs")}>
                      View all <ArrowUpRight size={15} />
                    </button>
                  </div>

                  <div className="ipo-list">
                    {ipoData.map((ipo) => (
                      <div className="ipo-row" key={ipo.symbol}>
                        <div className="company-logo">{ipo.symbol.slice(0, 1)}</div>
                        <div className="company-info">
                          <strong>{ipo.company}</strong>
                          <small>{ipo.symbol} · {ipo.units}</small>
                        </div>
                        <div className="ipo-date">
                          <span>Closing date</span>
                          <strong>{ipo.closing}</strong>
                        </div>
                        <span className={`status ${ipo.status.toLowerCase().replace(" ", "-")}`}>
                          {ipo.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="panel account-panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Account Overview</h3>
                      <p>Your account distribution</p>
                    </div>
                    <MoreHorizontal size={20} className="muted-icon" />
                  </div>

                  <div className="account-total">
                    <h2>{accountCount} <small>Accounts</small></h2>
                    <span><ArrowUpRight size={15} /> Active workspace</span>
                  </div>

                  <div className="account-bar">
                    <div
                      className="bar-active"
                      style={{ flex: `${activeAccountCount} 1 0` }}
                    />
                    <div
                      className="bar-pending"
                      style={{ flex: `${pendingAccountCount} 1 0` }}
                    />
                    <div
                      className="bar-inactive"
                      style={{ flex: `${inactiveAccountCount} 1 0` }}
                    />
                  </div>

                  <div className="account-legend">
                    <div><span className="legend-dot active-dot-color" /> Active <strong>{activeAccountCount}</strong></div>
                    <div><span className="legend-dot pending-dot-color" /> Pending <strong>{pendingAccountCount}</strong></div>
                    <div><span className="legend-dot inactive-dot-color" /> Inactive <strong>{inactiveAccountCount}</strong></div>
                  </div>

                  <button className="outline-button" onClick={() => setActivePage("Accounts")}>
                    Manage accounts <ArrowUpRight size={16} />
                  </button>
                </div>
              </section>

              <section className="panel activity-panel">
                <div className="panel-heading">
                  <div>
                    <h3>Recent Applications</h3>
                    <p>Latest activity across your accounts</p>
                  </div>
                  <button className="text-button" onClick={() => setActivePage("Applications")}>
                    View all <ArrowUpRight size={15} />
                  </button>
                </div>

                <div className="table-wrapper">
                  <table>
                    <thead>
                      <tr>
                        <th>ACCOUNT</th>
                        <th>IPO COMPANY</th>
                        <th>DATE</th>
                        <th>STATUS</th>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {activityData
                        .filter((item) =>
                          `${item.name} ${item.company} ${item.id}`
                            .toLowerCase()
                            .includes(search.toLowerCase())
                        )
                        .map((item) => (
                          <tr key={item.id}>
                            <td>
                              <div className="table-account">
                                <div className="small-avatar">{item.name.slice(-2)}</div>
                                <div>
                                  <strong>{item.name}</strong>
                                  <small>{item.id}</small>
                                </div>
                              </div>
                            </td>
                            <td>{item.company}</td>
                            <td className="date-cell">{item.date}</td>
                            <td>
                              <span className={`application-status ${item.status.toLowerCase()}`}>
                                <span />{item.status}
                              </span>
                            </td>
                            <td><button className="row-more" aria-label="More options"><MoreHorizontal size={18} /></button></td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </section>

              <footer className="footer">
                <span>IPO Automation © 2026</span>
                <span>Built for smarter IPO management</span>
              </footer>
            </>
          ) : activePage === "Accounts" ? (
            <>
              <section className="account-summary-grid">
                <div className="account-summary-card">
                  <span>Total accounts</span>
                  <strong>{accounts.length}</strong>
                  <Users size={18} />
                </div>
                <div className="account-summary-card active">
                  <span>Active</span>
                  <strong>{activeAccountCount}</strong>
                  <CircleCheck size={18} />
                </div>
                <div className="account-summary-card pending">
                  <span>Pending setup</span>
                  <strong>{pendingAccountCount}</strong>
                  <Activity size={18} />
                </div>
                <div className="account-summary-card inactive">
                  <span>Inactive</span>
                  <strong>{inactiveAccountCount}</strong>
                  <UserRound size={18} />
                </div>
              </section>

              <section className="panel account-management-panel">
                <div className="account-management-heading">
                  <div>
                    <h3>All accounts</h3>
                    <p>Review and manage your account profiles.</p>
                  </div>
                  <label className="account-filter">
                    <span>Status</span>
                    <select
                      value={accountStatusFilter}
                      onChange={(event) => setAccountStatusFilter(event.target.value as AccountStatus | "All")}
                    >
                      <option value="All">All statuses</option>
                      <option value="Active">Active</option>
                      <option value="Pending">Pending</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </label>
                </div>

                <div className="table-wrapper">
                  <table className="accounts-table">
                    <thead>
                      <tr>
                        <th>ACCOUNT</th>
                        <th>CONTACT EMAIL</th>
                        <th>STATUS</th>
                        <th>LAST ACTIVITY</th>
                        <th>ACTION</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredAccounts.map((account) => (
                        <tr key={account.id}>
                          <td>
                            <div className="table-account">
                              <div className="small-avatar">{account.name.slice(-2)}</div>
                              <div>
                                <strong>{account.name}</strong>
                                <small>{account.id}</small>
                              </div>
                            </div>
                          </td>
                          <td>
                            <span className="account-email"><Mail size={14} />{account.email}</span>
                          </td>
                          <td>
                            <span className={`account-status ${account.status.toLowerCase()}`}>
                              <span />{account.status}
                            </span>
                          </td>
                          <td className="date-cell">{account.lastActivity}</td>
                          <td>
                            <button
                              type="button"
                              className="account-action"
                              onClick={() => toggleAccountStatus(account.id)}
                            >
                              {account.status === "Active" ? "Deactivate" : "Activate"}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {filteredAccounts.length === 0 && (
                    <div className="account-empty-state">
                      <Users size={22} />
                      <strong>No accounts found</strong>
                      <span>Try a different search or status filter.</span>
                    </div>
                  )}
                </div>
              </section>
            </>
          ) : activePage === "IPOs" ? (
            <>
              <section className="ipo-summary-grid">
                <div className="ipo-summary-card">
                  <span>Total listings</span>
                  <strong>{ipoData.length}</strong>
                  <TrendingUp size={18} />
                </div>
                <div className="ipo-summary-card open">
                  <span>Open now</span>
                  <strong>{ipoData.filter((ipo) => ipo.status === "Open").length}</strong>
                  <CircleCheck size={18} />
                </div>
                <div className="ipo-summary-card upcoming">
                  <span>Upcoming</span>
                  <strong>{ipoData.filter((ipo) => ipo.status === "Upcoming").length}</strong>
                  <CalendarDays size={18} />
                </div>
                <div className="ipo-summary-card closing">
                  <span>Closing soon</span>
                  <strong>{ipoData.filter((ipo) => ipo.status === "Closing Soon").length}</strong>
                  <Activity size={18} />
                </div>
              </section>

              <section className="panel ipo-management-panel">
                <div className="ipo-management-heading">
                  <div>
                    <h3>IPO listings</h3>
                    <p>Application dates and issue details at a glance.</p>
                  </div>
                  <label className="ipo-filter">
                    <span>Status</span>
                    <select
                      value={ipoStatusFilter}
                      onChange={(event) => setIpoStatusFilter(event.target.value as IPOStatus | "All")}
                    >
                      <option value="All">All statuses</option>
                      <option value="Open">Open</option>
                      <option value="Upcoming">Upcoming</option>
                      <option value="Closing Soon">Closing soon</option>
                    </select>
                  </label>
                </div>

                <div className="table-wrapper">
                  <table className="ipo-listing-table">
                    <thead>
                      <tr>
                        <th>IPO COMPANY</th>
                        <th>SYMBOL</th>
                        <th>APPLICATION WINDOW</th>
                        <th>ISSUE SIZE</th>
                        <th>STATUS</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredIPOs.map((ipo) => (
                        <tr key={ipo.symbol}>
                          <td>
                            <div className="ipo-company-cell">
                              <div className="company-logo">{ipo.symbol.slice(0, 1)}</div>
                              <strong>{ipo.company}</strong>
                            </div>
                          </td>
                          <td><span className="ipo-symbol">{ipo.symbol}</span></td>
                          <td>
                            <div className="ipo-window">
                              <span><small>Opens</small>{ipo.opening}</span>
                              <span><small>Closes</small>{ipo.closing}</span>
                            </div>
                          </td>
                          <td className="ipo-units">{ipo.units}</td>
                          <td>
                            <span className={`status ${ipo.status.toLowerCase().replace(" ", "-")}`}>
                              {ipo.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {filteredIPOs.length === 0 && (
                    <div className="account-empty-state">
                      <TrendingUp size={22} />
                      <strong>No IPOs found</strong>
                      <span>Try a different search or status filter.</span>
                    </div>
                  )}
                </div>
              </section>
            </>
          ) : activePage === "Applications" ? (
            <>
              <section className="application-summary-grid">
                <div className="application-summary-card">
                  <span>Recent records</span>
                  <strong>{activityData.length}</strong>
                  <ClipboardList size={18} />
                </div>
                <div className="application-summary-card successful">
                  <span>Successful</span>
                  <strong>{activityData.filter((application) => application.status === "Successful").length}</strong>
                  <CircleCheck size={18} />
                </div>
                <div className="application-summary-card submitted">
                  <span>Submitted</span>
                  <strong>{activityData.filter((application) => application.status === "Submitted").length}</strong>
                  <Activity size={18} />
                </div>
                <div className="application-summary-card attention">
                  <span>Needs attention</span>
                  <strong>
                    {activityData.filter((application) =>
                      application.status === "Pending" || application.status === "Failed",
                    ).length}
                  </strong>
                  <TrendingUp size={18} />
                </div>
              </section>

              <section className="panel application-history-panel">
                <div className="application-history-heading">
                  <div>
                    <h3>Application history</h3>
                    <p>Review the latest application activity for your accounts.</p>
                  </div>
                  <label className="application-filter">
                    <span>Status</span>
                    <select
                      value={applicationStatusFilter}
                      onChange={(event) =>
                        setApplicationStatusFilter(event.target.value as ApplicationStatus | "All")
                      }
                    >
                      <option value="All">All statuses</option>
                      <option value="Submitted">Submitted</option>
                      <option value="Pending">Pending</option>
                      <option value="Successful">Successful</option>
                      <option value="Failed">Failed</option>
                    </select>
                  </label>
                </div>

                <div className="table-wrapper">
                  <table className="application-history-table">
                    <thead>
                      <tr>
                        <th>ACCOUNT</th>
                        <th>IPO COMPANY</th>
                        <th>APPLICATION DATE</th>
                        <th>STATUS</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredApplications.map((application) => (
                        <tr key={application.id}>
                          <td>
                            <div className="table-account">
                              <div className="small-avatar">{application.name.slice(-2)}</div>
                              <div>
                                <strong>{application.name}</strong>
                                <small>{application.id}</small>
                              </div>
                            </div>
                          </td>
                          <td>{application.company}</td>
                          <td className="date-cell">{application.date}</td>
                          <td>
                            <span className={`application-status ${application.status.toLowerCase()}`}>
                              <span />{application.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {filteredApplications.length === 0 && (
                    <div className="account-empty-state">
                      <ClipboardList size={22} />
                      <strong>No applications found</strong>
                      <span>Try a different search or status filter.</span>
                    </div>
                  )}
                </div>
              </section>
            </>
          ) : (
            <section className="panel placeholder-panel">
              <div className="placeholder-icon">
                <Settings size={28} />
              </div>
              <h2>{activePage} Management</h2>
              <p>This section will be developed in the next phase.</p>
              <button className="primary-button" onClick={() => setActivePage("Dashboard")}>
                Return to Dashboard
              </button>
            </section>
          )}
        </div>
      </main>

      {accountDialogOpen && (
        <div
          className="account-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setAccountDialogOpen(false);
          }}
        >
          <section
            className="account-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="account-dialog-title"
          >
            <div className="account-modal-heading">
              <div>
                <h2 id="account-dialog-title">Add account</h2>
                <p>Add a profile to your IPO workspace.</p>
              </div>
              <button
                type="button"
                className="account-modal-close"
                aria-label="Close dialog"
                onClick={() => setAccountDialogOpen(false)}
              >
                <X size={18} />
              </button>
            </div>
            <form className="account-form" onSubmit={addAccount}>
              <label htmlFor="account-name">Account name</label>
              <input
                id="account-name"
                name="accountName"
                placeholder="e.g. Personal account"
                maxLength={60}
                pattern=".*\S.*"
                required
                autoFocus
              />
              <label htmlFor="account-email">Contact email</label>
              <input
                id="account-email"
                name="accountEmail"
                type="email"
                placeholder="name@example.com"
                maxLength={254}
                required
              />
              <p className="account-security-note">
                For your safety, this form does not ask for account passwords or PINs.
              </p>
              <div className="account-form-actions">
                <button
                  type="button"
                  className="outline-button"
                  onClick={() => setAccountDialogOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="primary-button">
                  Add account
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}

export default App;
