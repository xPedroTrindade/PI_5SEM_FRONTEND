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
    // Classes do NativeWind para o selo (fundo + borda) e para o texto.
    badge: string;
    text: string;
}

export const RIDE_STATUS: Record<RideStatus, StatusInfo> = {
    aguardando_orcamento:   { label: 'Aguardando orçamento',   badge: 'bg-yellow-100 border-yellow-200', text: 'text-yellow-800' },
    aguardando_confirmacao: { label: 'Aguardando confirmação', badge: 'bg-orange-100 border-orange-200', text: 'text-orange-800' },
    confirmada:             { label: 'Confirmada',             badge: 'bg-green-100 border-green-200',   text: 'text-green-800' },
    em_andamento:           { label: 'Em andamento',           badge: 'bg-blue-100 border-blue-200',     text: 'text-blue-800' },
    concluida:              { label: 'Concluída',              badge: 'bg-gray-100 border-gray-200',     text: 'text-gray-700' },
    cancelada:              { label: 'Cancelada',              badge: 'bg-red-100 border-red-200',       text: 'text-red-700' },
};

// Status desconhecido (ex.: versão nova da API) aparece como veio, em cinza,
// em vez de virar "Cancelada" ou "Confirmada".
const UNKNOWN: Omit<StatusInfo, 'label'> = { badge: 'bg-gray-100 border-gray-200', text: 'text-gray-600' };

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
