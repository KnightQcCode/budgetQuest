import { useLocation, useNavigate } from 'react-router-dom'
import { LayoutDashboard, BarChart3, Trophy, User } from 'lucide-react'

const navItems = [
  { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { path: '/stats', icon: BarChart3, label: 'Stats' },
  { path: '/quests', icon: Trophy, label: 'Quêtes' },
  { path: '/profile', icon: User, label: 'Profil' },
]

export default function BottomNav() {
  const location = useLocation()
  const navigate = useNavigate()

  return (
    <nav className="fixed bottom-0 left-0 w-full z-50
      bg-white/90 backdrop-blur-2xl
      shadow-[0_-10px_40px_rgba(0,0,0,0.04)]
      rounded-t-[2rem]">
      <div className="flex justify-around items-center px-4 pb-6 pt-3">
        {navItems.map(item => {
          const active = location.pathname === item.path
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`flex flex-col items-center justify-center px-5 py-2 transition-all duration-300 ${
                active
                  ? 'bg-secondary/10 text-secondary rounded-[1.25rem] -translate-y-[2px]'
                  : 'text-slate-400 hover:text-secondary'
              }`}
            >
              <item.icon className="w-5 h-5" />
              <span className="font-body text-[11px] font-semibold uppercase tracking-wider mt-1">
                {item.label}
              </span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
