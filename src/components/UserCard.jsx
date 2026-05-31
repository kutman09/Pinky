import { Link } from 'react-router-dom';
import { Shield, Sparkles } from 'lucide-react';

export default function UserCard({ user, action = null, subtitle = null, compact = false }) {
  if (!user) return null;
  return (
    <div className={`pinky-card flex items-center gap-3 ${compact ? '!p-3' : ''}`}>
      <Link to={`/profile/${user.id}`} className="text-4xl shrink-0 select-none">
        <div className="w-14 h-14 rounded-full bg-primary-light flex items-center justify-center text-3xl">
          {user.avatar}
        </div>
      </Link>
      <div className="flex-1 min-w-0">
        <Link to={`/profile/${user.id}`} className="block">
          <div className="font-extrabold text-ink truncate">{user.name}</div>
          <div className="text-xs text-muted font-semibold truncate">
            {user.username} · {user.role}
          </div>
        </Link>
        {subtitle ? (
          <div className="text-xs text-muted mt-0.5">{subtitle}</div>
        ) : (
          <div className="flex items-center gap-2 mt-1">
            <span className="chip bg-primary-light text-primary">
              <Sparkles size={12} /> {user.points}
            </span>
            <span className="chip bg-secondary/15 text-secondary">
              <Shield size={12} /> {user.reputation}%
            </span>
          </div>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
