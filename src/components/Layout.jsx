import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { Home, Handshake, Plus, Users, User } from 'lucide-react';
import Toast from './Toast.jsx';

const NAV = [
  { to: '/home', label: 'Главная', icon: Home },
  { to: '/deals', label: 'Условия', icon: Handshake },
  { to: '/create', label: '', icon: Plus, big: true },
  { to: '/friends', label: 'Друзья', icon: Users },
  { to: '/profile', label: 'Профиль', icon: User },
];

export default function Layout() {
  const location = useLocation();
  return (
    <div className="min-h-screen bg-bg">
      <div className="max-w-md mx-auto pb-28 page-enter" key={location.pathname}>
        <Outlet />
      </div>

      <nav className="fixed bottom-0 inset-x-0 z-40">
        <div className="max-w-md mx-auto px-3 pb-3">
          <div className="bg-white rounded-2xl shadow-soft px-2 py-1.5 flex items-end justify-around border border-gray-100">
            {NAV.map(({ to, label, icon: Icon, big }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/home'}
                className={({ isActive }) =>
                  big
                    ? 'flex flex-col items-center justify-center -mt-7'
                    : `flex flex-col items-center justify-center px-3 py-2 rounded-xl transition-all ${
                        isActive ? 'text-primary' : 'text-muted'
                      }`
                }
              >
                {({ isActive }) =>
                  big ? (
                    <div
                      className={`w-14 h-14 rounded-full flex items-center justify-center shadow-pop transition-all ${
                        isActive ? 'bg-primary scale-105' : 'bg-primary'
                      }`}
                    >
                      <Icon size={28} className="text-white" strokeWidth={2.5} />
                    </div>
                  ) : (
                    <>
                      <Icon size={20} strokeWidth={isActive ? 2.6 : 2} />
                      <span className={`text-[10px] font-bold mt-0.5 ${isActive ? '' : 'opacity-80'}`}>
                        {label}
                      </span>
                    </>
                  )
                }
              </NavLink>
            ))}
          </div>
        </div>
      </nav>

      <Toast />
    </div>
  );
}
