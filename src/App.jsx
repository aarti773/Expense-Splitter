import { Logout } from './auth/AuthGate'
import {
  ArrowLeft,
  ArrowUpRight,
  CircleHelp,
  GitFork,
  LayoutGrid,
  MapPin,
  ReceiptText,
  Scale,
  UsersRound,
  X,
} from 'lucide-react'
import { useRef, useSyncExternalStore } from 'react'
import campus from './campus.svg'

const sections = [
  {
    id: 'groups',
    name: 'Groups',
    subtitle: 'People you share costs with.',
    icon: UsersRound,
    color: 'bg-[#dcf5e9] text-[#08795d]',
    title: 'No groups yet',
    description:
      'Groups for roommates, mess tables and trips will appear here.',
  },
  {
    id: 'expenses',
    name: 'Expenses',
    subtitle: 'Shared bills and payment history.',
    icon: ReceiptText,
    color: 'bg-[#eeeaff] text-[#7253b5]',
    title: 'No expenses yet',
    description:
      'Shared bills for canteen runs, groceries and more will appear here.',
  },
  {
    id: 'balances',
    name: 'Balances',
    subtitle: 'Outstanding shares and settlement history.',
    icon: Scale,
    color: 'bg-[#fff0d9] text-[#aa5b0b]',
    title: 'No balances yet',
    description:
      'Once expenses are split, you’ll see who owes whom and any settlements here.',
  },
]

const pages = [
  { id: 'dashboard', name: 'Dashboard', icon: LayoutGrid },
  ...sections,
]

function subscribe(onChange) {
  function navigate() {
    onChange()
    window.scrollTo(0, 0)
  }
  window.addEventListener('hashchange', navigate)
  return () => window.removeEventListener('hashchange', navigate)
}

function Guide() {
  const dialog = useRef(null)
  return (
    <>
      <button
        type="button"
        onClick={() => dialog.current.showModal()}
        className="flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full border border-stone-200 text-sm font-semibold hover:bg-stone-50 sm:px-4"
      >
        <CircleHelp size={18} aria-hidden="true" />
        <span className="max-sm:sr-only">How it works</span>
      </button>
      <dialog
        aria-labelledby="guide-title"
        ref={dialog}
        className="m-auto w-[min(90%,28rem)] rounded-3xl p-7 text-inherit backdrop:bg-emerald-950/40"
      >
        <div className="flex items-center justify-between">
          <h2 id="guide-title" className="text-xl font-bold">
            How it works
          </h2>
          <button
            type="button"
            aria-label="Close guide"
            onClick={() => dialog.current.close()}
            className="rounded-full p-3 hover:bg-stone-100"
          >
            <X size={20} />
          </button>
        </div>
        <p className="my-4">
          You can explore the sections, but adding or saving group or expense
          data isn’t available yet.
        </p>
        <ol className="list-decimal space-y-3 pl-5 text-sm leading-6">
          <li>Groups will bring roommates or trip members together.</li>
          <li>Expenses will show who paid and how the bill was split.</li>
          <li>Balances will show who owes whom and track settlements.</li>
        </ol>
      </dialog>
    </>
  )
}

function Header({ current }) {
  return (
    <header className="border-b border-black/6 bg-white">
      <div className="wrapper flex flex-wrap items-center justify-between gap-y-3 py-4 lg:py-5">
        <a href="#dashboard" className="flex items-center gap-3">
          <span className="rounded-[14px] bg-emerald-800 p-2.5 text-white">
            <GitFork className="rotate-90" aria-hidden="true" />
          </span>
          <div className="font-extrabold tracking-tight text-lg">
            Expense Splitter
            <span className="block text-[10px] tracking-[.16em] text-emerald-800 uppercase">
              IITR Hostel Edition
            </span>
          </div>
        </a>
        <nav
          aria-label="Main"
          className="flex max-xl:order-last max-xl:w-full xl:gap-1"
        >
          {pages.map(({ id, name, icon: Icon }) => (
            <a
              key={id}
              href={`#${id}`}
              aria-current={id === current ? 'page' : undefined}
              className="flex flex-1 flex-col items-center justify-center gap-1 rounded-xl py-2 text-[11px] font-semibold text-slate-600 hover:bg-stone-100 aria-[current]:bg-emerald-50 aria-[current]:text-emerald-800 sm:flex-row sm:gap-2 sm:px-4 sm:py-3 sm:text-sm"
            >
              <Icon size={17} aria-hidden="true" />
              {name}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-1">
          <Guide />
          <Logout />
        </div>
      </div>
    </header>
  )
}

function EmptyState({ section: { icon: Icon, color, title, description } }) {
  return (
    <div className="flex flex-col items-center px-3 py-8 text-center">
      <div className={`rounded-3xl p-5 ${color}`}>
        <Icon size={36} strokeWidth={1.7} aria-hidden="true" />
      </div>
      <h3 className="mt-5 text-lg font-bold tracking-tight">{title}</h3>
      <p className="mt-2 max-w-64 text-sm leading-6 text-slate-600">
        {description}
      </p>
    </div>
  )
}

export default function App() {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash)
  const page = pages.find(({ id }) => hash === `#${id}`) ?? pages[0]
  const dashboard = page.id === 'dashboard'

  return (
    <>
      <Header current={page.id} />
      <main className="wrapper py-6 sm:py-10" aria-live="polite">
        <div className="relative overflow-hidden rounded-3xl bg-[#dff4ea]">
          <div className="relative z-10 px-6 pt-7 sm:px-10 md:w-1/2 md:py-16">
            <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[.13em] text-emerald-800">
              <MapPin size={16} aria-hidden="true" /> IIT Roorkee
            </p>
            <h1 className="mt-4 text-4xl font-extrabold tracking-tight sm:text-5xl">
              {page.name}
            </h1>
            <p className="mt-4 leading-6 text-[#3c6259]">
              {dashboard
                ? 'Your hostel groups, shared bills and settlements in one place.'
                : page.subtitle}
            </p>
          </div>
          <img
            src={campus}
            alt=""
            className="ml-auto w-full md:absolute md:bottom-0 md:right-0 md:w-[54%]"
          />
        </div>
        {dashboard ? (
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {sections.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                className="panel group hover:border-emerald-600"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold tracking-tight">
                    {section.name}
                  </h2>
                  <ArrowUpRight
                    aria-hidden="true"
                    size={20}
                    className="text-slate-500 group-hover:text-emerald-800"
                  />
                </div>
                <EmptyState section={section} />
              </a>
            ))}
          </div>
        ) : (
          <section className="panel mt-6">
            <h2 className="text-xl font-bold">
              {page.id === 'balances' ? 'Balances and settlements' : page.name}
            </h2>
            <EmptyState section={page} />
            <a
              className="inline-flex items-center gap-2 py-3 font-semibold text-emerald-800 hover:underline"
              href="#dashboard"
            >
              <ArrowLeft size={18} aria-hidden="true" /> Back to dashboard
            </a>
          </section>
        )}
      </main>
    </>
  )
}
