import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { DEAL_TYPES, REWARD_TYPES } from '../data/mockData.js';

function defaultDeadline() {
  const d = new Date();
  d.setDate(d.getDate() + 7);
  return d.toISOString().slice(0, 10);
}

export default function CreateDealPage() {
  const { currentUser, users, createDeal } = useApp();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const initialTo = params.get('to') || '';

  const friends = useMemo(
    () => users.filter((u) => currentUser?.friendIds.includes(u.id)),
    [users, currentUser?.friendIds],
  );

  const [form, setForm] = useState({
    toId: initialTo || friends[0]?.id || '',
    title: '',
    description: '',
    type: 'task',
    reward: '',
    rewardType: 'money',
    deadline: defaultDeadline(),
  });
  const [error, setError] = useState('');

  useEffect(() => {
    if (!form.toId && friends[0]) {
      setForm((f) => ({ ...f, toId: friends[0].id }));
    }
  }, [friends, form.toId]);

  const points = DEAL_TYPES.find((t) => t.id === form.type)?.points || 50;

  const submit = (e) => {
    e.preventDefault();
    if (!form.toId) return setError('Выбери получателя');
    if (!form.title.trim()) return setError('Введи название условия');
    if (!form.reward.trim()) return setError('Опиши награду');
    if (!form.deadline) return setError('Выбери дедлайн');
    setError('');
    createDeal({ ...form, points });
    navigate('/deals');
  };

  if (!currentUser) return null;

  return (
    <div className="px-4 pt-5 pb-6">
      <div className="flex items-center gap-2 mb-3">
        <button
          onClick={() => navigate(-1)}
          className="w-10 h-10 rounded-full bg-white shadow-soft flex items-center justify-center text-ink hover:text-primary"
        >
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-2xl font-extrabold font-display">Новое условие</h1>
      </div>

      {friends.length === 0 ? (
        <div className="pinky-card text-center py-10 mt-4">
          <div className="text-5xl mb-2">🫶</div>
          <div className="font-extrabold text-ink">Сначала добавь друзей</div>
          <div className="text-sm text-muted mb-4">
            Условия можно ставить только тем, кто у тебя в друзьях
          </div>
          <button onClick={() => navigate('/friends')} className="pinky-btn-primary">
            Перейти к друзьям
          </button>
        </div>
      ) : (
        <form onSubmit={submit} className="flex flex-col gap-4 mt-2">
          <Field label="Кому">
            <select
              value={form.toId}
              onChange={(e) => setForm({ ...form, toId: e.target.value })}
              className="pinky-input"
            >
              {friends.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.avatar} {u.name} ({u.username})
                </option>
              ))}
            </select>
          </Field>

          <Field label="Название">
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Например: Уберёшь комнату — получишь 500 сом"
              className="pinky-input"
              maxLength={80}
            />
          </Field>

          <Field label="Описание">
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Подробности, требования, что считать выполнением..."
              className="pinky-input min-h-[100px] resize-y"
              rows={3}
              maxLength={400}
            />
          </Field>

          <Field label="Тип условия">
            <div className="grid grid-cols-2 gap-2">
              {DEAL_TYPES.map((t) => (
                <button
                  type="button"
                  key={t.id}
                  onClick={() => setForm({ ...form, type: t.id })}
                  className={`p-3 rounded-xl border-2 text-left transition-all ${
                    form.type === t.id
                      ? 'border-primary bg-primary-light'
                      : 'border-transparent bg-white shadow-soft'
                  }`}
                >
                  <div className="text-2xl">{t.emoji}</div>
                  <div className="font-extrabold text-ink text-sm">{t.label}</div>
                  <div className="text-xs text-muted font-bold">+{t.points} pts</div>
                </button>
              ))}
            </div>
          </Field>

          <Field label="Награда (что получит исполнитель)">
            <input
              type="text"
              value={form.reward}
              onChange={(e) => setForm({ ...form, reward: e.target.value })}
              placeholder="500 сом / AirPods / Шаурма / Поездка..."
              className="pinky-input"
              maxLength={60}
            />
          </Field>

          <Field label="Тип награды">
            <div className="flex flex-wrap gap-2">
              {REWARD_TYPES.map((r) => (
                <button
                  type="button"
                  key={r.id}
                  onClick={() => setForm({ ...form, rewardType: r.id })}
                  className={`px-3 py-2 rounded-xl font-bold text-sm transition-all ${
                    form.rewardType === r.id
                      ? 'bg-primary text-white shadow-pop'
                      : 'bg-white text-ink shadow-soft'
                  }`}
                >
                  {r.emoji} {r.label}
                </button>
              ))}
            </div>
          </Field>

          <Field label="Дедлайн">
            <input
              type="date"
              value={form.deadline}
              onChange={(e) => setForm({ ...form, deadline: e.target.value })}
              className="pinky-input"
              min={new Date().toISOString().slice(0, 10)}
            />
          </Field>

          <div className="pinky-card !bg-primary-light !shadow-none flex items-center justify-between">
            <div>
              <div className="text-xs font-bold text-primary uppercase tracking-wider">
                Pinky Points
              </div>
              <div className="text-2xl font-extrabold text-primary">+{points}</div>
            </div>
            <div className="text-3xl">💎</div>
          </div>

          {error && (
            <div className="bg-danger/10 text-danger text-sm font-bold rounded-xl px-3 py-2">
              {error}
            </div>
          )}

          <button type="submit" className="pinky-btn-primary w-full !py-3.5 text-base">
            Отправить условие 🤙
          </button>
        </form>
      )}
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="block">
      <div className="text-xs font-extrabold text-muted uppercase tracking-wider mb-1.5 px-1">
        {label}
      </div>
      {children}
    </label>
  );
}
