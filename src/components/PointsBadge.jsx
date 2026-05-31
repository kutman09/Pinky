import { Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';

export default function PointsBadge({ user, big = false }) {
  const { levelForPoints } = useApp();
  if (!user) return null;
  const lv = levelForPoints(user.points);
  const progress = Math.max(
    0,
    Math.min(100, ((user.points - lv.min) / Math.max(1, lv.next - lv.min)) * 100),
  );
  const toNext = Math.max(0, lv.next - user.points);

  if (!big) {
    return (
      <span className="chip bg-primary-light text-primary">
        <Sparkles size={14} />
        {user.points} pts
      </span>
    );
  }

  return (
    <div className="rounded-2xl p-5 text-white shadow-pop relative overflow-hidden bar-shine">
      <div className="absolute -right-6 -top-6 text-7xl opacity-20 select-none">🤙</div>
      <div className="relative">
        <div className="text-sm font-bold opacity-90">Pinky Points</div>
        <div className="flex items-end gap-2 mt-1">
          <div className="text-4xl font-extrabold font-display tracking-tight">{user.points}</div>
          <div className="pb-1 text-sm font-bold opacity-90">{lv.name}</div>
        </div>
        <div className="mt-3 h-2.5 bg-white/30 rounded-full overflow-hidden">
          <div
            className="h-full bg-white rounded-full transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="text-xs mt-1.5 opacity-90 font-semibold">
          {toNext > 0 ? `До следующего уровня: ${toNext} pts` : 'Максимальный уровень! 💎'}
        </div>
      </div>
    </div>
  );
}
