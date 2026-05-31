import { Link } from 'react-router-dom';
import { differenceInCalendarDays, parseISO, format } from 'date-fns';
import { ru } from 'date-fns/locale';
import { Calendar, Gift, ArrowRight } from 'lucide-react';
import Badge from './Badge.jsx';
import { useApp } from '../context/AppContext.jsx';
import { DEAL_TYPES, REWARD_TYPES } from '../data/mockData.js';

function deadlineInfo(dl) {
  if (!dl) return { text: '—', danger: false };
  try {
    const d = parseISO(dl);
    const days = differenceInCalendarDays(d, new Date());
    if (days < 0) return { text: `Просрочено ${format(d, 'd MMM', { locale: ru })}`, danger: true };
    if (days === 0) return { text: 'Сегодня', danger: true };
    if (days === 1) return { text: 'Завтра', danger: true };
    if (days < 3) return { text: `Через ${days} дн.`, danger: true };
    return { text: `Через ${days} дн.`, danger: false };
  } catch {
    return { text: dl, danger: false };
  }
}

export default function DealCard({ deal }) {
  const {
    currentUser,
    getUser,
    acceptDeal,
    rejectDeal,
    submitProof,
    confirmDeal,
    failDeal,
  } = useApp();
  const from = getUser(deal.fromId);
  const to = getUser(deal.toId);
  const isCreator = currentUser?.id === deal.fromId;
  const isExecutor = currentUser?.id === deal.toId;
  const dl = deadlineInfo(deal.deadline);
  const typeMeta = DEAL_TYPES.find((t) => t.id === deal.type);
  const rewardMeta = REWARD_TYPES.find((r) => r.id === deal.rewardType);

  const counterpart = isCreator ? to : from;
  const direction = isCreator ? 'Тебе → ' : 'От ';

  return (
    <div className="pinky-card flex flex-col gap-3 hover:shadow-pop">
      <div className="flex items-center gap-3">
        <Link to={`/profile/${counterpart?.id}`}>
          <div className="w-11 h-11 rounded-full bg-primary-light flex items-center justify-center text-2xl">
            {counterpart?.avatar || '👤'}
          </div>
        </Link>
        <div className="flex-1 min-w-0">
          <div className="text-xs font-bold text-muted">
            {isCreator ? 'Ты поставил' : 'Тебе предложили'}
          </div>
          <div className="text-sm font-extrabold text-ink truncate">
            {direction}
            {counterpart?.name || '—'}
          </div>
        </div>
        <Badge status={deal.status} />
      </div>

      <div>
        <div className="flex items-center gap-2 mb-1">
          {typeMeta && (
            <span className="chip bg-bg text-ink">
              {typeMeta.emoji} {typeMeta.label}
            </span>
          )}
          <span className="chip bg-accent/40 text-ink">+{deal.points} pts</span>
        </div>
        <h3 className="font-extrabold text-ink leading-snug">{deal.title}</h3>
        {deal.description && (
          <p className="text-sm text-muted mt-1 line-clamp-2">{deal.description}</p>
        )}
      </div>

      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1.5 text-sm font-bold text-ink">
          <Gift size={16} className="text-primary" />
          <span className="truncate max-w-[180px]">
            {rewardMeta?.emoji} {deal.reward}
          </span>
        </div>
        <div
          className={`flex items-center gap-1.5 text-xs font-bold ${
            dl.danger ? 'text-danger' : 'text-muted'
          }`}
        >
          <Calendar size={14} />
          {dl.text}
        </div>
      </div>

      {deal.proof && (
        <div className="text-xs bg-primary-light text-primary rounded-xl px-3 py-2 font-semibold">
          📎 Пруф: {deal.proof}
        </div>
      )}

      <DealActions
        deal={deal}
        isCreator={isCreator}
        isExecutor={isExecutor}
        onAccept={() => acceptDeal(deal.id)}
        onReject={() => rejectDeal(deal.id)}
        onSubmit={() => {
          const proof = window.prompt('Опиши пруф (что сделал, ссылка, фото и т.д.)', 'Готово!');
          if (proof !== null) submitProof(deal.id, proof);
        }}
        onConfirm={() => confirmDeal(deal.id)}
        onFail={() => failDeal(deal.id)}
      />
    </div>
  );
}

function DealActions({ deal, isCreator, isExecutor, onAccept, onReject, onSubmit, onConfirm, onFail }) {
  if (deal.status === 'pending' && isExecutor) {
    return (
      <div className="flex gap-2">
        <button onClick={onAccept} className="pinky-btn-primary flex-1">
          Принять ✅
        </button>
        <button onClick={onReject} className="pinky-btn-outline flex-1">
          Отклонить ❌
        </button>
      </div>
    );
  }
  if (deal.status === 'pending' && isCreator) {
    return (
      <div className="text-xs text-muted font-semibold flex items-center gap-1">
        <ArrowRight size={14} /> Ждём ответа от {deal && '...'}получателя
      </div>
    );
  }
  if (deal.status === 'active' && isExecutor) {
    return (
      <button onClick={onSubmit} className="pinky-btn-primary w-full">
        Отметить выполненным 🚀
      </button>
    );
  }
  if (deal.status === 'review' && isCreator) {
    return (
      <div className="flex gap-2">
        <button onClick={onConfirm} className="pinky-btn-primary flex-1">
          Подтвердить ✅
        </button>
        <button onClick={onFail} className="pinky-btn-outline flex-1">
          Не выполнено ❌
        </button>
      </div>
    );
  }
  if (deal.status === 'review' && isExecutor) {
    return (
      <div className="text-xs text-muted font-semibold">
        🔍 Ждём подтверждения от заказчика
      </div>
    );
  }
  if (deal.status === 'done') {
    return (
      <div className="text-xs text-success font-bold bg-success/10 rounded-xl px-3 py-2">
        🎉 Выполнено! Начислено +{deal.points} Pinky Points
      </div>
    );
  }
  if (deal.status === 'failed') {
    return (
      <div className="text-xs text-danger font-bold bg-danger/10 rounded-xl px-3 py-2">
        Условие не выполнено
      </div>
    );
  }
  if (deal.status === 'rejected') {
    return (
      <div className="text-xs text-muted font-bold bg-gray-100 rounded-xl px-3 py-2">
        Условие отклонено
      </div>
    );
  }
  return null;
}
