import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, UserPlus, Check, X, Clock } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import UserCard from '../components/UserCard.jsx';

const TABS = [
  { id: 'friends', label: 'Друзья' },
  { id: 'requests', label: 'Заявки' },
  { id: 'find', label: 'Найти' },
];

export default function FriendsPage() {
  const {
    currentUser,
    users,
    acceptFriendRequest,
    rejectFriendRequest,
    sendFriendRequest,
    cancelOutgoingRequest,
  } = useApp();
  const [tab, setTab] = useState('friends');
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const friends = useMemo(
    () => users.filter((u) => currentUser?.friendIds.includes(u.id)),
    [users, currentUser?.friendIds],
  );
  const incoming = useMemo(
    () => users.filter((u) => currentUser?.pendingIncoming.includes(u.id)),
    [users, currentUser?.pendingIncoming],
  );
  const outgoing = useMemo(
    () => users.filter((u) => currentUser?.pendingOutgoing.includes(u.id)),
    [users, currentUser?.pendingOutgoing],
  );

  const findResults = useMemo(() => {
    if (!currentUser) return [];
    const q = query.trim().toLowerCase();
    return users.filter((u) => {
      if (u.id === currentUser.id) return false;
      if (!q) return true;
      return (
        u.username.toLowerCase().includes(q) ||
        u.name.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q)
      );
    });
  }, [users, query, currentUser]);

  if (!currentUser) return null;

  return (
    <div className="px-4 pt-6">
      <h1 className="text-3xl font-extrabold font-display mb-4">Друзья</h1>

      <div className="flex gap-2 mb-4">
        {TABS.map((t) => {
          const count =
            t.id === 'requests'
              ? incoming.length + outgoing.length
              : t.id === 'friends'
              ? friends.length
              : 0;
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
              {t.label}
              {count > 0 && (
                <span
                  className={`ml-1.5 inline-flex min-w-5 h-5 px-1 rounded-full text-[10px] items-center justify-center ${
                    tab === t.id ? 'bg-white/25 text-white' : 'bg-primary-light text-primary'
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {tab === 'friends' && (
        <div className="flex flex-col gap-3">
          {friends.length === 0 && <Empty emoji="🫶" text="У тебя пока нет друзей. Найди их во вкладке «Найти»." />}
          {friends.map((u) => (
            <UserCard
              key={u.id}
              user={u}
              action={
                <button
                  onClick={() => navigate(`/create?to=${u.id}`)}
                  className="pinky-btn-primary !px-3 !py-2 text-xs"
                >
                  Поставить условие
                </button>
              }
            />
          ))}
        </div>
      )}

      {tab === 'requests' && (
        <div className="flex flex-col gap-5">
          <Section title="Входящие" count={incoming.length}>
            {incoming.length === 0 && <Empty emoji="📭" text="Входящих заявок нет" small />}
            {incoming.map((u) => (
              <UserCard
                key={u.id}
                user={u}
                action={
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => acceptFriendRequest(u.id)}
                      className="w-9 h-9 rounded-xl bg-success text-white flex items-center justify-center shadow-soft hover:brightness-105"
                      aria-label="Принять"
                    >
                      <Check size={18} strokeWidth={3} />
                    </button>
                    <button
                      onClick={() => rejectFriendRequest(u.id)}
                      className="w-9 h-9 rounded-xl bg-white border-2 border-gray-200 text-muted flex items-center justify-center hover:border-danger hover:text-danger"
                      aria-label="Отклонить"
                    >
                      <X size={18} strokeWidth={3} />
                    </button>
                  </div>
                }
              />
            ))}
          </Section>

          <Section title="Исходящие" count={outgoing.length}>
            {outgoing.length === 0 && <Empty emoji="✉️" text="Исходящих заявок нет" small />}
            {outgoing.map((u) => (
              <UserCard
                key={u.id}
                user={u}
                action={
                  <button
                    onClick={() => cancelOutgoingRequest(u.id)}
                    className="chip bg-warning/15 text-warning hover:bg-warning hover:text-white transition-all"
                  >
                    <Clock size={12} /> Ожидает
                  </button>
                }
              />
            ))}
          </Section>
        </div>
      )}

      {tab === 'find' && (
        <div>
          <div className="relative mb-4">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-muted"
            />
            <input
              type="text"
              placeholder="@никнейм или имя"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pinky-input pl-11"
            />
          </div>
          <div className="flex flex-col gap-3">
            {findResults.length === 0 && <Empty emoji="🔍" text="Никого не нашли" />}
            {findResults.map((u) => {
              const isFriend = currentUser.friendIds.includes(u.id);
              const isOutgoing = currentUser.pendingOutgoing.includes(u.id);
              const isIncoming = currentUser.pendingIncoming.includes(u.id);
              let action = (
                <button
                  onClick={() => sendFriendRequest(u.id)}
                  className="pinky-btn-primary !px-3 !py-2 text-xs"
                >
                  <UserPlus size={14} /> Добавить
                </button>
              );
              if (isFriend) {
                action = (
                  <span className="chip bg-success/15 text-success">
                    <Check size={12} /> В друзьях
                  </span>
                );
              } else if (isOutgoing) {
                action = (
                  <span className="chip bg-warning/15 text-warning">
                    <Clock size={12} /> Заявка отправлена
                  </span>
                );
              } else if (isIncoming) {
                action = (
                  <button
                    onClick={() => acceptFriendRequest(u.id)}
                    className="pinky-btn-secondary !px-3 !py-2 text-xs"
                  >
                    <Check size={14} /> Принять
                  </button>
                );
              }
              return <UserCard key={u.id} user={u} action={action} />;
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function Section({ title, count, children }) {
  return (
    <div>
      <div className="text-xs font-extrabold text-muted uppercase tracking-wider mb-2 px-1">
        {title} {count > 0 && <span className="text-primary">({count})</span>}
      </div>
      <div className="flex flex-col gap-2.5">{children}</div>
    </div>
  );
}

function Empty({ emoji, text, small = false }) {
  return (
    <div className={`pinky-card text-center ${small ? 'py-5' : 'py-8'}`}>
      <div className={small ? 'text-3xl mb-1' : 'text-4xl mb-2'}>{emoji}</div>
      <div className="text-muted font-bold text-sm">{text}</div>
    </div>
  );
}
