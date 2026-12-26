import { useState, type ReactNode } from 'react'
import { LayoutDashboard, FolderKanban, ListChecks, Users, IndianRupee, FileText, Lightbulb, ShieldCheck, Settings, Bell, Lock, Trash2 } from 'lucide-react'
import * as D from './data'

const ICONS = [LayoutDashboard, FolderKanban, ListChecks, Users, IndianRupee, FileText, Lightbulb, ShieldCheck, Settings]
const TODAY = new Date().toLocaleDateString('en-CA')
const STATUSES = ['To Do','In Progress','Under Review','Completed','On Hold']
const inr = (n: number) => '₹' + n.toLocaleString('en-IN')
const late = (t: D.Task) => t.status !== 'Completed' && t.due < TODAY
const uid = () => Math.random().toString(36).slice(2, 9)

type Field = { key: string; label: string; type?: string; options?: (string | [string, string])[] }
type Form = { title: string; fields: Field[]; save: (v: Record<string, string>) => void }

function Modal({ form, close }: { form: Form; close: () => void }) {
  const first = (f: Field) => f.options ? [f.options[0]].flat()[0] ?? '' : ''
  const [v, setV] = useState<Record<string, string>>(Object.fromEntries(form.fields.map(f => [f.key, first(f)])))
  return <div className="fixed inset-0 z-20 grid place-items-center bg-slate-900/50 p-4">
    <form className="card w-full max-w-sm space-y-3" onSubmit={e => { e.preventDefault(); form.save(v); close() }}>
      <h2 className="font-semibold">{form.title}</h2>
      {form.fields.map(f => <label key={f.key} className="block text-sm">{f.label}
        {f.options
          ? <select className="input" value={v[f.key]} onChange={e => setV({ ...v, [f.key]: e.target.value })}>{f.options.map(o => { const [id, text] = Array.isArray(o) ? o : [o, o]; return <option key={id} value={id}>{text}</option> })}</select>
          : <input required min={f.type === 'number' ? 1 : undefined} type={f.type ?? 'text'} className="input" value={v[f.key]} onChange={e => setV({ ...v, [f.key]: e.target.value })} />}
      </label>)}
      <div className="flex justify-end gap-2"><button type="button" className="ghost" onClick={close}>Cancel</button><button className="btn">Save</button></div>
    </form>
  </div>
}

const Bar = ({ n }: { n: number }) => <div className="h-2 rounded bg-slate-100"><div className={`h-2 rounded ${n > 85 ? 'bg-amber-500' : 'bg-teal-600'}`} style={{ width: `${Math.min(n, 100)}%` }} /></div>
const Tag = ({ children }: { children: ReactNode }) => <span className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">{children}</span>
const Grid = ({ children }: { children: ReactNode }) => <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{children}</div>
const Stat = ({ label, value }: { label: string; value: ReactNode }) => <div className="card"><p className="text-sm text-slate-500">{label}</p><p className="text-2xl font-semibold">{value}</p></div>
const Table = ({ head, rows }: { head: string[]; rows: ReactNode[][] }) => <div className="card overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr>{head.map(h => <th key={h} className="p-2">{h}</th>)}</tr></thead><tbody>{rows.map((r, i) => <tr key={i} className="border-t border-slate-100">{r.map((c, j) => <td key={j} className="p-2">{c}</td>)}</tr>)}</tbody></table>{!rows.length && <p className="p-2 text-sm text-slate-500">Nothing here yet.</p>}</div>

