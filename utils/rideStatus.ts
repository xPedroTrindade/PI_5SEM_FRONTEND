// =============================================================================
// Status de corrida: fonte única de rótulo e cor para todas as telas.
// -----------------------------------------------------------------------------
// Espelha o enum RideStatus do backend (fluxo único). Não existe "pendente".
//   pedido do passageiro: aguardando_orcamento -> aguardando_confirmacao -> confirmada
//   corrida manual do motorista: nasce confirmada
//   confirmada -> em_andamento -> concluida   (cancelada antes do fim)
// =============================================================================

export type RideStatus =
    | 'aguardando_orcamento'
    | 'aguardando_confirmacao'
    | 'confirmada'
    | 'em_andamento'
    | 'concluida'
    | 'cancelada';

interface StatusInfo {
    label: string;
    // Classes do NativeWind para o selo (fundo + borda), o texto e o ponto.
    badge: string;
    text: string;
    dot: string;
}

export const RIDE_STATUS: Record<RideStatus, StatusInfo> = {
    aguardando_orcamento:   { label: 'Aguardando orçamento',   badge: 'bg-yellow-50 border-yellow-200', text: 'text-yellow-800', dot: 'bg-yellow-500' },
    aguardando_confirmacao: { label: 'Aguardando confirmação', badge: 'bg-orange-50 border-orange-200', text: 'text-orange-800', dot: 'bg-orange-500' },
    confirmada:             { label: 'Confirmada',             badge: 'bg-green-50 border-green-200',   text: 'text-green-800',  dot: 'bg-green-600' },
    em_andamento:           { label: 'Em andamento',           badge: 'bg-blue-50 border-blue-200',     text: 'text-blue-800',   dot: 'bg-blue-600' },
    concluida:              { label: 'Concluída',              badge: 'bg-gray-100 border-gray-200',    text: 'text-gray-700',   dot: 'bg-gray-500' },
    cancelada:              { label: 'Cancelada',              badge: 'bg-red-50 border-red-200',       text: 'text-red-700',    dot: 'bg-red-600' },
};

// Status desconhecido (ex.: versão nova da API) aparece como veio, em cinza,
// em vez de virar "Cancelada" ou "Confirmada".
const UNKNOWN: Omit<StatusInfo, 'label'> = { badge: 'bg-gray-100 border-gray-200', text: 'text-gray-600', dot: 'bg-gray-400' };

export function statusInfo(status: string | undefined): StatusInfo {
    if (status && status in RIDE_STATUS) return RIDE_STATUS[status as RideStatus];
    return { label: status ?? '-', ...UNKNOWN };
}

export function statusLabel(status: string | undefined): string {
    return statusInfo(status).label;
}

// Corridas que ainda não terminaram.
export const ACTIVE_STATUSES: RideStatus[] = ['aguardando_orcamento', 'aguardando_confirmacao', 'confirmada', 'em_andamento'];

// Corridas já combinadas (ocupam a agenda).
export const SCHEDULED_STATUSES: RideStatus[] = ['confirmada', 'em_andamento'];

// Status finais: ninguém age mais.
export const FINAL_STATUSES: RideStatus[] = ['concluida', 'cancelada'];

export function isActive(status: string | undefined) {
    return ACTIVE_STATUSES.includes(status as RideStatus);
}

export function isFinal(status: string | undefined) {
    return FINAL_STATUSES.includes(status as RideStatus);
}
