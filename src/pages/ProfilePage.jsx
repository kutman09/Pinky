import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { LogOut, Pencil, Check } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import PointsBadge from '../components/PointsBadge.jsx';
import DealCard from '../components/DealCard.jsx';
import { BADGES } from '../data/mockData.js';

export default function ProfilePage() {
  const { userId } = useParams();
  const { currentUser, getUser, deals, logout, updateRole } = useApp();
  const navigate = useNavigate();

  const user = userId ? getUser(userId) : currentUser;
  const isMe = !!user && currentUser?.id === user.id;

  const [editingRole, setEditingRole] = useState(false);
  const [roleDraft, setRoleDraft] = useState(user?.role || '');

  const userDeals = useMemo(
    () => deals.filter((d) => d.fromId === user?.id || d.toId === user?.id),
    [deals, user?.id],
  );
  const completed = userDeals.filter((d) => d.status === 'done').length;

  if (!user) {
    return (
      <div className="px-4 pt-10 text-center">
        <div className="text-5xl mb-2">👤</div>
        <div className="font-extrabold">Пользователь не найден</div>
        <button onClick={() => navigate('/home')} className="pinky-btn-primary mt-4">
          На главную
        </button>
      </div>
    );
  }

  const earnedBadgeIds = computeBadges(user, completed);

  const saveRole = () => {
    if (roleDraft.trim()) updateRole(roleDraft.trim());
    setEditingRole(false);
  };

  return (
    <div className="px-4 pt-5">
      <div className="pinky-card flex flex-col items-center text-center !p-6">
        <div className="w-24 h-24 rounded-full bg-primary-light flex items-center justify-center text-6xl shadow-soft mb-2">
          {user.avatar}
        </div>
        <h1 className="text-2xl font-extrabold font-display">{user.name}</h1>
        <div className="text-muted font-bold text-sm">{user.username}</div>

        <div className="mt-3 flex items-center gap-2">
          {editingRole && isMe ? (
            <>
              <input
                value={roleDraft}
                onChange={(e) => setRoleDraft(e.target.value)}
                className="pinky-input !py-2 !px-3 text-sm max-w-[160px]"
                autoFocus
                maxLength={24}
              />
              <button
                onClick={saveRole}
                className="w-9 h-9 rounded-xl bg-primary text-white flex items-center justify-center"
              >
                <Check size={18} />
              </button>
            </>
          ) : (
            <>
              <span className="chip bg-primary-light text-primary">{user.role}</span>
              {isMe && (
                <button
                  onClick={() => {
                    setRoleDraft(user.role);
                    setEditingRole(true);
                  }}
                  className="text-muted hover:text-primary"
                  aria-label="Изменить роль"
                >
                  <Pencil size={14} />
                </button>
              )}
              <span className="chip bg-bg text-muted">
                {user.age} лет · {user.city}
              </span>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 mt-4">
        <Stat title="Pinky" value={user.points} />
        <Stat title="Репутация" value={`${user.reputation}%`} />
        <Stat title="Выполнено" value={completed} />
      </div>

      <div className="mt-4">
        <PointsBadge user={user} big />
      </div>

      <div className="mt-5">
        <h2 className="text-lg font-extrabold font-display mb-2">Бейджи</h2>
        <div className="grid grid-cols-2 gap-2.5">
          {BADGES.map((b) => {
            const earned = earnedBadgeIds.includes(b.id);
            return (
              <div
                key={b.id}
                className={`pinky-card !p-3 text-center transition-all ${
                  earned
                    ? 'border-2 border-accent !bg-accent/20'
                    : 'opacity-50 grayscale'
                }`}
              >
                <div className="text-3xl mb-1">{b.emoji}</div>
                <div className="font-extrabold text-ink text-sm">{b.title}</div>
                <div className="text-xs text-muted font-semibold">{b.desc}</div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-5">
        <h2 className="text-lg font-extrabold font-display mb-2">История условий</h2>
        <div className="flex flex-col gap-3">
          {userDeals.length === 0 && (
            <div className="pinky-card text-center text-muted text-sm py-6">Условий пока нет</div>
          )}
          {userDeals.slice(0, 5).map((d) => (
            <DealCard key={d.id} deal={d} />
          ))}
        </div>
      </div>

      {isMe && (
        <button
          onClick={() => {
            logout();
            navigate('/login');
          }}
          className="pinky-btn-outline w-full mt-6"
        >
          <LogOut size={16} /> Выйти
        </button>
      )}
    </div>
  );
}

function Stat({ title, value }) {
  return (
    <div className="pinky-card !p-3 text-center">
      <div className="text-xs text-muted font-extrabold uppercase tracking-wider">{title}</div>
      <div className="text-xl font-extrabold text-ink mt-0.5">{value}</div>
    </div>
  );
}

function computeBadges(user, completed) {
  const ids = [];
  ids.push('b5');
  if (completed >= 1) ids.push('b1');
  if (completed >= 5) ids.push('b2');
  if (completed >= 3) ids.push('b3');
  if (user.reputation >= 90) ids.push('b4');
  return ids;
}
