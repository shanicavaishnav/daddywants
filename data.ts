export const MODULES = ['Overview','Projects','Tasks','Team','Financials','Reports','Insights','Access','Settings'] as const
export type Module = typeof MODULES[number]
export const ACTIONS = ['view','create','edit','delete'] as const
export const FLAGS = { finance: 'Company-wide financials', allProjects: 'All projects', export: 'Export', invite: 'Invite', approve: 'Approve expenses' }
export type Flag = keyof typeof FLAGS
export type Perms = Record<Module, Record<typeof ACTIONS[number], boolean>>
export type User = { id: string; name: string; role: string; dept: string; boss: string; duty: string; load: number; active: boolean; perms: Perms; flags: Record<Flag, boolean> }
export type Project = { id: string; name: string; dept: string; lead: string; status: string; progress: number; due: string }
export type Task = { id: string; title: string; project: string; owner: string; priority: string; status: string; due: string }
export type Entry = { id: string; date: string; label: string; type: string; amount: number; state: string }

export function makeUser(id: string, name: string, role: string, dept: string, boss: string, duty: string, load: number, level: 'admin' | 'manager' | 'staff'): User {
  const admin = level === 'admin', mgr = level !== 'staff'
  const perms = Object.fromEntries(MODULES.map(m => {
    const hidden = !admin && (m === 'Access' || m === 'Settings' || (m === 'Financials' && !mgr))
    return [m, { view: !hidden, create: admin || (!hidden && (mgr || m === 'Tasks')), edit: admin || (!hidden && (mgr || m === 'Tasks')), delete: admin }]
  })) as Perms
  return { id, name, role, dept, boss, duty, load, active: true, perms, flags: { finance: admin, allProjects: mgr, export: mgr, invite: admin, approve: admin } }
}
export const USERS: User[] = [
  makeUser('u1','Ananya Rao','Founder & Admin','Leadership','—','Strategy and approvals',70,'admin'),
  makeUser('u2','Vikram Shah','Operations Manager','Operations','Ananya Rao','Delivery and vendors',92,'manager'),
  makeUser('u3','Meera Iyer','Executive','Operations','Vikram Shah','Field coordination',55,'staff'),
]
export const PROJECTS: Project[] = [
  { id:'p1', name:'Warehouse relocation', dept:'Operations', lead:'Vikram Shah', status:'Delayed', progress:45, due:'2026-12-20' },
  { id:'p2', name:'Vendor portal', dept:'Operations', lead:'Meera Iyer', status:'On Track', progress:70, due:'2027-02-15' },
  { id:'p3', name:'FY27 budget plan', dept:'Leadership', lead:'Ananya Rao', status:'At Risk', progress:30, due:'2027-01-10' },
]
export const TASKS: Task[] = [
  { id:'t1', title:'Sign transport contract', project:'p1', owner:'Vikram Shah', priority:'High', status:'In Progress', due:'2026-12-18' },
  { id:'t2', title:'Label inventory racks', project:'p1', owner:'Meera Iyer', priority:'Medium', status:'To Do', due:'2026-12-30' },
  { id:'t3', title:'Test vendor login', project:'p2', owner:'Meera Iyer', priority:'Low', status:'Completed', due:'2026-12-15' },
  { id:'t4', title:'Review cost forecast', project:'p3', owner:'Ananya Rao', priority:'High', status:'Under Review', due:'2026-12-23' },
]
export const ENTRIES: Entry[] = [
  { id:'e1', date:'2026-12-05', label:'Client retainers', type:'Revenue', amount:1850000, state:'Verified' },
  { id:'e2', date:'2026-12-10', label:'Payroll', type:'Expense', amount:920000, state:'Verified' },
  { id:'e3', date:'2027-01-15', label:'Pipeline: new contract', type:'Revenue', amount:600000, state:'Estimated' },
]
// Illustrative demo history
export const MONTHS = ['Jul','Aug','Sep','Oct','Nov','Dec']
export const REVENUE = [14.2,15.1,15.8,16.4,17.9,18.5], EXPENSE = [10.8,11.2,11.0,12.1,12.4,9.2], ONTIME = [82,85,80,88,86,78]
