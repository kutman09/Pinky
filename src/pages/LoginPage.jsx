import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { Sparkles, Shield, RotateCcw } from 'lucide-react';

export default function LoginPage() {
  const { users, login, resetDemo } = useApp();
  const navigate = useNavigate();

  const handleLogin = (id) => {
    login(id);
    navigate('/home');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary-light via-bg to-bg">
      <div className="max-w-md mx-auto px-5 pt-12 pb-10 page-enter">
        <div className="text-center mb-7">
          <div className="text-6xl mb-2 animate-pulse">🤙</div>
          <h1 className="text-5xl font-extrabold font-display text-ink">Pinky</h1>
          <p className="text-muted font-bold mt-2">
            Ставь условия. Держи слово. Получай награды.
          </p>
        </div>

        <div className="pinky-card mb-4">
          <div className="text-xs font-extrabold text-muted uppercase tracking-wider mb-3">
            Выбери аккаунт для демо
          </div>
          <div className="flex flex-col gap-2.5">
            {users.map((u) => (
              <button
                key={u.id}
                onClick={() => handleLogin(u.id)}
                className="flex items-center gap-3 p-3 rounded-2xl bg-bg hover:bg-primary-light transition-all active:scale-[0.98] text-left"
              >
                <div className="w-12 h-12 rounded-full bg-white shadow-soft flex items-center justify-center text-2xl">
                  {u.avatar}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-extrabold text-ink truncate">{u.name}</div>
                  <div className="text-xs text-muted font-semibold truncate">
                    {u.username} · {u.role}, {u.age} лет
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className="chip bg-primary-light text-primary">
                    <Sparkles size={12} /> {u.points}
                  </span>
                  <span className="chip bg-secondary/15 text-secondary">
                    <Shield size={12} /> {u.reputation}%
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={resetDemo}
          className="w-full text-xs text-muted font-bold flex items-center justify-center gap-1 py-2 hover:text-primary transition-all"
        >
          <RotateCcw size={14} /> Сбросить демо-данные
        </button>

        <div className="text-center text-xs text-muted font-bold mt-6">
          🏆 Хакатон-демо · Pinky — ставь условия, держи слово
        </div>
      </div>
    </div>
  );
}
