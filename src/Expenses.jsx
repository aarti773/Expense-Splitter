import { useEffect, useState } from 'react'
import { Link } from 'react-router'

function money(paise) {
  return '₹' + Math.floor(paise / 100).toLocaleString('en-IN') + '.' + String(paise % 100).padStart(2, '0')
}

function parseAmount(value) {
  if (!/^\d+(\.\d{1,2})?$/.test(value)) return 0
  const [whole, fraction = ''] = value.split('.')
  const amount = Number(whole + fraction.padEnd(2, '0'))
  return Number.isSafeInteger(amount) ? amount : 0
}

function AddExpense({ group, userId, supabase, refresh }) {
  const [title, setTitle] = useState('')
  const [value, setValue] = useState('')
  const [payer, setPayer] = useState(userId)
  const [excluded, setExcluded] = useState([])
  const [status, setStatus] = useState('')
  const members = group.group_members
  const participants = members.map(m => m.user_id).filter(id => !excluded.includes(id))
  const n = participants.length
  const amount = parseAmount(value)
  const busy = status === 'saving'
  const valid = title.trim() && amount && n

  async function submit(event) {
    event.preventDefault()
    if (!valid || busy) return
    setStatus('saving')
    try {
      const { error } = await supabase.rpc('add_equal_expense', {
        target_group: group.id, title: title.trim(), total_paise: amount, payer, participants,
      })
      if (error) throw error
      setTitle('')
      setValue('')
      setStatus('saved')
      refresh()
    } catch {
      setStatus('error')
    }
  }

  return <form onSubmit={submit} onChange={() => !busy && setStatus('')}
    className="mb-6 rounded-2xl border border-slate-200 bg-white p-5">
    <h2 className="mb-4 text-lg font-bold">Add expense</h2>
    <fieldset disabled={busy} className="grid gap-4 sm:grid-cols-2">
      <label className="sm:col-span-2">Description
        <input className="auth-input" required maxLength={200} placeholder="Evening chai"
          value={title} onChange={e => setTitle(e.target.value)}/>
      </label>
      <label>Amount (₹)
        <input className="auth-input" required inputMode="decimal" placeholder="0.00"
          value={value} onChange={e => setValue(e.target.value)}/>
        {value && !amount && <span className="text-sm text-red-800">Enter a positive amount with up to two decimal places.</span>}
      </label>
      <label>Paid by
        <select className="auth-input" value={payer} onChange={e => setPayer(e.target.value)}>
          {members.map(m => <option key={m.user_id} value={m.user_id}>{m.label}</option>)}
        </select>
      </label>
      <fieldset className="sm:col-span-2">
        <legend className="font-semibold">Split equally between</legend>
        {members.map(({ user_id: id, label }) => {
          const index = participants.indexOf(id)
          return <label key={id} className="flex items-center gap-3 py-2">
            <input type="checkbox" className="size-4 accent-emerald-800" checked={index >= 0}
              onChange={e => setExcluded(e.target.checked ? excluded.filter(x => x !== id) : [...excluded, id])}/>
            <span className="flex-1 wrap-anywhere">{label}</span>
            {index >= 0 && amount > 0 && money(Math.floor(amount / n) + (index < amount % n ? 1 : 0))}
          </label>
        })}
        {!n && <p>Select at least one person.</p>}
      </fieldset>
      <button disabled={!valid || busy} className="rounded-xl bg-emerald-800 p-3 font-semibold text-white disabled:opacity-50">
        {busy ? 'Saving…' : 'Save expense'}
      </button>
    </fieldset>
    {status === 'saved' && <p className="mt-3 text-emerald-800" role="status">Expense saved.</p>}
    {status === 'error' && <p className="mt-3 text-red-800" role="alert">Couldn’t confirm the expense. Check history before retrying.</p>}
  </form>
}

export function Expenses({ supabase, userId, preview = false }) {
  const [data, setData] = useState(null)
  const [selected, setSelected] = useState('')
  const [failed, setFailed] = useState(false)
  const [revision, setRevision] = useState(0)
  const refresh = () => setRevision(r => r + 1)

  useEffect(() => {
    let active = true
    async function load() {
      setFailed(false)
      try {
        const query = supabase.from('expenses')
          .select('id, group_id, description, paid_by, amount_paise, splits(user_id, amount_paise)')
          .order('created_at', { ascending: false })
        if (selected) query.eq('group_id', selected)
        if (preview) query.limit(3)
        const [groups, expenses] = await Promise.all([
          supabase.from('groups').select('id, name, group_members(user_id, profiles(display_name))')
            .order('created_at', { ascending: false }),
          query,
        ])
        if (groups.error || expenses.error) throw groups.error || expenses.error
        for (const group of groups.data) {
          group.group_members.sort((a, b) => a.user_id.localeCompare(b.user_id))
          for (const m of group.group_members) {
            m.label = m.user_id === userId ? 'You' : m.profiles?.display_name || 'Member ' + m.user_id.slice(0, 6)
          }
        }
        if (active) setData({ groups: groups.data, expenses: expenses.data, selected })
      } catch {
        if (active) setFailed(true)
      }
    }
    load()
    return () => { active = false }
  }, [supabase, userId, preview, selected, revision])

  const current = data?.groups.find(g => g.id === selected)
  return <div>
    {failed && <p role="alert">Couldn’t load expenses. <button className="underline" onClick={refresh}>Retry</button></p>}
    {!failed && !data && <p>Loading expenses…</p>}
    {!preview && data && (data.groups.length ? <label className="mb-4 block">Group
      <select className="auth-input bg-white" value={selected} onChange={e => setSelected(e.target.value)}>
        <option value="">All groups · Select a group to add an expense</option>
        {data.groups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
      </select>
    </label> : <Link className="underline" to="/groups">Create or join a group first</Link>)}
    {current && <AddExpense key={current.id} group={current} supabase={supabase} userId={userId} refresh={refresh}/>}
    {data && data.selected === selected && <section className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="mb-3 flex justify-between">
        <h2 className="text-lg font-bold">{preview ? 'Recent expenses' : 'Expense history'}</h2>
        {preview && <Link className="text-emerald-800 underline" to="/expenses">View all</Link>}
      </div>
      {!data.expenses.length && <p>No expenses recorded yet.</p>}
      {data.expenses.map(expense => {
        const group = data.groups.find(g => g.id === expense.group_id)
        const label = id => group?.group_members.find(m => m.user_id === id)?.label || 'Member'
        return <details key={expense.id} className="border-t border-slate-100 py-3 wrap-anywhere">
          <summary className="cursor-pointer">
            <strong>{expense.description} · {money(expense.amount_paise)}</strong>
            <p className="text-sm text-slate-600">{group?.name} · Paid by {label(expense.paid_by)}</p>
          </summary>
          {expense.splits.map(s => <p className="mt-2 text-sm" key={s.user_id}>{label(s.user_id)} · {money(s.amount_paise)}</p>)}
        </details>
      })}
    </section>}
  </div>
}
