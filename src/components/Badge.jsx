import { STATUS_META } from '../data/mockData.js';

const COLOR_MAP = {
  warning: 'bg-warning/15 text-warning',
  info: 'bg-info/15 text-info',
  primary: 'bg-primary/15 text-primary',
  success: 'bg-success/15 text-success',
  danger: 'bg-danger/15 text-danger',
  muted: 'bg-gray-200 text-muted',
};

export default function Badge({ status }) {
  const meta = STATUS_META[status];
  if (!meta) return null;
  return (
    <span className={`chip ${COLOR_MAP[meta.color] || COLOR_MAP.muted}`}>
      <span>{meta.emoji}</span>
      <span>{meta.label}</span>
    </span>
  );
}
