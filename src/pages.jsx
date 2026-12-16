import { useState } from 'react'
import { Link } from 'react-router'
import { ArrowRight, BedDouble, Bike, Coffee, Pizza, Printer, TentTree, Utensils } from 'lucide-react'
import Campus from './Campus'

const groups = [
  ['Sarojini Bhawan', '4 roommates', BedDouble],
  ['Canteen crew', '6 friends', Coffee],
  ['Rishikesh weekend', '5 travellers', TentTree],
]

const expenses = [
  ['Midnight Maggi', 'Canteen crew', 'Aarti', '₹180', Utensils],
  ['Bike rental', 'Rishikesh weekend', 'Kabir', '₹800', Bike],
  ['Pizza night', 'Sarojini Bhawan', 'Meera', '₹640', Pizza],
  ['Lab printouts', 'Sarojini Bhawan', 'Aarti', '₹120', Printer],
]

function Panel({ title, to, children }) {
  return <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
    <div className="flex items-center justify-between gap-2 mb-2">
      <h2 className="text-lg font-bold">{title}</h2>
      {to && <Link className="flex items-center gap-1 text-sm font-semibold text-emerald-800 hover:underline" to={to}>
        View all <ArrowRight size={15}/>
      </Link>}
    </div>
    <ul className="divide-y divide-slate-100">{children}</ul>
  </section>
}

function Row({ icon: Icon, title, detail, children }) {
  return <li className="flex items-center gap-3 py-4 last:pb-1">
    <span className="tile"><Icon size={20}/></span>
    <div className="flex-1">
      <h3 className="font-semibold text-sm sm:text-base">{title}</h3>
      <p className="text-sm text-slate-600">{detail}</p>
    </div>
    {children}
  </li>
}

export function Groups({ preview = false }) {
  return <Panel title="Hostel & trip groups" to={preview && '/groups'}>
    {groups.map(([name, members, icon]) =>
      <Row key={name} title={name} icon={icon} detail={members}/>)}
  </Panel>
}

export function Expenses({ preview = false }) {
  const [group, setGroup] = useState('')
  const visible = preview ? expenses.slice(0, 3) : expenses.filter(row => !group || row[1] === group)
  return <>
    {!preview && <label className="block mb-4 text-sm">Group
      <select className="ml-3 p-2 rounded-lg bg-white border border-slate-300"
        value={group} onChange={event => setGroup(event.target.value)}>
        <option value="">All groups</option>
        {groups.map(([name]) => <option key={name}>{name}</option>)}
      </select>
    </label>}
    <Panel title={preview ? 'Recent expenses' : 'Expense history'} to={preview && '/expenses'}>
      {visible.map(([title, name, payer, amount, icon]) =>
        <Row key={title} title={title} icon={icon} detail={name + ' · Paid by ' + payer}>
          <strong>{amount}</strong>
        </Row>)}
    </Panel>
  </>
}

export function Settlements() {
  return <Panel title="Past payments">
    <Row title="Meera paid Aarti" icon={ArrowRight} detail="Sarojini Bhawan · 8 Dec">₹150</Row>
    <Row title="Aarti paid Kabir" icon={ArrowRight} detail="Rishikesh weekend · 6 Dec">₹300</Row>
  </Panel>
}

export function Dashboard({ name }) {
  return <>
    <section className="relative overflow-hidden rounded-3xl bg-emerald-950 text-white mb-6">
      <Campus/>
      <div className="relative p-6 sm:p-9 pb-32 sm:pb-9">
        <p className="text-xs font-bold tracking-widest text-emerald-200">IIT ROORKEE · DECEMBER</p>
        <h2 className="text-3xl font-bold mt-3 mb-6 tracking-tight wrap-anywhere sm:max-w-[55%]">
          {name ? `Welcome, ${name}!` : 'Your month on campus'}
        </h2>
        <div className="flex gap-10 text-sm text-emerald-100">
          <div>You owe<strong className="block text-2xl text-amber-200">₹320</strong></div>
          <div>You're owed<strong className="block text-2xl text-emerald-200">₹560</strong></div>
        </div>
      </div>
    </section>
    <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
      <Expenses preview/>
      <Groups preview/>
    </div>
  </>
}
