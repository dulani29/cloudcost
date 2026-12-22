import React, { useEffect, useMemo, useState } from "react";
import {
  Activity, ArrowDownRight, ArrowRight, BarChart3, Bell, Bookmark, Calculator, BookOpen, Mail, MessageCircle,
  Check, CheckCircle2, ChevronDown, CircleHelp, Cloud, Copy, Cpu, Database,
  ArrowLeftRight, LogOut, PiggyBank, Play, DollarSign, Eye, Gauge, Globe2, HardDrive, Home, Leaf, Lightbulb, Menu,
  Plus, RefreshCw, Scale, Settings, ShieldCheck, Sparkles, Trash2, X, Zap
} from "lucide-react";
import {
  Area, AreaChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer,
  Tooltip, XAxis, YAxis
} from "recharts";

import awsSvg from "devicon/icons/amazonwebservices/amazonwebservices-original.svg?raw";
import azureLogo from "devicon/icons/azure/azure-original.svg";
import gcpLogo from "devicon/icons/googlecloud/googlecloud-original.svg";
import { api, currencies, store, useSettings, SettingsProvider, SUPPORT_EMAIL } from "./lib.jsx";
import { HeroArt, Mascot, CalcArt } from "./art.jsx";

const awsLogo = `data:image/svg+xml;utf8,${encodeURIComponent(awsSvg.replace(/#252f3e/gi, "#ffffff"))}`;
const logos = { aws: awsLogo, azure: azureLogo, gcp: gcpLogo };
const providers = {
  aws: { name: "AWS", instances: ["t3.micro", "t3.small", "t3.medium", "t3.large"] },
  azure: { name: "Azure", instances: ["B1s", "B2s", "D2s_v5", "D4s_v5"] },
  gcp: { name: "Google Cloud", instances: ["e2-micro", "e2-small", "e2-medium", "e2-standard-2"] }
};
const storageTypes = { ssd: "General Purpose SSD", balanced: "Balanced SSD", hdd: "Standard HDD" };
const shortDate = d => new Date(d).toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" }).replace(/, (?=\d{1,2}:)| at /, " • ");
function Brand({ large = false, onClick }) {
  return <div className={`brand ${large ? "brand-large" : ""}`} onClick={onClick}><span className="brand-cloud"><Cloud size={large ? 25 : 19} fill="currentColor" /></span><b>CloudCost</b></div>;
}
function ProviderLogo({ id }) {
  return <span className={`provider-logo ${id}`}><img src={logos[id]} alt={providers[id]?.name || id}/></span>;
}
function Sidebar({ page, setPage, signOut }) {
  const nav = [{ id: "dashboard", label: "Dashboard", icon: Home }, { id: "calculator", label: "Calculator", icon: Calculator }, { id: "compare", label: "Compare", icon: Scale }, { id: "saved", label: "Saved Estimates", icon: Bookmark }];
  return <aside className="sidebar"><Brand onClick={() => setPage("landing")}/><div className="nav-group">{nav.map(n => <button key={n.id} className={`nav-item ${page === n.id ? "active" : ""}`} onClick={() => setPage(n.id)}><n.icon size={17}/>{n.label}</button>)}</div><div className="nav-bottom"><button className={`nav-item ${page === "settings" ? "active" : ""}`} onClick={() => setPage("settings")}><Settings size={17}/>Settings</button><button className={`nav-item ${page === "about" ? "active" : ""}`} onClick={() => setPage("about")}><CircleHelp size={17}/>Help & Support</button></div><button className="nav-item sign-out" onClick={signOut}><LogOut size={17}/>Sign out</button></aside>;
}
function Header({ title, subtitle, children }) {
  return <header className="page-header"><div><h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div>{children}</header>;
}
function Metric({ icon: Icon, label, value, note, tone }) {
  return <div className={`metric-card ${tone}`}><div className="metric-icon"><Icon size={22}/></div><div><strong>{value}</strong><span>{label}</span><small>{note}</small></div></div>;
}
function Dashboard({ setPage, user }) {
  const { money, tips } = useSettings();
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => { api("/summary").then(setSummary).catch(e => setError(e.message)); }, []);
  const colors = { aws: "#ff9a4a", azure: "#3b97f5", gcp: "#a46bff" };
  const total = summary?.total || 0;
  const pie = (summary?.byProvider || []).map(p => ({ name: p.provider === "gcp" ? "GCP" : providers[p.provider].name, value: p.monthlyCost, pct: total ? Math.round(p.monthlyCost / total * 100) : 0, color: colors[p.provider] }));
  const shown = value => summary ? money(value) : "—";
  return <><Header title={`Hello, ${user.name}! 👋`} subtitle="Here's your cloud cost overview"><div className="avatar">{user.name[0].toUpperCase()}</div></Header>
    {error && <p className="form-error" role="alert">{error}</p>}
    <div className="metrics-grid two"><Metric icon={Cloud} label="Estimated Monthly Cost" value={shown(total)} note={summary && `${summary.count} saved ${summary.count === 1 ? "estimate" : "estimates"}`} tone="purple"/><Metric icon={PiggyBank} label="Potential Savings" value={shown(summary?.potentialSavings)} note="vs cheapest provider, same size" tone="blue"/></div>
    <div className="dashboard-grid">
      <section className="panel cost-panel"><div className="panel-heading"><h3>Cost Breakdown</h3><span className="select-like">Saved estimates</span></div>{summary?.count === 0 ? <div className="empty-state"><p>Save an estimate to see your breakdown.</p></div> : <div className="pie-layout"><div className="donut-wrap"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={pie} dataKey="value" innerRadius="72%" outerRadius="100%" startAngle={90} endAngle={-270} stroke="none">{pie.map(p => <Cell key={p.name} fill={p.color}/>)}</Pie><Tooltip formatter={v => money(v)}/></PieChart></ResponsiveContainer><div className="donut-center"><b>{shown(total)}</b><span>/ month</span></div></div><div className="legend">{pie.map(p => <div key={p.name}><i style={{ background: p.color }}/><span><b>{p.name}</b><small>{money(p.value)} ({p.pct}%)</small></span></div>)}</div></div>}</section>
      <section className="panel quick-panel"><h3>Quick Actions</h3><button className="quick-action" onClick={() => setPage("calculator")}><Calculator/>New Calculation</button><button className="quick-action" onClick={() => setPage("compare")}><Scale/>Compare Providers</button><button className="quick-action" onClick={() => setPage("saved")}><Bookmark/>View Saved Estimates</button></section>
      {tips && <section className="tip-banner"><Lightbulb className="tip-bulb"/><p><b>Tip:</b> Stop development instances outside working hours to reduce compute costs.</p><Mascot/></section>}
    </div></>;
}
function CalculatorPage() {
  const { money } = useSettings();
  const [storageType, setStorageType] = useState("ssd");
  const [provider, setProvider] = useState("aws");
  const [instance, setInstance] = useState("t3.micro");
  const [hours, setHours] = useState(730);
  const [storage, setStorage] = useState(20);
  const [transfer, setTransfer] = useState(100);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  function chooseProvider(id) { setProvider(id); setInstance(providers[id].instances[0]); }
  const payload = () => ({ provider, instance, hours: Number(hours), storage: Number(storage), storageType, transfer: Number(transfer) });
  useEffect(() => {
    let current = true;
    api("/estimate", { method: "POST", body: JSON.stringify(payload()) }).then(d => current && setResult(d)).catch(() => current && setResult(null));
    return () => { current = false; };
  }, [provider, instance, hours, storage, storageType, transfer]);
  async function calculate(save = false) {
    let name;
    if (save) { name = window.prompt("Estimate name", `${providers[provider].name} – My estimate`); if (name === null) return; }
    setBusy(true); setNote("");
    try {
      const data = await api(save ? "/estimates" : "/estimate", { method: "POST", body: JSON.stringify({ ...payload(), name }) });
      setResult(data);
      if (save) { setNote("Estimate saved"); }
    } catch (e) { alert(e.message); }
    finally { setBusy(false); }
  }
  const labels = { aws: ["Compute (EC2)", "Storage (EBS)"], azure: ["Compute (VM)", "Storage (Disks)"], gcp: ["Compute Engine", "Persistent Disk"] }[provider];
  return <><Header title="Cost Calculator" subtitle="Configure your cloud resources and get an instant estimate."><div className="provider-tabs">{Object.keys(providers).map(id => <button key={id} className={provider === id ? `selected ${id}` : ""} onClick={() => chooseProvider(id)}><ProviderLogo id={id}/>{providers[id].name}</button>)}</div></Header>
    <div className="calculator-layout"><div className="calculator-fields">
      <div className="field-card"><div className="field-title"><Cpu className="orange"/><div><b>{labels[0]}</b><small>Virtual servers in the cloud</small></div></div><label>Instance Type<select value={instance} onChange={e => setInstance(e.target.value)}>{providers[provider].instances.map(i => <option key={i}>{i}</option>)}</select></label><label>Hours per Month<select value={hours} onChange={e => setHours(e.target.value)}><option value="730">730 hours (24/7)</option><option value="360">360 hours (12h/day)</option><option value="160">160 hours (work hours)</option><option value="80">80 hours</option></select></label></div>
      <div className="field-card"><div className="field-title"><Database/><div><b>{labels[1]}</b><small>Block storage for your instances</small></div></div><label>Storage Size<select value={storage} onChange={e => setStorage(e.target.value)}>{[20, 50, 100, 200, 500, 1000].map(v => <option key={v} value={v}>{v} GB</option>)}</select></label><label>Storage Type<select value={storageType} onChange={e => setStorageType(e.target.value)}>{Object.entries(storageTypes).map(([id, label]) => <option key={id} value={id}>{label}</option>)}</select></label></div>
      <div className="field-card transfer-card"><div className="field-title"><ArrowLeftRight/><div><b>Data Transfer</b><small>Outbound data transfer</small></div></div><div className="transfer-row"><span className="fake-input">Data Transfer</span><select aria-label="Data transfer per month" value={transfer} onChange={e => setTransfer(e.target.value)}>{[10, 50, 100, 500, 1000].map(v => <option key={v} value={v}>{v} GB/month</option>)}</select></div></div>
    </div>
    <aside className="estimate-card"><h3>Estimated Cost</h3><div className="estimate-amount">{result ? money(result.monthlyCost) : "—"}</div><span className="per">per month</span><button className="primary-button full" disabled={busy} onClick={() => calculate(false)}>{busy ? "Calculating…" : "Calculate Cost"} <ArrowRight size={17}/></button><button className="link-button" disabled={busy} onClick={() => calculate(true)}><Bookmark size={14}/> Save estimate</button>{note && <small role="status">{note}</small>}<CalcArt className="calc-art"/></aside></div></>;
}
function ComparePage() {
  const { money } = useSettings();
  const [period, setPeriod] = useState("monthly");
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => { api("/compare").then(setData).catch(() => setFailed(true)); }, []);
  const info = {
    aws: { name: "AWS", points: ["High scalability", "Wide service range", "Pay-as-you-go"] },
    azure: { name: "Microsoft Azure", points: ["Enterprise-ready", "Flexible pricing", "Strong hybrid options"] },
    gcp: { name: "Google Cloud", points: ["Advanced analytics", "Automatic scaling", "Competitive pricing"] }
  };
  const list = (data || []).map(d => ({ id: d.provider, cost: d.monthlyCost, instance: d.instance, breakdown: d.breakdown, ...info[d.provider] }));
  const unit = period === "yearly" ? "per year" : "per month";
  const price = c => money(c * (period === "yearly" ? 12 : 1));
  return <><Header title="Cloud Provider Comparison" subtitle="See how much you could save by switching providers."><div className="period-switch">{["monthly", "yearly"].map(p => <button key={p} className={period === p ? "active" : ""} onClick={() => setPeriod(p)}>{p === "monthly" ? "Monthly" : "Yearly"}</button>)}</div></Header>
    <div className="compare-grid">{list.map((p, i) => <article className={`compare-card ${p.id}`} key={p.id}>{i > 0 && <span className="vs">VS</span>}<ProviderLogo id={p.id}/><h2>{p.name}</h2><div className="compare-price">{price(p.cost)}</div><span className="per">/{unit}</span><ul>{p.points.map(t => <li key={t}><CheckCircle2/>{t}</li>)}</ul><button onClick={() => alert(`${p.name} (${p.instance}): ${price(p.cost)} ${unit}\nMonthly: compute ${money(p.breakdown.compute)}, storage ${money(p.breakdown.storage)}, transfer ${money(p.breakdown.transfer)}\nIllustrative demo rates.`)}>View Details <ArrowRight size={16}/></button></article>)}</div>
    {failed && <p className="disclaimer" role="alert">Could not reach the CloudCost API. Make sure the backend is running.</p>}<p className="disclaimer">Workload: 2 vCPU class instance (t3.medium, B2s, e2-medium), 730 hours, 100 GB storage, 100 GB transfer. Demo rates, not official quotes.</p></>;
}
function SavedPage() {
  const { money } = useSettings();
  const [estimates, setEstimates] = useState(null);
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState("");
  const load = () => api("/estimates").then(setEstimates).catch(e => setError(e.message));
  useEffect(() => { load(); }, []);
  async function remove(path, question) {
    if (!window.confirm(question)) return;
    try { await api(path, { method: "DELETE" }); await load(); } catch (e) { setError(e.message); }
  }
  const list = estimates || [];
  return <><Header title="Your Saved Estimates" subtitle="Access and manage your previous calculations."><button className="clear-all" onClick={() => remove("/estimates", "Delete all your saved estimates?")} disabled={!list.length}><Trash2 size={15}/> Clear All</button></Header>
    {error && <p className="form-error" role="alert">{error}</p>}
    <div className="saved-list">{list.map(e => <div className="saved-row" key={e.id}><ProviderLogo id={e.provider}/><div className="saved-info"><b>{e.name}</b><small>{shortDate(e.createdAt)}</small></div><strong className="saved-cost">{money(e.monthlyCost)} <small>/ month</small></strong><button className="row-icon" title="View" onClick={() => setSelected(e)}><Eye/></button><button className="row-icon" title="Copy estimate" onClick={() => navigator.clipboard?.writeText(`${e.name}: ${money(e.monthlyCost)} per month`)}><Copy/></button><button className="row-icon danger" title="Delete" onClick={() => remove(`/estimates/${e.id}`, `Delete "${e.name}"?`)}><Trash2/></button></div>)}
      {estimates && !list.length && <div className="empty-state"><Bookmark size={32}/><h3>No saved estimates yet</h3><p>Create a calculation and save it to see it here.</p></div>}</div>
    {selected && <div className="modal-backdrop" onClick={() => setSelected(null)}><div className="modal" onClick={e => e.stopPropagation()}><button className="modal-close" onClick={() => setSelected(null)} aria-label="Close"><X/></button><h2>{selected.name}</h2><div className="modal-total">{money(selected.monthlyCost)} <small>/ month</small></div><p>{providers[selected.provider].name} · {selected.instance} · {selected.hours} hours<br/>{selected.storage} GB {storageTypes[selected.storageType]} · {selected.transfer} GB transfer</p><p>Compute: {money(selected.breakdown.compute)} · Storage: {money(selected.breakdown.storage)} · Transfer: {money(selected.breakdown.transfer)}</p></div></div>}</>;
}
function About() {
  return <section className="about"><Mascot laptop className="about-art"/><div><h1>About CloudCost</h1><p>CloudCost is your friendly cloud cost estimator, helping you make informed decisions and optimize your spending across AWS, Azure and Google Cloud.</p><div className="about-features"><div><span>🚀</span><b>Build Smart</b></div><div><span>🪙</span><b>Save Money</b></div><div><span>🌿</span><b>Go Green</b></div></div><button className="primary-button" onClick={() => document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" })}>Get in Touch <ArrowRight size={16}/></button></div></section>;
}
function SettingsPage() {
  const { currency, setCurrency, tips, setTips, theme, setTheme, shown, rateError } = useSettings();
  return <><Header title="Settings" subtitle="Changes apply immediately and are stored in this browser."/>
    <section className="panel settings-panel">
      <label className="settings-field">Display currency<select value={currency} onChange={e => setCurrency(e.target.value)}>{Object.entries(currencies).map(([id, label]) => <option key={id} value={id}>{id} — {label}</option>)}</select></label>
      {rateError && <p className="form-error" role="alert">Exchange rates are unavailable, so amounts are shown in USD.</p>}
      {shown !== "USD" && <p className="muted">Approximate conversion using daily rates. <a className="text-link" href="https://www.exchangerate-api.com" target="_blank" rel="noreferrer">Rates By Exchange Rate API</a></p>}
      <div className="settings-divider"/>
      <label className="toggle-row"><span><b>Light mode</b><small>Use a light colour theme.</small></span><input type="checkbox" checked={theme === "light"} onChange={e => setTheme(e.target.checked ? "light" : "dark")}/></label>
      <label className="toggle-row"><span><b>Optimization tips</b><small>Show the cost-saving tip on the dashboard.</small></span><input type="checkbox" checked={tips} onChange={e => setTips(e.target.checked)}/></label>
    </section></>;
}
function HelpSupportPage({ setPage }) {
  const [open,setOpen]=useState(0);
  const [topic,setTopic]=useState("Using the calculator");
  const [message,setMessage]=useState("");
  const faqs=[
    ["How do I calculate my cloud costs?","Open Calculator, select AWS, Azure or Google Cloud, choose an instance type, then enter monthly compute hours, storage and data transfer. Select Calculate Cost to see the estimate."],
    ["Can I save an estimate?","Yes. In Calculator, enter an estimate name and choose Calculate & Save. Your estimate will appear under Saved Estimates, where you can view, copy or delete it."],
    ["Are these official cloud provider prices?","No. CloudCost currently uses illustrative demo rates for learning and portfolio demonstration. Actual prices vary by region, operating system, discounts, taxes and usage."],
    ["Why are the comparison amounts different?","The comparison page uses a simplified sample workload for each provider. It is intended to help you explore the interface, not to produce a production purchasing quote."],
    ["Where is my data stored?","Saved estimates are stored in your account database. Display preferences stay in this browser."],
  ];
  function sendSupport(){
    if(!SUPPORT_EMAIL) return;
    const subject=encodeURIComponent(`CloudCost support: ${topic}`);
    const body=encodeURIComponent(message || "Hi CloudCost team, I need help with the application.");
    window.location.href=`mailto:${SUPPORT_EMAIL}?subject=${subject}&body=${body}`;
  }
  return <><About/>
    <div className="support-welcome"><div className="support-welcome-icon"><MessageCircle/></div><div><span className="eyebrow">WE'RE HERE TO HELP</span><h2>How can we help you?</h2><p>Explore quick guides and answers to common CloudCost questions.</p></div></div>
    <div className="support-grid">
      <section className="panel faq-panel"><div className="support-panel-title"><div><h3>Frequently asked questions</h3><p>Quick answers to help you get started.</p></div><BookOpen/></div>
        <div className="faq-list">{faqs.map(([q,a],i)=><div className={`faq-item ${open===i?"expanded":""}`} key={q}><button onClick={()=>setOpen(open===i?-1:i)}><span>{q}</span><ChevronDown size={17}/></button>{open===i&&<p>{a}</p>}</div>)}</div>
      </section>
      <aside className="panel support-contact" id="contact"><div className="support-panel-title"><div><h3>Contact support</h3><p>Tell us what you need help with.</p></div><Mail/></div>
        {!SUPPORT_EMAIL ? <p className="muted">Email support is not set up for this deployment yet.</p> : <><label>Topic<select value={topic} onChange={e=>setTopic(e.target.value)}><option>Using the calculator</option><option>Provider comparison</option><option>Saved estimates</option><option>Settings and preferences</option><option>Report a problem</option></select></label>
        <label>Message<textarea rows="5" value={message} onChange={e=>setMessage(e.target.value)} placeholder="Describe how we can help…"/></label>
        <button className="primary-button full" onClick={sendSupport}>Email Support <ArrowRight size={16}/></button>
        <small className="support-note">This opens your email app.</small></>}
      </aside>
    </div>
    <div className="panel getting-started"><div><span className="eyebrow">NEW TO CLOUDCOST?</span><h3>Start with your first estimate</h3><p>Choose a provider and configure your cloud resources in a few simple steps.</p></div><button className="primary-button" onClick={()=>setPage("calculator")}>Open Calculator <ArrowRight size={16}/></button></div>
  </>;
}
function Landing({ go }) {
  const { theme, setTheme } = useSettings();
  return <div className="landing">
    <nav className="landing-nav"><Brand large/><div className="landing-links"><button className="active">Home</button><button onClick={() => go("calculator")}>Calculator</button><button onClick={() => go("compare")}>Compare</button><button onClick={() => go("saved")}>Saved</button></div><div className="landing-actions"><button className="theme-toggle" onClick={() => setTheme(theme === "light" ? "dark" : "light")} aria-label="Toggle light theme" aria-pressed={theme === "light"}><i/></button><button className="primary-button" onClick={() => go("dashboard")}>Get Started <ArrowRight size={16}/></button></div></nav>
    <section className="landing-hero"><div className="hero-copy"><h1>Plan Smarter.<br/>Spend <em>Better.</em></h1><p>CloudCost helps you estimate and compare cloud costs across AWS, Azure and Google Cloud — so you can build without breaking the bank.</p><div className="hero-buttons"><button className="primary-button" onClick={() => go("calculator")}>Start Calculating <ArrowRight size={18}/></button><button className="outline-button" onClick={() => go("about")}><Play size={15} fill="currentColor"/> Learn More</button></div></div><div className="hero-art"><HeroArt logos={logos}/></div></section>
    <section className="landing-features"><div><Zap fill="currentColor"/><b>Real-Time<br/>Estimates</b></div><div><Scale/><b>Compare Providers</b></div><div><BarChart3/><b>Detailed Breakdown</b></div><div><ShieldCheck/><b>Cost Optimization Tips</b></div></section>
  </div>;
}
function AuthPage({ onAuth, back }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const signup = mode === "register";
  const field = key => ({ value: form[key], onChange: e => setForm({ ...form, [key]: e.target.value }), required: true });
  async function submit(event) {
    event.preventDefault(); setBusy(true); setError("");
    try { onAuth(await api(`/auth/${mode}`, { method: "POST", body: JSON.stringify(form) })); }
    catch (e) { setError(e.message); setBusy(false); }
  }
  return <div className="auth-page"><form className="panel auth-card" onSubmit={submit}>
    <Brand large onClick={back}/><h1>{signup ? "Create your account" : "Welcome back"}</h1>
    {signup && <label>Name<input autoComplete="name" maxLength="60" {...field("name")}/></label>}
    <label>Email<input type="email" autoComplete="email" {...field("email")}/></label>
    <label>Password<input type="password" autoComplete={signup ? "new-password" : "current-password"} minLength={signup ? 8 : undefined} {...field("password")}/></label>
    {error && <p className="form-error" role="alert">{error}</p>}
    <button className="primary-button full" disabled={busy}>{busy ? "Please wait…" : signup ? "Sign up" : "Sign in"}</button>
    <button type="button" className="link-button" onClick={() => { setMode(signup ? "login" : "register"); setError(""); }}>{signup ? "Already have an account? Sign in" : "New here? Create an account"}</button>
  </form></div>;
}
function Shell() {
  const [page, setPage] = useState("landing");
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(() => Boolean(store.get("token", "")));
  const [mobileNav, setMobileNav] = useState(false);
  function signOut() { store.set("token", null); setUser(null); }
  function onAuth({ token, user }) { store.set("token", token); setUser(user); }
  useEffect(() => {
    if (checking) api("/auth/me").then(setUser).catch(() => {}).finally(() => setChecking(false));
    window.addEventListener("cloudcost-signout", signOut);
    return () => window.removeEventListener("cloudcost-signout", signOut);
  }, []);
  if (page === "landing") return <Landing go={setPage}/>;
  if (checking) return <div className="auth-page">Loading…</div>;
  if (!user) return <AuthPage onAuth={onAuth} back={() => setPage("landing")}/>;
  const go = p => { setPage(p); setMobileNav(false); };
  return <div className="app-shell">{mobileNav && <button className="mobile-scrim" aria-label="Close navigation" onClick={() => setMobileNav(false)}/>}<div className={`mobile-sidebar ${mobileNav ? "open" : ""}`}><Sidebar page={page} setPage={go} signOut={() => { signOut(); go("landing"); }}/></div><main className="main-area"><button className="mobile-menu" aria-label="Open navigation" onClick={() => setMobileNav(!mobileNav)}><Menu/></button><div className="content">{page === "dashboard" && <Dashboard setPage={setPage} user={user}/>}{page === "calculator" && <CalculatorPage/>}{page === "compare" && <ComparePage/>}{page === "saved" && <SavedPage/>}{page === "about" && <HelpSupportPage setPage={setPage}/>}{page === "settings" && <SettingsPage/>}</div></main></div>;
}
export default function App() {
  return <SettingsProvider><Shell/></SettingsProvider>;
}
