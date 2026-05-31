import { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext.jsx';
import DealCard from '../components/DealCard.jsx';

const TABS = [
  { id: 'active', label: 'Активные' },
  { id: 'done', label: 'Завершённые' },
  { id: 'all', label: 'Все' },
];

export default function DealsPage() {
  const { currentUser, deals } = useApp();
  const [tab, setTab] = useState('active');

  const myDeals = useMemo(
    () => deals.filter((d) => d.fromId === currentUser?.id || d.toId === currentUser?.id),
    [deals, currentUser?.id],
  );

  const filtered = useMemo(() => {
    switch (tab) {
      case 'active':
        return myDeals.filter((d) =>
          ['active', 'pending', 'review'].includes(d.status),
        );
      case 'done':
        return myDeals.filter((d) =>
          ['done', 'failed', 'rejected'].includes(d.status),
        );
      default:
        return myDeals;
    }
  }, [tab, myDeals]);

  if (!currentUser) return null;

  return (
    <div className="px-4 pt-6">
      <h1 className="text-3xl font-extrabold font-display mb-1">Условия</h1>
      <p className="text-sm text-muted font-bold mb-4">
        Всего: {myDeals.length} · Pinky Points можно зарабатывать здесь 💎
      </p>

      <div className="flex gap-2 mb-4">
        {TABS.map((t) => {
          const count =
            t.id === 'active'
              ? myDeals.filter((d) => ['active', 'pending', 'review'].includes(d.status)).length
              : t.id === 'done'
              ? myDeals.filter((d) => ['done', 'failed', 'rejected'].includes(d.status)).length
              : myDeals.length;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex-1 py-2.5 rounded-xl font-extrabold text-sm transition-all ${
                tab === t.id
                  ? 'bg-primary text-white shadow-pop'
                  : 'bg-white text-muted shadow-soft'
              }`}
            >
              {t.label}{' '}
              <span
                className={`ml-1 inline-flex min-w-5 h-5 px-1 rounded-full text-[10px] items-center justify-center ${
                  tab === t.id ? 'bg-white/25 text-white' : 'bg-primary-light text-primary'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-col gap-3">
        {filtered.length === 0 && (
          <div className="pinky-card text-center py-10">
            <div className="text-5xl mb-2">🌱</div>
            <div className="font-extrabold text-ink">Тут пока пусто</div>
            <div className="text-sm text-muted">Создай новое условие — нажми ➕ внизу</div>
          </div>
        )}
        {filtered.map((d) => (
          <DealCard key={d.id} deal={d} />
        ))}
      </div>
    </div>
  );
}
