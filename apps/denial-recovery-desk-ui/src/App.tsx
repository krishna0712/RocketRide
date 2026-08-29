import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  QueryClient,
  QueryClientProvider,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  HashRouter,
  NavLink,
  Navigate,
  Route,
  Routes,
  useNavigate,
} from "react-router-dom";
import { useVirtualizer } from "@tanstack/react-virtual";
import { AnimatePresence, motion } from "framer-motion";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AlertTriangle,
  BarChart3,
  Bell,
  BookOpen,
  Check,
  ChevronRight,
  ClipboardCheck,
  FileSearch,
  Gauge,
  LayoutDashboard,
  Library,
  LogOut,
  Moon,
  Play,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Sun,
  Upload,
  Users,
  X,
  Zap,
  FileText,
  Trash2,
} from "lucide-react";
import { AppLayout } from "shell";
import { Toaster, toast } from "sonner";
import {
  service,
  isDemo,
  type Appeal,
  type Claim,
  type Source,
  type UserRole,
} from "./services";
import { policyLibrary } from "./data/policyLibrary";
import { useDeskStore } from "./store";
import "./styles.css";
const queryClient = new QueryClient(),
  money = (n: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(n);
const enter = {
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.45, ease: [0.22, 0.8, 0.35, 1] as const },
};
const nav = [
  ["/dashboard", "Home", LayoutDashboard],
  ["/queue", "Claims", Gauge],
  ["/evidence", "Upload & Evidence", Library],
  ["/appeals", "Appeals", ClipboardCheck],
  ["/pipeline", "Pipeline", Zap],
  ["/analytics", "Analytics", BarChart3],
  ["/settings", "Settings", Settings],
] as const;
const reviewerNav = [
  ["/review", "Review Queue", ShieldCheck],
  ["/evidence", "Evidence Library", Library],
  ["/analytics", "Decision Analytics", BarChart3],
  ["/settings", "Settings", Settings],
] as const;
function Button({
  children,
  onClick,
  kind = "",
  disabled = false,
  title,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  kind?: string;
  disabled?: boolean;
  title?: string;
}) {
  return (
    <button
      title={title}
      className={`btn ${kind}`}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
}
function Badge({
  children,
  tone = "",
}: {
  children: React.ReactNode;
  tone?: string;
}) {
  return <span className={`badge ${tone}`}>{children}</span>;
}
function Card({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.section {...enter} className={`card ${className}`}>
      {children}
    </motion.section>
  );
}
function Heading({
  title,
  sub,
  action,
}: {
  title: string;
  sub: string;
  action?: React.ReactNode;
}) {
  return (
    <header className="pagehead">
      <div>
        <h1>{title}</h1>
        <p>{sub}</p>
      </div>
      {action}
    </header>
  );
}
function Score({ value }: { value: number }) {
  return (
    <div
      className="score"
      style={{ "--score": `${value * 3.6}deg` } as React.CSSProperties}
    >
      <div>
        <b>{value}</b>
        <small>Recovery Score</small>
      </div>
    </div>
  );
}
function useWorkspace() {
  const user = useDeskStore((state) => state.user);
  return useQuery({
    queryKey: ["workspace", user?.userId, user?.employeeId],
    queryFn: () => {
      if (!user) throw new Error("Sign in to access a workspace.");
      return service.getWorkspace(user);
    },
    enabled: Boolean(user),
  });
}
function Login() {
  const setUser = useDeskStore((s) => s.setUser),
    go = useNavigate(),
    [mode, setMode] = useState<"login" | "signup">("login"),
    [role, setRole] = useState<UserRole>("user"),
    [name, setName] = useState("Alex Morgan"),
    [email, setEmail] = useState("jordan@meridian.demo"),
    [password, setPassword] = useState("recover2026"),
    [employeeId, setEmployeeId] = useState("EMP-0204");
  const authenticate = useMutation({
    mutationFn: () =>
      mode === "login"
        ? service.login(email, password, role, employeeId)
        : service.signup(name, email, password, role, employeeId),
    onSuccess: (u) => {
      setUser(u);
      toast.success(`Signed in · ${u.employeeId || u.userId}`);
      go(u.role === "employee" ? "/review" : "/dashboard");
    },
    onError: (e) => toast.error(e.message),
  });
  return (
    <div className="auth">
      <div className="auth-story">
        <Logo large />
        <h1>
          Turn Denials Into
          <br />
          <span>Recoverable Revenue.</span>
        </h1>
        <p>
          Understand denials, retrieve grounded evidence, and move supported
          recovery opportunities through human review.
        </p>
        <div className="story-chain">
          <span>DENIAL</span>
          <i />
          <span>EVIDENCE</span>
          <i />
          <span>RECOVERY</span>
        </div>
      </div>
      <form
        className="auth-card"
        onSubmit={(e) => {
          e.preventDefault();
          authenticate.mutate();
        }}
      >
        <Badge tone="violet">ROCKETRIDE ORCHESTRATED</Badge>
        <div className="auth-tabs">
          <button
            type="button"
            className={mode === "login" ? "active" : ""}
            onClick={() => setMode("login")}
          >
            Sign in
          </button>
          <button
            type="button"
            className={mode === "signup" ? "active" : ""}
            onClick={() => setMode("signup")}
          >
            Create account
          </button>
        </div>
        <h2>{mode === "login" ? "Welcome back" : "Create your account"}</h2>
        <p>Choose the workspace that matches your responsibility.</p>
        <div className="role-picker">
          <button
            type="button"
            className={role === "user" ? "active" : ""}
            onClick={() => {
              setRole("user");
              setEmail("jordan@meridian.demo");
            }}
          >
            <FileSearch />
            <span>
              <b>User</b>
              <small>View and appeal claims registered to your user ID</small>
            </span>
          </button>
          <button
            type="button"
            className={role === "employee" ? "active" : ""}
            onClick={() => {
              setRole("employee");
              setEmail("reviewer@meridian.demo");
            }}
          >
            <ShieldCheck />
            <span>
              <b>Employee</b>
              <small>Verify evidence and approve or reject appeals</small>
            </span>
          </button>
        </div>
        {role === "employee" && mode === "signup" && (
          <div className="reviewer-access-note">
            <ShieldCheck />
            Employee access requires organization approval in live deployments.
          </div>
        )}
        {role === "employee" && (
          <label>
            Employee ID
            <input
              value={employeeId}
              onChange={(event) => setEmployeeId(event.target.value)}
              required
            />
          </label>
        )}
        {mode === "signup" && (
          <label>
            Full name
            <input value={name} onChange={(e) => setName(e.target.value)} />
          </label>
        )}
        <label>
          Work email
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            type="email"
          />
        </label>
        <label>
          Password
          <input
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            type="password"
          />
        </label>
        <Button kind="primary" disabled={authenticate.isPending}>
          {authenticate.isPending
            ? "Verifying…"
            : mode === "login"
              ? `Sign in as ${role}`
              : "Create account"}
        </Button>
        <button type="button" className="sso">
          Continue with SSO
        </button>
        <small>
          {isDemo
            ? "Demo credentials are prefilled."
            : "Authentication is handled by your configured provider."}
        </small>
      </form>
    </div>
  );
}
function Logo({ large = false }: { large?: boolean }) {
  return (
    <div className={`brand ${large ? "large" : ""}`}>
      <span>
        <Check />
        <Zap />
      </span>
      {!large && <b>Denial Recovery Desk</b>}
    </div>
  );
}
function Shell() {
  const [dark, setDark] = useState(false),
    [palette, setPalette] = useState(false),
    [notifs, setNotifs] = useState(false),
    user = useDeskStore((s) => s.user),
    setUser = useDeskStore((s) => s.setUser),
    { data } = useWorkspace(),
    go = useNavigate();
  const activeNav = user?.role === "employee" ? reviewerNav : nav;
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
  }, [dark]);
  useEffect(() => {
    const fn = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setPalette(true);
      }
    };
    addEventListener("keydown", fn);
    return () => removeEventListener("keydown", fn);
  }, []);
  if (!user) return <Navigate to="/login" />;
  return (
    <div className="app-shell">
      <aside>
        <Logo />
        <nav>
          {activeNav.map(([to, label, Icon]) => (
            <NavLink key={to} to={to}>
              <Icon />
              {label}
              {(label === "Appeals" || label === "Review Queue") && (
                <em>
                  {data?.appeals.filter((a) => a.status === "Human Review")
                    .length || 0}
                </em>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="pipeline-status">
          <i />
          RocketRide connected
          <small>{isDemo ? "Demo event stream" : "Live orchestration"}</small>
        </div>
      </aside>
      <main>
        <div className="topbar">
          <button className="global-search" onClick={() => setPalette(true)}>
            <Search />
            Search claims, policies, evidence…<kbd>⌘ K</kbd>
          </button>
          <Button
            kind="icon"
            title="Toggle theme"
            onClick={() => setDark(!dark)}
          >
            {dark ? <Sun /> : <Moon />}
          </Button>
          <Button
            kind="icon notify"
            title="Notifications"
            onClick={() => setNotifs(!notifs)}
          >
            <Bell />
            {data?.notifications.some((n) => n.unread) && <i />}
          </Button>
          <div className="user">
            <span>JB</span>
            <div>
              <b>{user.name}</b>
              <small>
                {user.role === "employee" ? "Employee" : "User"} ·{" "}
                {user.employeeId || user.userId}
              </small>
            </div>
          </div>
          <Button kind="icon" title="Sign out" onClick={() => setUser(null)}>
            <LogOut />
          </Button>
        </div>
        <div className="content">
          <Routes>
            <Route
              path="/review"
              element={
                user.role === "employee" ? (
                  <ReviewerWorkspace />
                ) : (
                  <Navigate to="/dashboard" />
                )
              }
            />
            <Route
              path="/dashboard"
              element={
                user.role === "user" ? <Dashboard /> : <Navigate to="/review" />
              }
            />
            <Route
              path="/queue"
              element={
                user.role === "user" ? <Queue /> : <Navigate to="/review" />
              }
            />
            <Route
              path="/claim/:id"
              element={
                user.role === "user" ? (
                  <ClaimDetail />
                ) : (
                  <Navigate to="/review" />
                )
              }
            />
            <Route path="/evidence" element={<Evidence />} />
            <Route path="/cases" element={<Cases />} />
            <Route path="/appeals" element={<Appeals />} />
            <Route path="/pipeline" element={<Pipeline />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route
              path="*"
              element={
                <Navigate
                  to={user.role === "employee" ? "/review" : "/dashboard"}
                />
              }
            />
          </Routes>
        </div>
      </main>
      <AnimatePresence>
        {palette && (
          <Overlay close={() => setPalette(false)}>
            <div className="palette">
              <Search />
              <input autoFocus placeholder="Search the recovery workspace" />
              <div>
                {activeNav.slice(0, 6).map(([to, label, Icon]) => (
                  <button
                    onClick={() => {
                      go(to);
                      setPalette(false);
                    }}
                    key={to}
                  >
                    <Icon />
                    {label}
                    <ChevronRight />
                  </button>
                ))}
              </div>
            </div>
          </Overlay>
        )}
        {notifs && (
          <div className="notif-panel">
            <div>
              <b>Notifications</b>
              <button onClick={() => setNotifs(false)}>
                <X />
              </button>
            </div>
            {data?.notifications.map((n) => (
              <article key={n.id}>
                <i className={n.unread ? "unread" : ""} />
                <span>
                  <b>{n.title}</b>
                  <small>{n.detail}</small>
                </span>
              </article>
            ))}
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
function Overlay({
  children,
  close,
}: {
  children: React.ReactNode;
  close: () => void;
}) {
  return (
    <motion.div
      className="overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onMouseDown={close}
    >
      <motion.div
        initial={{ scale: 0.98, y: -8 }}
        animate={{ scale: 1, y: 0 }}
        onMouseDown={(e) => e.stopPropagation()}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}
function PanelTitle({ t, s }: { t: string; s: string }) {
  return (
    <div className="panel-title">
      <div>
        <h2>{t}</h2>
        <p>{s}</p>
      </div>
    </div>
  );
}
function Loading() {
  return (
    <div className="loading">
      <Sparkles />
      <b>Preparing recovery intelligence…</b>
      <span />
    </div>
  );
}
function Dashboard() {
  const { data } = useWorkspace(),
    go = useNavigate();
  if (!data) return <Loading />;
  const kpis = [
      ["Denied Claims", data.claims.length, "Active inventory"],
      ["Potential Recovery", "$384K", "Across open denials"],
      ["Recovered Revenue", "$217K", "+14.2% this month"],
      ["Recovery Rate", "56.5%", "+3.1 points"],
      [
        "High Priority",
        data.claims.filter((c) => c.priority === "High").length,
        "Action recommended",
      ],
      [
        "Human Review",
        data.claims.filter((c) => c.status === "Human Review").length,
        "Awaiting decision",
      ],
    ],
    trend = [
      { m: "Mar", potential: 240, recovered: 120 },
      { m: "Apr", potential: 278, recovered: 148 },
      { m: "May", potential: 305, recovered: 171 },
      { m: "Jun", potential: 294, recovered: 186 },
      { m: "Jul", potential: 352, recovered: 201 },
      { m: "Aug", potential: 384, recovered: 217 },
    ],
    pie = [
      { n: "Medical necessity", v: 39, c: "#5B8CFF" },
      { n: "Authorization", v: 31, c: "#2BD9C9" },
      { n: "Documentation", v: 18, c: "#F5B84C" },
      { n: "Other", v: 12, c: "#A78BFA" },
    ];
  return (
    <>
      <Heading
        title="Recovery Overview"
        sub="Revenue opportunities, evidence readiness, and active orchestration."
        action={
          <Button kind="primary" onClick={() => go("/queue")}>
            <Sparkles />
            Open Recovery Queue
          </Button>
        }
      />
      {isDemo && (
        <div className="demo-banner">
          <Sparkles />
          Demo workspace · deterministic synthetic claims and pipeline events
        </div>
      )}
      <div className="metric-grid">
        {kpis.map((k) => (
          <Card className="metric" key={k[0] as string}>
            <small>{k[0]}</small>
            <b>{k[1]}</b>
            <span>{k[2]}</span>
          </Card>
        ))}
      </div>
      <div className="dash-grid">
        <Card className="panel">
          <PanelTitle
            t="Recovery Performance"
            s="Potential vs recovered revenue"
          />
          <div className="chart">
            <ResponsiveContainer>
              <AreaChart data={trend}>
                <CartesianGrid stroke="var(--border)" vertical={false} />
                <XAxis dataKey="m" />
                <YAxis />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="potential"
                  stroke="#5B8CFF"
                  fill="transparent"
                />
                <Area
                  type="monotone"
                  dataKey="recovered"
                  stroke="#2BD9C9"
                  fill="#2BD9C933"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card className="panel">
          <PanelTitle t="Denial Mix" s="By active recovery value" />
          <div className="donut">
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={pie}
                  dataKey="v"
                  nameKey="n"
                  innerRadius={58}
                  outerRadius={82}
                >
                  {pie.map((x) => (
                    <Cell key={x.n} fill={x.c} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          {pie.map((x) => (
            <div className="legend" key={x.n}>
              <i style={{ background: x.c }} />
              <span>{x.n}</span>
              <b>{x.v}%</b>
            </div>
          ))}
        </Card>
      </div>
      <Card className="panel">
        <PanelTitle
          t="Needs Attention"
          s="Ranked by recovery score, value, and deadline"
        />
        <MiniTable claims={data.claims.slice(0, 4)} />
      </Card>
    </>
  );
}
function MiniTable({ claims }: { claims: Claim[] }) {
  const go = useNavigate(),
    select = useDeskStore((s) => s.selectClaim);
  return (
    <div className="table">
      <div className="tr th">
        <span>Claim</span>
        <span>Payer / Denial</span>
        <span>Amount</span>
        <span>Score</span>
        <span>Status</span>
        <span />
      </div>
      {claims.map((c) => (
        <button
          className="tr"
          key={c.id}
          onClick={() => {
            select(c.id);
            go(`/claim/${c.id}`);
          }}
        >
          <b>
            {c.id}
            <small>CPT {c.cpt}</small>
          </b>
          <span>
            {c.payer}
            <small>
              {c.denialType} · {c.codes.join(", ")}
            </small>
          </span>
          <b>{money(c.amount)}</b>
          <span>
            <b className="score-num">{c.score}</b>
            <small>composite</small>
          </span>
          <Badge tone={c.priority.toLowerCase()}>{c.status}</Badge>
          <ChevronRight />
        </button>
      ))}
    </div>
  );
}
function Queue() {
  const { data } = useWorkspace(),
    [q, setQ] = useState(""),
    [priority, setPriority] = useState("All"),
    parent = useRef<HTMLDivElement>(null);
  const rows = useMemo(
      () =>
        data?.claims.filter(
          (c) =>
            (priority === "All" || c.priority === priority) &&
            `${c.id} ${c.payer} ${c.denialType}`
              .toLowerCase()
              .includes(q.toLowerCase()),
        ) || [],
      [data, q, priority],
    ),
    v = useVirtualizer({
      count: rows.length,
      getScrollElement: () => parent.current,
      estimateSize: () => 68,
      overscan: 5,
    });
  return (
    <>
      <Heading
        title="Recovery Queue"
        sub="Denied claims ranked by a labelled recovery composite, value, and urgency."
      />
      <div className="filters">
        <label>
          <Search />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search claims"
          />
        </label>
        <select value={priority} onChange={(e) => setPriority(e.target.value)}>
          <option>All</option>
          <option>High</option>
          <option>Medium</option>
          <option>Low</option>
        </select>
        <span>{rows.length} claims</span>
      </div>
      <Card className="virtual-table">
        <div className="tr th">
          <span>Claim</span>
          <span>Payer / Denial</span>
          <span>Amount</span>
          <span>Score</span>
          <span>Status</span>
          <span />
        </div>
        <div ref={parent} className="virtual-scroll">
          <div style={{ height: v.getTotalSize(), position: "relative" }}>
            {v.getVirtualItems().map((item) => (
              <div
                key={rows[item.index].id}
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: "100%",
                  transform: `translateY(${item.start}px)`,
                }}
              >
                <MiniTable claims={[rows[item.index]]} />
              </div>
            ))}
          </div>
        </div>
      </Card>
    </>
  );
}
function ClaimDetail() {
  const { data } = useWorkspace(),
    selected = useDeskStore((s) => s.selectedClaim),
    claim = data?.claims.find((c) => c.id === selected) || data?.claims[0],
    setRun = useDeskStore((s) => s.setRun),
    go = useNavigate(),
    qc = useQueryClient(),
    [source, setSource] = useState<Source | null>(null),
    [appeal, setAppeal] = useState<Appeal | null>(null),
    [draft, setDraft] = useState(""),
    [note, setNote] = useState("Evidence and citations verified.");
  const analyze = useMutation({
      mutationFn: () => service.analyzeClaim(claim!.id),
      onSuccess: (r) => {
        setRun(r);
        qc.invalidateQueries({ queryKey: ["workspace"] });
        toast.success("Pipeline completed: 10 of 10 stages");
      },
      onError: (e) =>
        toast.error("Pipeline run failed", {
          description: e.message,
          action: { label: "Retry", onClick: () => analyze.mutate() },
        }),
    }),
    generate = useMutation({
      mutationFn: () => service.generateAppeal(claim!.id),
      onSuccess: (a) => {
        setAppeal(a);
        setDraft(a.body);
        toast.success("Evidence-grounded appeal generated");
      },
      onError: (e) => toast.error(e.message),
    }),
    save = useMutation({
      mutationFn: () => service.saveAppeal(appeal!.id, draft),
      onSuccess: (a) => {
        setAppeal(a);
        qc.invalidateQueries({ queryKey: ["workspace"] });
        toast.success("Draft routed to human review");
      },
    }),
    review = useMutation({
      mutationFn: (d: "approve" | "reject") =>
        service.reviewAppeal(appeal!.id, d, note),
      onSuccess: (a) => {
        setAppeal(a);
        qc.invalidateQueries({ queryKey: ["workspace"] });
        toast.success(
          a.status === "Submitted"
            ? "Human approved; appeal submitted"
            : "Appeal rejected",
        );
      },
    });
  useEffect(() => service.subscribe(setRun), [setRun]);
  if (!claim) return <Loading />;
  return (
    <>
      <Heading
        title={claim.id}
        sub={`${claim.payer} · CPT ${claim.cpt} · ${money(claim.amount)} · deadline ${claim.deadline}`}
        action={
          <Button onClick={() => go("/pipeline")}>
            <Zap />
            Inspect Pipeline
          </Button>
        }
      />
      <div className="claim-grid">
        <Card className="score-panel">
          <Score value={claim.score} />
          <Badge tone={claim.priority.toLowerCase()}>
            {claim.priority} priority
          </Badge>
          <h3>Recovery Assessment</h3>
          <p>{claim.reason}</p>
          {[
            ["Policy support", claim.scoreFactors.policySupport],
            ["Clinical completeness", claim.scoreFactors.clinicalCompleteness],
            ["Precedent", claim.scoreFactors.historicalPrecedent],
            ["Claim value", claim.scoreFactors.claimValue],
            ["Urgency", claim.scoreFactors.deadlineUrgency],
          ].map(([n, v]) => (
            <div className="factor" key={n as string}>
              <span>{n}</span>
              <b>{v}%</b>
              <i>
                <em style={{ width: `${v}%` }} />
              </i>
            </div>
          ))}
          <small className="disclaimer">
            Weighted composite, not a validated probability.
          </small>
        </Card>
        <div>
          <Card className="panel">
            <div className="analysis-head">
              <div>
                <Badge tone="violet">AI-GENERATED · CITED</Badge>
                <h2>Denial Understanding</h2>
                <p>{claim.reason}</p>
              </div>
              <Button
                kind="primary"
                onClick={() => {
                  analyze.mutate();
                  go("/pipeline");
                }}
                disabled={analyze.isPending}
              >
                <Play />
                {analyze.isPending
                  ? "Starting pipeline…"
                  : "Analyze with pipeline"}
              </Button>
            </div>
          </Card>
          {claim.gaps.length > 0 && (
            <div className="gap">
              <AlertTriangle />
              <div>
                <b>Additional Evidence Required</b>
                <p>Appeal generation is paused until this gap is closed.</p>
                {claim.gaps.map((g) => (
                  <dl key={g.what}>
                    <dt>{g.what}</dt>
                    <dd>{g.why}</dd>
                    <dd>
                      <b>Next action:</b> {g.action}
                    </dd>
                  </dl>
                ))}
              </div>
            </div>
          )}
          <Card className="panel evidence">
            <PanelTitle
              t="Grounded Evidence Chain"
              s="Each reasoning step links to an inspectable source"
            />
            <div className="chain">
              {claim.sources.map((s, i) => (
                <button key={s.id} onClick={() => setSource(s)}>
                  <span>{i + 1}</span>
                  <small>{s.kind}</small>
                  <b>{s.title}</b>
                  <p>{s.passage}</p>
                  <em>
                    {Math.round(s.relevance * 100)}% relevance · Inspect source
                  </em>
                </button>
              ))}
              <div className="action-node">
                <Check />
                <small>RECOVERY OPPORTUNITY</small>
                <b>{claim.action}</b>
              </div>
            </div>
          </Card>
        </div>
      </div>
      <Card className="panel appeal-editor">
        <PanelTitle
          t="Appeal & Human Review"
          s="Generation is evidence-gated; submission requires an accountable human decision"
        />
        {!appeal ? (
          <div className="appeal-empty">
            <BookOpen />
            <p>
              {claim.gaps.length
                ? "Missing evidence must be resolved before drafting."
                : "The evidence chain supports an appeal draft."}
            </p>
            <Button
              kind="primary"
              disabled={claim.gaps.length > 0 || generate.isPending}
              onClick={() => generate.mutate()}
            >
              <Sparkles />
              Generate Appeal
            </Button>
          </div>
        ) : (
          <>
            <div className="appeal-toolbar">
              <Badge
                tone={appeal.status === "Submitted" ? "success" : "violet"}
              >
                {appeal.status}
              </Badge>
              <span>AI generated · evidence grounded · editable</span>
            </div>
            <textarea
              aria-label="Appeal body"
              className="appeal-body"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
            />
            <div className="review-bar">
              <input
                aria-label="Reviewer note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
              <Button onClick={() => save.mutate()} disabled={save.isPending}>
                Save & send to review
              </Button>
              <Button
                kind="danger"
                onClick={() => review.mutate("reject")}
                disabled={appeal.status !== "Human Review"}
              >
                Reject
              </Button>
              <Button
                kind="primary"
                onClick={() => review.mutate("approve")}
                disabled={appeal.status !== "Human Review"}
              >
                <ShieldCheck />
                Approve & submit
              </Button>
            </div>
            <div className="audit">
              {appeal.audit.map((a, i) => (
                <span key={i}>
                  <Check />
                  <b>{a.action}</b> · {a.by} ·{" "}
                  {new Date(a.at).toLocaleTimeString()}
                </span>
              ))}
            </div>
          </>
        )}
      </Card>
      {source && (
        <Overlay close={() => setSource(null)}>
          <div className="source-modal">
            <button onClick={() => setSource(null)}>
              <X />
            </button>
            <Badge tone="success">
              {source.strength} strength · {Math.round(source.relevance * 100)}%
              relevance
            </Badge>
            <h2>{source.title}</h2>
            <small>
              {source.id} · {source.section}
            </small>
            <blockquote>{source.passage}</blockquote>
            <p>
              Highlighted passage retrieved by the evidence pipeline. Citation
              and document location remain attached to the AI assertion.
            </p>
          </div>
        </Overlay>
      )}
    </>
  );
}
function Pipeline() {
  const run = useDeskStore((s) => s.run),
    setRun = useDeskStore((s) => s.setRun),
    selected = useDeskStore((s) => s.selectedClaim),
    qc = useQueryClient(),
    lastNotice = useRef(""),
    start = useMutation({
      mutationFn: () => service.analyzeClaim(selected),
      onSuccess: (result) => {
        setRun(result);
        toast.success("Pipeline completed: 10 of 10 stages");
      },
      onError: (e) =>
        toast.error("Pipeline run failed", {
          description: e.message,
          action: { label: "Retry", onClick: () => start.mutate() },
        }),
    });
  useEffect(() => service.subscribe(setRun), [setRun]);
  useEffect(() => {
    if (!run || run.status === "running") return;
    const noticeKey = `${run.id}:${run.status}`;
    if (lastNotice.current === noticeKey) return;
    lastNotice.current = noticeKey;
    qc.invalidateQueries({ queryKey: ["workspace"] });
    if (run.status === "failed") {
      toast.error("Pipeline stopped", {
        description: run.logs.at(-1) || "A pipeline stage failed.",
        action: { label: "Retry", onClick: () => start.mutate() },
      });
    }
  }, [run, qc, start]);
  const stages =
      run?.stages ||
      [
        "ingest",
        "structure",
        "analyze",
        "policy",
        "clinical",
        "history",
        "match",
        "assess",
        "appeal",
        "review",
      ].map((key, i) => ({
        key,
        label: [
          "Denial Intake",
          "Claim Structure",
          "Denial Understanding",
          "Policy Retrieval",
          "Clinical Evidence",
          "Historical Cases",
          "Evidence Match",
          "Recovery Assessment",
          "Appeal Generation",
          "Human Review",
        ][i],
        status: "pending" as const,
      })),
    done = stages.filter((s) => s.status === "done").length;
  return (
    <>
      <Heading
        title="RocketRide Pipeline"
        sub="DENIAL → UNDERSTANDING → RETRIEVAL → EVIDENCE → REASONING → RECOVERY OPPORTUNITY → ACTION → APPEAL → HUMAN REVIEW"
        action={
          <Button
            kind="primary"
            disabled={start.isPending || run?.status === "running"}
            onClick={() => start.mutate()}
          >
            <Play />
            Run pipeline
          </Button>
        }
      />
      <Card className="panel pipe-head">
        <div>
          <b>{run?.id || "No active run"}</b>
          <small>
            {selected} · {run?.status || "ready"}
          </small>
        </div>
        <strong>{done}/10</strong>
        <div className="progress">
          <i style={{ width: `${done * 10}%` }} />
        </div>
      </Card>
      <div className="pipeline-grid">
        {stages.map((s, i) => (
          <motion.div layout className={`pipe-stage ${s.status}`} key={s.key}>
            <span>{s.status === "done" ? <Check /> : i + 1}</span>
            <div>
              <small>{s.key}</small>
              <b>{s.label}</b>
              <em>
                {s.status === "running"
                  ? "Processing grounded output…"
                  : s.status}
              </em>
            </div>
            {i < 9 && <i />}
          </motion.div>
        ))}
      </div>
      <Card className="panel logs">
        <PanelTitle
          t="Execution Log"
          s="Structured runtime events from the orchestrator"
        />
        {(run?.logs || ["Ready to execute the denial recovery pipeline."]).map(
          (x, i) => (
            <code key={i}>
              <span>{String(i + 1).padStart(2, "0")}</span>
              {x}
            </code>
          ),
        )}
      </Card>
    </>
  );
}
function Evidence() {
  const { data } = useWorkspace(),
    qc = useQueryClient(),
    go = useNavigate(),
    select = useDeskStore((s) => s.selectClaim),
    [source, setSource] = useState<Source | null>(null),
    [files, setFiles] = useState<{ file: File; kind: string }[]>([]),
    [processing, setProcessing] = useState(false),
    input = useRef<HTMLInputElement>(null),
    docs = useMemo(
      () =>
        Array.from(
          new Map(
            [
              ...policyLibrary,
              ...(data?.claims.flatMap((claim) => claim.sources) || []),
            ].map((source) => [source.id, source]),
          ).values(),
        ),
      [data],
    );
  const add = (incoming: File[]) => {
    const valid = incoming.filter(
      (f) =>
        f.size <= 40 * 1024 * 1024 &&
        /\.(pdf|png|jpe?g|tiff?|docx|txt|csv|json)$/i.test(f.name),
    );
    if (valid.length !== incoming.length)
      toast.error("Use PDF, image, DOCX, TXT, CSV, or JSON files up to 40 MB.");
    setFiles((old) => [
      ...old,
      ...valid.map((file, i) => ({
        file,
        kind: i === 0 && !old.length ? "Denial letter" : "Supporting evidence",
      })),
    ]);
  };
  const process = async () => {
    if (!files.length) return;
    setProcessing(true);
    toast.info(
      `RocketRide is ingesting ${files.length} document${files.length === 1 ? "" : "s"}…`,
    );
    try {
      const claimId = data?.claims[0]?.id;
      if (!claimId) throw new Error("No claim is available for this user.");
      const result = await service.ingestDocuments(claimId, files);
      await qc.invalidateQueries({ queryKey: ["workspace"] });
      setFiles([]);
      select(claimId);
      toast.success(
        `${result.documents.length} documents extracted and indexed`,
      );
      go(`/claim/${claimId}`);
    } catch (error) {
      toast.error("Document processing passed", {
        description:
          error instanceof Error
            ? error.message
            : "The document could not be read.",
      });
    } finally {
      setProcessing(false);
    }
  };
  return (
    <>
      <Heading
        title="Evidence Library"
        sub="Upload denial papers, claim forms, certificates, clinical records, and supporting evidence for grounded recovery analysis."
      />
      <Card className="panel upload-panel">
        <PanelTitle
          t="Ingest Claim Documents"
          s="Build one evidence package. RocketRide classifies, extracts, and indexes every accepted file."
        />
        <input
          ref={input}
          hidden
          type="file"
          multiple
          accept=".pdf,.png,.jpg,.jpeg,.tif,.tiff,.docx,.txt,.csv,.json"
          onChange={(e) => add(Array.from(e.target.files || []))}
        />
        <div
          className="dropzone"
          tabIndex={0}
          role="button"
          onClick={() => input.current?.click()}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") input.current?.click();
          }}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            add(Array.from(e.dataTransfer.files));
          }}
        >
          <Upload />
          <h3>Drop denial and claim documents here</h3>
          <p>PDF, image, DOCX, TXT, CSV, or JSON · up to 40 MB each</p>
          <Button>Browse files</Button>
        </div>
        <div className="document-types">
          {[
            ["Denial letter", "Required"],
            ["Claim form / certificate", "Required"],
            ["Clinical notes", "Recommended"],
            ["Prior authorization", "Recommended"],
            ["Payer policy", "Optional"],
            ["Other evidence", "Optional"],
          ].map((x) => (
            <span key={x[0]}>
              <FileText />
              <b>{x[0]}</b>
              <small>{x[1]}</small>
            </span>
          ))}
        </div>
        {files.length > 0 && (
          <div className="upload-queue">
            {files.map((item, i) => (
              <div key={`${item.file.name}-${i}`}>
                <FileText />
                <span>
                  <b>{item.file.name}</b>
                  <small>{(item.file.size / 1024 / 1024).toFixed(2)} MB</small>
                </span>
                <select
                  aria-label={`Document type for ${item.file.name}`}
                  value={item.kind}
                  onChange={(e) =>
                    setFiles((v) =>
                      v.map((x, n) =>
                        n === i ? { ...x, kind: e.target.value } : x,
                      ),
                    )
                  }
                >
                  <option>Denial letter</option>
                  <option>Claim form / certificate</option>
                  <option>Clinical notes</option>
                  <option>Prior authorization</option>
                  <option>Payer policy</option>
                  <option>Supporting evidence</option>
                </select>
                <Button
                  kind="icon"
                  title="Remove file"
                  onClick={() => setFiles((v) => v.filter((_, n) => n !== i))}
                >
                  <Trash2 />
                </Button>
              </div>
            ))}
            <div className="queue-action">
              <span>{files.length} files ready for secure processing</span>
              <Button kind="primary" disabled={processing} onClick={process}>
                <Sparkles />
                {processing
                  ? "Extracting evidence…"
                  : `Process ${files.length} files`}
              </Button>
            </div>
          </div>
        )}
      </Card>
      <div className="health">
        <span>
          <i />
          Index healthy
        </span>
        <b>{docs.length * 184} chunks</b>
        <span>text-embedding-3-large</span>
        <span>42ms retrieval</span>
      </div>
      <div className="doc-grid">
        {docs.map((d) => (
          <Card className="doc" key={d.id}>
            <FileSearch />
            <Badge>{d.kind}</Badge>
            <h3>{d.title}</h3>
            <p>{d.section}</p>
            <small>
              {Math.round(d.relevance * 100)}% latest retrieval relevance
            </small>
            <Button onClick={() => setSource(d)}>Inspect source</Button>
            {d.url && (
              <a href={d.url} target="_blank" rel="noreferrer">
                Open authoritative source
              </a>
            )}
          </Card>
        ))}
      </div>
      {source && (
        <Overlay close={() => setSource(null)}>
          <div className="source-modal">
            <button onClick={() => setSource(null)}>
              <X />
            </button>
            <h2>{source.title}</h2>
            <small>{source.section}</small>
            <blockquote>{source.passage}</blockquote>
          </div>
        </Overlay>
      )}
    </>
  );
}
function Cases() {
  const { data } = useWorkspace();
  const cases =
    data?.claims.flatMap((claim) =>
      claim.sources
        .filter((source) => source.kind === "history")
        .map((source) => ({ claim, source })),
    ) || [];
  return (
    <>
      <Heading
        title="Historical Cases"
        sub="Similar resolved denials retrieved as supporting context, never blind copies."
      />
      <div className="case-list">
        {cases.map(({ claim, source }) => (
          <Card className="case" key={`${claim.id}-${source.id}`}>
            <div>
              <Badge tone="violet">
                {Math.round(source.relevance * 100)}% similarity
              </Badge>
              <h3>{source.id}</h3>
              <p>
                {claim.payer} · CPT {claim.cpt}
              </p>
            </div>
            <div>
              <Badge tone="success">Retrieved</Badge>
              <b>{money(claim.amount)}</b>
            </div>
            <blockquote>{source.passage}</blockquote>
            <small>Embedding similarity, not outcome probability.</small>
          </Card>
        ))}
      </div>
    </>
  );
}
function ReviewerWorkspace() {
  const { data, isLoading } = useWorkspace(),
    qc = useQueryClient(),
    [filter, setFilter] = useState<"pending" | "decided">("pending"),
    [selectedId, setSelectedId] = useState("APL-0279"),
    [note, setNote] = useState(""),
    [checks, setChecks] = useState([false, false, false]),
    [source, setSource] = useState<Source | null>(null);
  const appeals = data?.appeals || [],
    visible = appeals.filter((a) =>
      filter === "pending"
        ? a.status === "Human Review"
        : a.status !== "Human Review",
    ),
    appeal = appeals.find((a) => a.id === selectedId) || visible[0],
    claim = data?.claims.find((c) => c.id === appeal?.claimId);
  const decision = useMutation({
    mutationFn: (value: "approve" | "reject") => {
      if (!appeal) throw new Error("Select an appeal first.");
      if (note.trim().length < 10)
        throw new Error("Add a reviewer rationale of at least 10 characters.");
      if (!checks.every(Boolean))
        throw new Error(
          "Complete all three verification checks before deciding.",
        );
      return service.reviewAppeal(appeal.id, value, note.trim());
    },
    onSuccess: (updated) => {
      qc.invalidateQueries({ queryKey: ["workspace"] });
      setNote("");
      setChecks([false, false, false]);
      toast.success(
        updated.status === "Submitted"
          ? "Appeal approved and submitted"
          : "Appeal rejected",
      );
    },
    onError: (error) => toast.error(error.message),
  });
  if (isLoading) return <Loading />;
  return (
    <>
      <Heading
        title="Human Review Queue"
        sub="Independently verify claim identity, cited evidence, and appeal accuracy before a payer submission."
      />
      <div className="review-metrics">
        {[
          [
            "Pending review",
            appeals.filter((a) => a.status === "Human Review").length,
          ],
          [
            "Approved / submitted",
            appeals.filter((a) => a.status === "Submitted").length,
          ],
          ["Rejected", appeals.filter((a) => a.status === "Rejected").length],
          [
            "Evidence exceptions",
            data?.claims.filter((c) => c.gaps.length).length || 0,
          ],
        ].map(([label, value]) => (
          <Card className="metric" key={label}>
            <small>{label}</small>
            <b>{value}</b>
            <span>Current workspace</span>
          </Card>
        ))}
      </div>
      <div className="review-layout">
        <Card className="panel review-queue">
          <div className="review-tabs">
            <button
              className={filter === "pending" ? "active" : ""}
              onClick={() => setFilter("pending")}
            >
              Pending
            </button>
            <button
              className={filter === "decided" ? "active" : ""}
              onClick={() => setFilter("decided")}
            >
              Decided
            </button>
          </div>
          {visible.length ? (
            visible.map((item) => {
              const itemClaim = data?.claims.find((c) => c.id === item.claimId);
              return (
                <button
                  className={
                    item.id === appeal?.id ? "review-row active" : "review-row"
                  }
                  key={item.id}
                  onClick={() => setSelectedId(item.id)}
                >
                  <span>
                    <b>{item.id}</b>
                    <small>
                      {item.claimId} · {itemClaim?.payer}
                    </small>
                  </span>
                  <strong>{itemClaim ? money(itemClaim.amount) : "—"}</strong>
                  <Badge
                    tone={
                      item.status === "Human Review"
                        ? "medium"
                        : item.status === "Submitted"
                          ? "success"
                          : "high"
                    }
                  >
                    {item.status}
                  </Badge>
                </button>
              );
            })
          ) : (
            <div className="appeal-empty">
              <Check />
              <p>No appeals in this queue.</p>
            </div>
          )}
        </Card>
        <div className="review-detail">
          {appeal && claim ? (
            <>
              <Card className="panel review-summary">
                <div>
                  <Badge tone="violet">HUMAN DECISION REQUIRED</Badge>
                  <h2>
                    {appeal.id} · {claim.id}
                  </h2>
                  <p>
                    {claim.payer} · CPT {claim.cpt} · {claim.denialType}
                  </p>
                </div>
                <Score value={claim.score} />
                <div className="verification-grid">
                  {[
                    ["Patient", claim.patient],
                    ["Provider", claim.provider],
                    ["Claim amount", money(claim.amount)],
                    ["Deadline", claim.deadline],
                    ["Denial codes", claim.codes.join(", ")],
                    ["Recommended action", claim.action],
                  ].map(([key, value]) => (
                    <span key={key}>
                      <small>{key}</small>
                      <b>{value}</b>
                    </span>
                  ))}
                </div>
                <div className="review-warning">
                  <AlertTriangle />
                  <span>
                    <b>Reviewer responsibility</b>
                    <small>
                      Confirm that documents belong to this claim and that each
                      cited passage supports the appeal. The Recovery Score is
                      not proof that a claim is valid.
                    </small>
                  </span>
                </div>
              </Card>
              <Card className="panel review-evidence">
                <PanelTitle
                  t="Cited Evidence"
                  s="Open every source before making the decision"
                />
                {claim.sources.map((item) => (
                  <button key={item.id} onClick={() => setSource(item)}>
                    <FileSearch />
                    <span>
                      <b>{item.title}</b>
                      <small>
                        {item.section} · {Math.round(item.relevance * 100)}%
                        retrieval relevance
                      </small>
                      <p>{item.passage}</p>
                    </span>
                    <Badge
                      tone={item.strength === "high" ? "success" : "medium"}
                    >
                      {item.strength}
                    </Badge>
                    <ChevronRight />
                  </button>
                ))}
              </Card>
              <Card className="panel reviewer-draft">
                <PanelTitle
                  t="Appeal Submitted for Review"
                  s="Read-only copy; return to the user if correction is required"
                />
                <pre>{appeal.body}</pre>
              </Card>
              <Card className="panel decision-card">
                <PanelTitle
                  t="Reviewer Decision"
                  s="Your rationale is recorded in the permanent audit trail"
                />
                <label>
                  Decision rationale
                  <textarea
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="State which sources were checked and why the appeal should be approved or rejected."
                  />
                </label>
                <div className="decision-checks">
                  {[
                    "Claim identity verified",
                    "Citations inspected",
                    "No unsupported clinical claims",
                  ].map((label, index) => (
                    <label key={label}>
                      <input
                        type="checkbox"
                        checked={checks[index]}
                        onChange={(event) =>
                          setChecks((current) =>
                            current.map((value, item) =>
                              item === index ? event.target.checked : value,
                            ),
                          )
                        }
                      />{" "}
                      {label}
                    </label>
                  ))}
                </div>
                <div className="decision-buttons">
                  <Button
                    kind="danger"
                    disabled={
                      appeal.status !== "Human Review" || decision.isPending
                    }
                    onClick={() => decision.mutate("reject")}
                  >
                    Reject & return
                  </Button>
                  <Button
                    kind="primary"
                    disabled={
                      appeal.status !== "Human Review" || decision.isPending
                    }
                    onClick={() => decision.mutate("approve")}
                  >
                    <ShieldCheck />
                    Approve & submit
                  </Button>
                </div>
                <div className="audit">
                  {appeal.audit.map((event, index) => (
                    <span key={index}>
                      <Check />
                      <b>{event.action}</b> · {event.by} ·{" "}
                      {new Date(event.at).toLocaleString()}
                      {event.note ? ` · ${event.note}` : ""}
                    </span>
                  ))}
                </div>
              </Card>
            </>
          ) : (
            <Card className="empty-card">
              <ClipboardCheck />
              <h3>Select an appeal</h3>
              <p>Choose a queue item to begin independent review.</p>
            </Card>
          )}
        </div>
      </div>
      {source && (
        <Overlay close={() => setSource(null)}>
          <div className="source-modal">
            <button onClick={() => setSource(null)}>
              <X />
            </button>
            <Badge tone="success">Source verification</Badge>
            <h2>{source.title}</h2>
            <small>
              {source.id} · {source.section}
            </small>
            <blockquote>{source.passage}</blockquote>
            <p>
              Verify this passage against the original document before approval.
            </p>
          </div>
        </Overlay>
      )}
    </>
  );
}
function Appeals() {
  const { data } = useWorkspace(),
    go = useNavigate(),
    select = useDeskStore((s) => s.selectClaim);
  return (
    <>
      <Heading
        title="Appeals"
        sub="Evidence-grounded drafts and decisions across the human review lifecycle."
      />
      <div className="doc-grid">
        {data?.appeals.length ? (
          data.appeals.map((a) => (
            <Card className="doc" key={a.id}>
              <ClipboardCheck />
              <Badge tone={a.status === "Submitted" ? "success" : "violet"}>
                {a.status}
              </Badge>
              <h3>{a.id}</h3>
              <p>
                {a.claimId} · updated {new Date(a.updated).toLocaleDateString()}
              </p>
              <small>{a.audit.length} audit events</small>
              <Button
                onClick={() => {
                  select(a.claimId);
                  go(`/claim/${a.claimId}`);
                }}
              >
                Open appeal
              </Button>
            </Card>
          ))
        ) : (
          <Card className="empty-card">
            <BookOpen />
            <h3>No appeal drafts yet</h3>
            <p>Analyze an eligible claim and generate its grounded draft.</p>
          </Card>
        )}
      </div>
    </>
  );
}
function Analytics() {
  const data = [
    { payer: "UnitedHealthcare", denials: 38, recovered: 67 },
    { payer: "Anthem", denials: 31, recovered: 58 },
    { payer: "Cigna", denials: 22, recovered: 44 },
    { payer: "Medicare", denials: 18, recovered: 51 },
  ];
  return (
    <>
      <Heading
        title="Recovery Analytics"
        sub="Operational patterns across denials, evidence, review, and recovered revenue."
      />
      <div className="metric-grid">
        {[
          ["Recovery identified", "$384K"],
          ["Revenue recovered", "$217K"],
          ["Median review time", "4.2h"],
          ["Appeal cycle", "8.6d"],
        ].map((x) => (
          <Card className="metric" key={x[0]}>
            <small>{x[0]}</small>
            <b>{x[1]}</b>
            <span>Last 90 days</span>
          </Card>
        ))}
      </div>
      <Card className="panel">
        <PanelTitle t="Payer Patterns" s="Denial volume and recovered share" />
        <div className="chart tall">
          <ResponsiveContainer>
            <BarChart data={data}>
              <CartesianGrid stroke="var(--border)" vertical={false} />
              <XAxis dataKey="payer" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="denials" fill="#5B8CFF" />
              <Bar dataKey="recovered" fill="#2BD9C9" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </>
  );
}
function SettingsPage() {
  return (
    <>
      <Heading
        title="Settings"
        sub="Workspace integrations, score calibration, and security posture."
      />
      <div className="settings-grid">
        <Card className="panel">
          <PanelTitle
            t="Integrations"
            s="Configured by environment; secrets remain server-side"
          />
          {[
            ["RocketRide", "Connected", "VITE_ROCKETRIDE_URL"],
            [
              "REST gateway",
              isDemo ? "Demo adapter" : "Connected",
              "VITE_API_URL",
            ],
            ["Vector store", "pgvector", "VITE_VECTOR_DB_URL"],
            [
              "Authentication",
              isDemo ? "Demo session" : "Provider managed",
              "VITE_AUTH_API_URL",
            ],
          ].map((x) => (
            <div className="setting" key={x[0]}>
              <div>
                <b>{x[0]}</b>
                <small>{x[2]}</small>
              </div>
              <Badge tone="success">{x[1]}</Badge>
            </div>
          ))}
        </Card>
        <Card className="panel">
          <PanelTitle
            t="Recovery Score"
            s="A transparent weighted composite, not a validated probability"
          />
          {[
            ["Policy support", 35],
            ["Clinical evidence completeness", 25],
            ["Historical precedent", 20],
            ["Claim value", 15],
            ["Deadline urgency", 5],
          ].map((x) => (
            <div className="weight" key={x[0] as string}>
              <span>{x[0]}</span>
              <i>
                <em style={{ width: `${x[1]}%` }} />
              </i>
              <b>{x[1]}%</b>
            </div>
          ))}
          <div className="demo-banner">
            <ShieldCheck />
            Human review remains mandatory before payer submission.
          </div>
        </Card>
      </div>
    </>
  );
}
function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <HashRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/*" element={<Shell />} />
        </Routes>
      </HashRouter>
      <Toaster richColors position="bottom-right" />
    </QueryClientProvider>
  );
}
export default function Root() {
  return (
    <AppLayout>
      <App />
    </AppLayout>
  );
}
