import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, Plus, Users as UsersIcon } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import PointsBadge from '../components/PointsBadge.jsx';
import DealCard from '../components/DealCard.jsx';

const FILTERS = [
  { id: 'all', label: 'Все' },
  { id: 'incoming', label: 'Входящие' },
  { id: 'outgoing', label: 'Исходящие' },
  { id: 'review', label: 'На проверке' },
];

export default function HomePage() {
  const { currentUser, deals } = useApp();
  const [filter, setFilter] = useState('all');
  const navigate = useNavigate();

  const myDeals = useMemo(
    () =>
      deals
        .filter((d) => d.fromId === currentUser?.id || d.toId === currentUser?.id)
        .filter((d) => d.status !== 'done' && d.status !== 'failed' && d.status !== 'rejected'),
    [deals, currentUser?.id],
  );

  const filtered = useMemo(() => {
    if (!currentUser) return [];
    switch (filter) {
      case 'incoming':
        return myDeals.filter((d) => d.toId === currentUser.id);
      case 'outgoing':
        return myDeals.filter((d) => d.fromId === currentUser.id);
      case 'review':
        return myDeals.filter((d) => d.status === 'review');
      default:
        return myDeals;
    }
  }, [filter, myDeals, currentUser]);

  const incomingFriends = currentUser?.pendingIncoming?.length || 0;
  const pendingDealsForMe = useMemo(
    () => deals.filter((d) => d.toId === currentUser?.id && d.status === 'pending').length,
    [deals, currentUser?.id],
  );
  const reviewForMe = useMemo(
    () => deals.filter((d) => d.fromId === currentUser?.id && d.status === 'review').length,
    [deals, currentUser?.id],
  );
  const notif = incomingFriends + pendingDealsForMe + reviewForMe;

  if (!currentUser) return null;

  return (
    <div className="px-4 pt-5">
      <header className="flex items-center gap-3 mb-4">
        <Link to="/profile" className="shrink-0">
          <div className="w-12 h-12 rounded-full bg-white shadow-soft flex items-center justify-center text-2xl">
            {currentUser.avatar}
          </div>
        </Link>
        <div className="flex-1 min-w-0">
          <div className="text-xs text-muted font-bold">Привет 👋</div>
          <div className="font-extrabold text-ink truncate">
            {currentUser.name.split(' ')[0]}!
          </div>
        </div>
        <button
          onClick={() => navigate('/deals')}
          className="relative w-11 h-11 rounded-full bg-white shadow-soft flex items-center justify-center text-ink hover:text-primary transition-all"
          aria-label="Уведомления"
        >
          <Bell size={20} />
          {notif > 0 && (
            <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-primary text-white text-[10px] font-extrabold flex items-center justify-center">
              {notif}
            </span>
          )}
        </button>
      </header>

      <PointsBadge user={currentUser} big />

      {incomingFriends > 0 && (
        <Link
          to="/friends"
          className="mt-4 block bg-accent/60 border-2 border-accent rounded-2xl p-3.5 hover:brightness-105 transition-all"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center">
              <UsersIcon size={20} className="text-ink" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-extrabold text-ink">
                У тебя {incomingFriends}{' '}
                {incomingFriends === 1 ? 'заявка в друзья' : 'заявок в друзья'} 🤝
              </div>
              <div className="text-xs font-bold text-ink/70">Перейти и ответить →</div>
            </div>
          </div>
        </Link>
      )}

      <div className="mt-5 mb-3 flex items-center justify-between">
        <h2 className="text-xl font-extrabold font-display">Активные условия</h2>
        <Link to="/deals" className="text-xs font-bold text-primary">
          Все →
        </Link>
      </div>

      <div className="flex gap-2 overflow-x-auto -mx-4 px-4 pb-2 mb-3">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            className={`shrink-0 chip transition-all ${
              filter === f.id
                ? 'bg-primary text-white'
                : 'bg-white text-muted shadow-soft'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-3">
        {filtered.length === 0 && (
          <div className="pinky-card text-center py-10">
            <div className="text-5xl mb-2">🌱</div>
            <div className="font-extrabold text-ink">Пока тут пусто</div>
            <div className="text-sm text-muted">Создай первое условие — нажми на кнопку ➕ внизу</div>
          </div>
        )}
        {filtered.map((d) => (
          <DealCard key={d.id} deal={d} />
        ))}
      </div>

      <button
        onClick={() => navigate('/create')}
        className="fixed bottom-24 right-5 z-30 bg-primary text-white rounded-2xl shadow-pop px-5 py-3 font-extrabold flex items-center gap-2 active:scale-95 hover:brightness-105 max-md:hidden"
      >
        <Plus size={20} /> Новое условие
      </button>
    </div>
  );
}
