import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Navigate, NavLink, Route, Routes } from 'react-router'
import { ArrowLeftRight, LayoutDashboard, ReceiptText, Split, Users } from 'lucide-react'
import { Dashboard, Groups, Expenses, Settlements } from './pages'
import './index.css'

const routes = [
  ['/', 'Dashboard', LayoutDashboard, Dashboard],
  ['/groups', 'Groups', Users, Groups],
  ['/expenses', 'Expenses', ReceiptText, Expenses],
  ['/settlements', 'Settlements', ArrowLeftRight, Settlements],
]

function App() {
  return <>
    <header className="bg-white border-b border-slate-200">
      <div className="wrap flex flex-wrap items-center justify-between">
        <div className="flex items-center gap-3 py-4">
          <Split className="bg-emerald-800 text-white rounded-xl p-2" size={42}/>
          <div className="font-bold text-lg leading-tight">Expense Splitter
            <div className="text-xs font-medium text-emerald-800">IITR Hostel Edition</div>
          </div>
        </div>
        <nav className="flex w-full justify-between md:w-auto md:gap-5">
          {routes.map(([path, label, Icon]) =>
            <NavLink key={path} to={path}><Icon size={17}/>{label}</NavLink>)}
        </nav>
      </div>
    </header>
    <main className="wrap py-6 md:py-10">
      <Routes>
        {routes.map(([path, label, , Page]) =>
          <Route key={path} path={path} element={<>
            <div className="flex items-center justify-between mb-5">
              <h1 className="text-2xl md:text-3xl font-bold tracking-tight">{label}</h1>
              <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900">Sample data</span>
            </div>
            <Page/>
          </>}/>)}
        <Route path="*" element={<Navigate to="/" replace/>}/>
      </Routes>
    </main>
  </>
}

createRoot(document.getElementById('root')).render(
  <StrictMode><BrowserRouter><App/></BrowserRouter></StrictMode>
)