export default function App() {
  const [users, setUsers] = useState(D.USERS)
  const [meId, setMe] = useState('u1')
  const [page, setPage] = useState<D.Module>('Overview')
  const [projects, setProjects] = useState(D.PROJECTS)
  const [tasks, setTasks] = useState(D.TASKS)
  const [entries, setEntries] = useState(D.ENTRIES)
  const [org, setOrg] = useState('NorthStar Operations Pvt. Ltd.')
  const [log, setLog] = useState<string[]>([])
  const [form, setForm] = useState<Form | null>(null)
  const [filter, setFilter] = useState('All')
  const [bell, setBell] = useState(false)
  const [target, setTarget] = useState('u2')

  const me = users.find(u => u.id === meId)!
  const can = (m: D.Module, a: typeof D.ACTIONS[number] = 'view') => me.perms[m][a] && me.perms[m].view
  const finance = can('Financials') && me.flags.finance
  const myProjects = projects.filter(p => me.flags.allProjects || p.lead === me.name || tasks.some(t => t.project === p.id && t.owner === me.name))
  const myTasks = tasks.filter(t => myProjects.some(p => p.id === t.project))
  const overdue = myTasks.filter(late)
  const done = myTasks.length ? Math.round(myTasks.filter(t => t.status === 'Completed').length / myTasks.length * 100) : 0
  const names = users.filter(u => u.active).map(u => u.name)
  const audit = (s: string) => setLog(l => [`${new Date().toLocaleString('en-IN')}: ${me.name} ${s}`, ...l])
  const sum = (type: string, state: string) => entries.filter(e => e.type === type && e.state === state).reduce((a, e) => a + e.amount, 0)
  const net = sum('Revenue','Verified') - sum('Expense','Verified')
  const load = users.filter(u => u.active)

  const newTask = () => setForm({ title: 'Assign task', fields: [
    { key: 'title', label: 'Title' }, { key: 'project', label: 'Project', options: myProjects.map(p => [p.id, p.name]) },
    { key: 'owner', label: 'Assignee', options: names }, { key: 'priority', label: 'Priority', options: ['High','Medium','Low'] }, { key: 'due', label: 'Due date', type: 'date' }],
    save: v => { setTasks(t => [...t, { ...(v as Omit<D.Task,'id'|'status'>), id: uid(), status: 'To Do' }]); audit(`assigned “${v.title}”`) } })
  const newProject = () => setForm({ title: 'New project', fields: [
    { key: 'name', label: 'Name' }, { key: 'dept', label: 'Department' }, { key: 'lead', label: 'Lead', options: names }, { key: 'due', label: 'Deadline', type: 'date' }],
    save: v => { setProjects(p => [...p, { ...(v as Pick<D.Project,'name'|'dept'|'lead'|'due'>), id: uid(), status: 'On Track', progress: 0 }]); audit(`created project ${v.name}`) } })
  const newEntry = () => setForm({ title: 'Record entry', fields: [
    { key: 'label', label: 'Description' }, { key: 'type', label: 'Type', options: ['Revenue','Expense'] }, { key: 'amount', label: 'Amount (₹)', type: 'number' },
    { key: 'date', label: 'Date', type: 'date' }, { key: 'state', label: 'Basis', options: me.flags.approve ? ['Verified','Estimated'] : ['Estimated'] }],
    save: v => { setEntries(e => [...e, { ...(v as Omit<D.Entry,'id'|'amount'>), id: uid(), amount: Number(v.amount) }]); audit(`recorded ${v.label}`) } })
  const invite = () => setForm({ title: 'Invite employee', fields: [
    { key: 'name', label: 'Name' }, { key: 'role', label: 'Role' }, { key: 'dept', label: 'Department' }, { key: 'boss', label: 'Reports to', options: names }, { key: 'duty', label: 'Core responsibility' }],
    save: v => { setUsers(u => [...u, D.makeUser(uid(), v.name, v.role, v.dept, v.boss, v.duty, 0, 'staff')]); audit(`invited ${v.name}`) } })

  const exportCsv = () => {
    const q = (s: string) => `"${(/^[=+\-@]/.test(s) ? "'" + s : s).replace(/"/g, '""')}"`
    const csv = [['Task','Owner','Priority','Status','Due'], ...myTasks.map(t => [t.title, t.owner, t.priority, t.status, t.due])].map(r => r.map(q).join(',')).join('\n')
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv' })); a.download = 'opspilot-report.csv'; a.click()
  }

  const insights = [
    overdue.length && { issue: `${overdue.length} overdue task(s)`, kind: 'Measured Fact', proof: overdue.map(t => t.title).join(', '), why: 'Late work pushes project deadlines.', next: 'Reassign or re-date these tasks.', to: 'Tasks' as const },
    load.some(u => u.load > 85) && { issue: 'Team capacity bottleneck', kind: 'Measured Fact', proof: load.filter(u => u.load > 85).map(u => `${u.name} at ${u.load}%`).join(', '), why: 'Overloaded owners delay handoffs.', next: 'Move some work to people with spare capacity.', to: 'Team' as const },
    myProjects.some(p => p.status === 'At Risk' || p.status === 'Delayed') && { issue: 'Projects may miss deadlines', kind: 'AI-Assisted Projection', proof: myProjects.filter(p => p.status === 'At Risk' || p.status === 'Delayed').map(p => `${p.name}: ${p.progress}%, due ${p.due}`).join('; '), why: 'Slippage can affect clients and budget.', next: 'Hold a recovery review with each lead.', to: 'Projects' as const },
  ].filter(x => !!x).filter(x => can(x.to))

  const taskTable = (list: D.Task[], edit: boolean) => <Table head={['Task','Owner','Priority','Due','Status','']} rows={list.map(t => [
    t.title, t.owner, <Tag>{t.priority}</Tag>, <>{t.due} {late(t) && <span className="text-xs font-semibold text-red-600">Overdue</span>}</>,
    edit && can('Tasks','edit') ? <select aria-label="Status" className="input" value={t.status} onChange={e => setTasks(x => x.map(y => y.id === t.id ? { ...y, status: e.target.value } : y))}>{STATUSES.map(s => <option key={s}>{s}</option>)}</select> : t.status,
    edit && can('Tasks','delete') && <button aria-label="Delete task" onClick={() => { setTasks(x => x.filter(y => y.id !== t.id)); audit(`deleted “${t.title}”`) }}><Trash2 size={16} /></button>])} />

  const workload = <div className="card space-y-2"><h3 className="font-semibold">Team workload</h3>{load.map(u => <div key={u.id} className="text-sm">{u.name}, {u.load}%<Bar n={u.load} /></div>)}</div>

  const view = (): ReactNode => {
    if (!me.active || !can(page)) return <div className="card"><Lock /> <p>{me.active ? `Your role can’t view ${page}.` : 'Access has been revoked for this account.'}</p></div>
    switch (page) {
      case 'Overview': {
        const series = finance ? [D.REVENUE, D.EXPENSE] : [D.ONTIME]
        const max = finance ? 20 : 100
        return <>
          <div className="rounded-lg bg-teal-700 p-4 text-white"><b>Recommended next step:</b> {insights[0]?.next ?? 'You’re on track.'} {insights[0] && <button className="underline" onClick={() => setPage(insights[0].to)}>Open {insights[0].to}</button>}</div>
          <Grid><Stat label="Active projects" value={myProjects.filter(p => p.status !== 'Completed').length} /><Stat label="Task execution" value={done + '%'} /><Stat label="Overdue alerts" value={overdue.length} /><Stat label="Verified net profit" value={finance ? inr(net) : <><Lock size={18} className="inline" /> Restricted</>} /></Grid>
          <div className="grid gap-3 lg:grid-cols-2"><div className="card"><h3 className="font-semibold">{finance ? 'Revenue (teal) and expenses (grey), ₹ Lakhs' : 'On-time delivery %'}</h3>
            <p className="text-xs text-slate-500">Demo history</p>
            <div className="flex h-44 items-end gap-3">{D.MONTHS.map((m, i) => <div key={m} className="flex h-full flex-1 flex-col text-center text-xs"><div className="flex flex-1 items-end gap-1">{series.map((s, j) => <div key={j} title={String(s[i])} className={`flex-1 rounded-t ${j ? 'bg-slate-400' : 'bg-teal-600'}`} style={{ height: `${s[i] / max * 100}%` }} />)}</div>{m}</div>)}</div></div>{workload}</div>
          {can('Tasks') && taskTable(myTasks.filter(t => late(t) || (t.priority === 'High' && t.status !== 'Completed')), false)}
        </>
      }
      case 'Projects': return <>{can('Projects','create') && <button className="btn" onClick={newProject}>New project</button>}
        <Grid>{myProjects.map(p => <div key={p.id} className="card space-y-2 text-sm"><h3 className="font-semibold">{p.name}</h3><p>{p.dept}, led by {p.lead}</p>
          {can('Projects','edit') ? <select aria-label="Project status" className="input" value={p.status} onChange={e => setProjects(x => x.map(y => y.id === p.id ? { ...y, status: e.target.value } : y))}>{['On Track','Delayed','At Risk','Completed'].map(s => <option key={s}>{s}</option>)}</select> : <Tag>{p.status}</Tag>}
          <Bar n={p.progress} /><p>{p.progress}%, {tasks.filter(t => t.project === p.id).length} tasks, due {p.due}</p></div>)}</Grid></>
      case 'Tasks': return <><div className="flex flex-wrap gap-2">{['All', ...STATUSES].map(s => <button key={s} className={filter === s ? 'btn' : 'ghost'} onClick={() => setFilter(s)}>{s}</button>)}{can('Tasks','create') && <button className="btn ml-auto" onClick={newTask}>Assign task</button>}</div>{taskTable(myTasks.filter(t => filter === 'All' || t.status === filter), true)}</>
      case 'Team': return <>{can('Team','create') && me.flags.invite && <button className="btn" onClick={invite}>Invite employee</button>}
        <Grid>{users.map(u => <div key={u.id} className="card space-y-2 text-sm"><h3 className="font-semibold">{u.name} {!u.active && <Tag>Revoked</Tag>}</h3><p>{u.role}, {u.dept}<br />Reports to {u.boss}<br />{u.duty}</p><Bar n={u.load} /><p>{u.load}% capacity</p>
          {u.id !== me.id && <div className="flex gap-2">{can('Access') && <button className="ghost" onClick={() => { setTarget(u.id); setPage('Access') }}>Permissions</button>}{can('Access','edit') && <button className="ghost" onClick={() => { setUsers(x => x.map(y => y.id === u.id ? { ...y, active: !y.active } : y)); audit(`${u.active ? 'revoked' : 'restored'} ${u.name}`) }}>{u.active ? 'Revoke' : 'Restore'}</button>}</div>}</div>)}</Grid></>
      case 'Financials': return !finance ? <div className="card"><Lock /> Company-wide financial access is required.</div> : <>{can('Financials','create') && <button className="btn" onClick={newEntry}>Record entry</button>}
        <Grid><Stat label="Verified revenue" value={inr(sum('Revenue','Verified'))} /><Stat label="Verified expenses" value={inr(sum('Expense','Verified'))} /><Stat label="Verified net cash" value={inr(net)} /><Stat label="Estimated pipeline (net)" value={inr(sum('Revenue','Estimated') - sum('Expense','Estimated'))} /></Grid>
        <Table head={['Date','Description','Type','Amount','Basis']} rows={entries.map(e => [e.date, e.label, e.type, inr(e.amount), <Tag>{e.state}</Tag>])} /></>
      case 'Reports': return <><div className="flex gap-2">{me.flags.export && <><button className="btn" onClick={exportCsv}>Export CSV</button><button className="ghost" onClick={() => print()}>Print or save PDF</button></>}</div>
        <Grid><Stat label="Velocity (tasks completed)" value={myTasks.filter(t => t.status === 'Completed').length} /><Stat label="Delayed or at-risk projects" value={myProjects.filter(p => /Delayed|At Risk/.test(p.status)).length} /><Stat label="Average workload" value={Math.round(load.reduce((a, u) => a + u.load, 0) / load.length) + '%'} /></Grid>{taskTable(myTasks, false)}</>
      case 'Insights': return <div className="grid gap-3 lg:grid-cols-2">{insights.map(i => <div key={i.issue} className="card space-y-2 text-sm"><h3 className="font-semibold">{i.issue}</h3><p><Tag>{i.kind}</Tag> {i.proof}</p><p><b>Why it matters:</b> {i.why}</p><p><b>Recommended next step:</b> {i.next}</p><button className="ghost" onClick={() => setPage(i.to)}>Open {i.to}</button></div>)}</div>
      case 'Access': {
        const u = users.find(x => x.id === target)!
        const locked = u.id === me.id || !can('Access','edit')
        const patch = (p: Partial<D.User>) => { setUsers(x => x.map(y => y.id === u.id ? { ...y, ...p } : y)); audit(`changed permissions for ${u.name}`) }
        return <><select aria-label="Employee" className="input max-w-xs" value={target} onChange={e => setTarget(e.target.value)}>{users.map(x => <option key={x.id} value={x.id}>{x.name}</option>)}</select>
          {locked && <p className="text-sm text-amber-700">Read only. You can’t change your own permissions.</p>}
          <Table head={['Module', ...D.ACTIONS]} rows={D.MODULES.map(m => [m, ...D.ACTIONS.map(a => <input type="checkbox" aria-label={`${a} ${m}`} disabled={locked} checked={u.perms[m][a]} onChange={() => patch({ perms: { ...u.perms, [m]: { ...u.perms[m], [a]: !u.perms[m][a] } } })} />)])} />
          <div className="card flex flex-wrap gap-4 text-sm">{(Object.keys(D.FLAGS) as D.Flag[]).map(f => <label key={f}><input type="checkbox" disabled={locked} checked={u.flags[f]} onChange={() => patch({ flags: { ...u.flags, [f]: !u.flags[f] } })} /> {D.FLAGS[f]}</label>)}</div></>
      }
      case 'Settings': return <>
        <label className="card block text-sm">Organisation name<input className="input" disabled={!can('Settings','edit')} value={org} onChange={e => setOrg(e.target.value)} /></label>
        <p className="card text-sm">Multi-tenancy note: in production, isolate each organisation with PostgreSQL Row-Level Security on a tenant ID. This demo runs in the browser, so its permission checks are not real security.</p>
        <div className="card text-sm"><h3 className="font-semibold">Activity log</h3>{log.length ? log.map((l, i) => <p key={i}>{l}</p>) : <p>No administrative activity yet.</p>}</div></>
    }
  }

  return <div className="min-h-screen bg-slate-50 text-slate-800 md:flex">
    <aside className="flex flex-col gap-1 bg-[#0F1E36] p-3 text-slate-200 md:w-60 md:shrink-0">
      <p className="text-xl font-bold text-teal-400">OpsPilot</p>
      <select aria-label="Workspace" className="mb-2 rounded bg-white/10 p-1.5 text-sm [&>option]:text-black"><option>{org}</option></select>
      <nav className="flex gap-1 overflow-x-auto md:flex-col">{D.MODULES.map((m, i) => { const Icon = ICONS[i]; return can(m) && <button key={m} onClick={() => setPage(m)} className={`flex items-center gap-2 rounded-md px-3 py-2 text-sm whitespace-nowrap ${page === m ? 'bg-teal-600 text-white' : 'hover:bg-white/10'}`}><Icon size={16} />{m}</button> })}</nav>
      <label className="mt-auto pt-3 text-xs">Viewing as<select className="input text-slate-900" value={meId} onChange={e => { setMe(e.target.value); setPage('Overview'); setForm(null); setBell(false) }}>{users.map(u => <option key={u.id} value={u.id}>{u.name} ({u.role})</option>)}</select></label>
    </aside>
    <main className="min-w-0 flex-1">
      <header className="flex items-center gap-3 border-b border-slate-200 bg-white px-4 py-3"><h1 className="mr-auto text-lg font-semibold">{page}</h1>
        {me.active && can('Tasks','create') && <button className="btn" onClick={newTask}>New Task</button>}
        <button aria-label="Notifications" className="flex" onClick={() => setBell(!bell)}><Bell size={20} />{me.active && overdue.length > 0 && <span className="text-xs text-red-600">{overdue.length}</span>}</button></header>
      {bell && me.active && <div className="card m-4 text-sm">{overdue.length ? overdue.map(t => <p key={t.id}>Overdue: {t.title}</p>) : 'No new notifications.'}</div>}
      <div className="space-y-4 p-4">{view()}</div>
    </main>
    {form && <Modal form={form} close={() => setForm(null)} />}
  </div>
}
