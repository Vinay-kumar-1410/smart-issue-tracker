const STATUS_CLASSES = {
  OPEN: 'bg-primary',
  ASSIGNED: 'bg-info text-dark',
  IN_PROGRESS: 'bg-warning text-dark',
  RESOLVED: 'bg-success',
  CLOSED: 'bg-secondary',
  REOPENED: 'bg-danger',
};

const PRIORITY_CLASSES = {
  LOW: 'bg-secondary',
  MEDIUM: 'bg-info text-dark',
  HIGH: 'bg-warning text-dark',
  CRITICAL: 'bg-danger',
};

export function StatusBadge({ status }) {
  return <span className={`badge ${STATUS_CLASSES[status] || 'bg-dark'}`}>{status?.replace('_', ' ')}</span>;
}

export function PriorityBadge({ priority }) {
  return <span className={`badge ${PRIORITY_CLASSES[priority] || 'bg-dark'}`}>{priority}</span>;
}