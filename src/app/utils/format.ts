export const CURRENT_YEAR = new Date().getFullYear();

export function formatPrice(value: number, compact = false): string {
  if (compact && value >= 1_000_000) {
    return `${(value / 1_000_000).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} M DT`;
  }
  return `${new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(value)} DT`;
}

export function formatDate(value: string, long = false): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString(
    'fr-FR',
    long
      ? { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }
      : { day: '2-digit', month: 'short', year: 'numeric' },
  );
}

export function formatKm(value?: number): string {
  if (!value) return '0 km';
  return `${new Intl.NumberFormat('fr-FR').format(value)} km`;
}

export function initials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
}

export function monthlyPayment(price: number): number {
  // Simulation de financement : 20 % d'apport, 60 mois, taux indicatif 6,2 %.
  const financed = price * 0.8;
  const rate = 0.062 / 12;
  const monthly = (financed * rate) / (1 - Math.pow(1 + rate, -60));
  return Math.round(monthly / 10) * 10;
}

export function slug(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export function nextVoitureId(ids: string[]): string {
  const year = new Date().getFullYear();
  const highest = ids.reduce((max, id) => {
    const parts = id.split('-');
    const numeric = Number(parts[parts.length - 1]);
    return Number.isFinite(numeric) ? Math.max(max, numeric) : max;
  }, 0);
  return `V-${year}-${String(highest + 1).padStart(3, '0')}`;
}

export function nextDemandeId(ids: string[]): string {
  const highest = ids.reduce((max, id) => {
    const numeric = Number(id.replace(/\D/g, ''));
    return Number.isFinite(numeric) ? Math.max(max, numeric) : max;
  }, 1000);
  return `D-${highest + 1}`;
}

/** Expression régulière simple de validation d'email (utilisée dans les formulaires) */
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Classe CSS du badge selon le statut d'une demande d'essai */
export function statutBadgeClass(statut: string): string {
  if (statut === 'confirmée') return 'badge-green';
  if (statut === 'refusée') return 'badge-red';
  return 'badge-amber';
}
