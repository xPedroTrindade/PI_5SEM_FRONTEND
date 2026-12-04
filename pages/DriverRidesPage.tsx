import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Text, SafeAreaView, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { DriverHeader } from '../components/DriverHeader';
import { DriverBottomNav } from '../components/DriverBottomNav';
import { SegmentedControl } from '../components/SegmentedControl';
import { CustomInput } from '../components/CustomInput';
import { StatusBadge } from '../components/StatusBadge';
import { SummaryCard } from '../components/SummaryCard';
import { EmptyState } from '../components/EmptyState';
import { PrimaryButton } from '../components/PrimaryButton';
import { useAuth } from '../contexts/AuthContext';
import { useResponsive, contentPadding } from '../hooks/useResponsive';
import api from '../config/api';

interface Props {
    navigate: (screen: string, params?: Record<string, any>) => void;
}

const ABAS = ['Próximas', 'Aguardando', 'Histórico'] as const;
type Aba = typeof ABAS[number];

// Em qual aba cada status aparece.
const ABA_DO_STATUS: Record<string, Aba> = {
    confirmada: 'Próximas',
    em_andamento: 'Próximas',
    aguardando_orcamento: 'Aguardando',
    aguardando_confirmacao: 'Aguardando',
    concluida: 'Histórico',
    cancelada: 'Histórico',
};

const WEEKDAYS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
const brl = (v?: number) => `R$ ${Number(v ?? 0).toFixed(2).replace('.', ',')}`;
const semAcento = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

function rotuloDia(data: string) {
    const [y, m, d] = data.split('-').map(Number);
    const dia = new Date(y, m - 1, d);
    const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
    const diff = Math.round((dia.getTime() - hoje.getTime()) / 86400000);
    const base = `${WEEKDAYS[dia.getDay()]}, ${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}`;
    return diff === 0 ? `Hoje · ${base}` : diff === 1 ? `Amanhã · ${base}` : base;
}

// Central de corridas do motorista: todas as corridas, por situação, com busca.
// Tocar numa corrida abre os detalhes (iniciar, concluir, cancelar, editar).
export default function DriverRidesPage({ navigate }: Props) {
    const { driver } = useAuth();
    const { isDesktop } = useResponsive();
    const [rides, setRides] = useState<any[]>([]);
    const [lucroTotal, setLucroTotal] = useState(0);
    const [loading, setLoading] = useState(true);
    const [aba, setAba] = useState<Aba>('Próximas');
    const [busca, setBusca] = useState('');

    const carregar = useCallback(async () => {
        if (!driver?.driverId) return;
        setLoading(true);
        try {
            const [r, d] = await Promise.all([
                api.get(`/api/rides/driver/${driver.driverId}`),
                api.get(`/api/drivers/${driver.driverId}`),
            ]);
            setRides(Array.isArray(r.data) ? r.data : []);
            setLucroTotal(Number(d.data?.lucroTotal ?? 0));
        } catch {}
        finally { setLoading(false); }
    }, [driver?.driverId]);

    useEffect(() => { carregar(); }, [carregar]);

    const contagem = useMemo(() => {
        const c: Record<Aba, number> = { 'Próximas': 0, 'Aguardando': 0, 'Histórico': 0 };
        rides.forEach((r) => { const a = ABA_DO_STATUS[r.status]; if (a) c[a] += 1; });
        return c;
    }, [rides]);

    // Próximas e Aguardando: da mais cedo para a mais tarde. Histórico: mais recentes primeiro.
    const lista = useMemo(() => {
        const q = semAcento(busca.trim());
        const filtradas = rides.filter((r) => ABA_DO_STATUS[r.status] === aba)
            .filter((r) => !q || semAcento(`${r.passageiroNome} ${r.origem} ${r.destino}`).includes(q));
        return aba === 'Histórico' ? [...filtradas].reverse() : filtradas;
    }, [rides, aba, busca]);

    // Agrupa por dia para ler como uma agenda.
    const grupos = useMemo(() => {
        const g: { data: string; itens: any[] }[] = [];
        lista.forEach((r) => {
            const ultimo = g[g.length - 1];
            if (ultimo && ultimo.data === r.data) ultimo.itens.push(r); else g.push({ data: r.data, itens: [r] });
        });
        return g;
    }, [lista]);

    const concluidas = rides.filter((r) => r.status === 'concluida').length;
    const opcoes = ABAS.map((a) => `${a}${contagem[a] ? ` (${contagem[a]})` : ''}`);
    const vazio: Record<Aba, { t: string; d: string }> = {
        'Próximas': { t: 'Nenhuma corrida marcada', d: 'Corridas confirmadas aparecem aqui, da mais próxima para a mais distante.' },
        'Aguardando': { t: 'Nada aguardando', d: 'Pedidos para orçar e orçamentos esperando o passageiro aceitar aparecem aqui.' },
        'Histórico': { t: 'Nenhuma corrida encerrada', d: 'Corridas concluídas ou canceladas aparecem aqui, com o lucro de cada uma.' },
    };

    return (
        <SafeAreaView className="flex-1 bg-background">
            <DriverHeader title="Corridas" subtitle={!loading ? `${rides.length} no total` : undefined} showBackButton={!isDesktop} onBackPress={() => navigate('DriverDashboard')} />

            <ScrollView contentContainerStyle={contentPadding(isDesktop, { paddingBottom: 110 })} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
                <View style={isDesktop ? { flexDirection: 'row', alignItems: 'center', gap: 16 } : undefined}>
                    <View style={isDesktop ? { flex: 1.2 } : { marginBottom: 12 }}>
                        <SegmentedControl options={opcoes} selectedValue={opcoes[ABAS.indexOf(aba)]} onValueChange={(v) => setAba(ABAS[opcoes.indexOf(v)])} />
                    </View>
                    <View style={isDesktop ? { flex: 1 } : undefined}>
                        <CustomInput iconName="search-outline" placeholder="Buscar passageiro ou endereço" value={busca} onChangeText={setBusca} />
                    </View>
                </View>

                {aba === 'Histórico' && (
                    <View className="flex-row mb-4 -mx-1">
                        <SummaryCard title="Lucro total" value={loading ? '...' : brl(lucroTotal)} iconName="trending-up-outline" tone="brand" />
                        <SummaryCard title="Corridas concluídas" value={loading ? '...' : String(concluidas)} iconName="checkmark-done-outline" />
                    </View>
                )}

                {aba === 'Aguardando' && contagem['Aguardando'] > 0 && (
                    <View style={{ maxWidth: 360 }} className="mb-2">
                        <PrimaryButton title="Orçar pedidos" icon="pricetag-outline" variant="outline" onPress={() => navigate('BookingRequests')} style={{ marginTop: 0 }} />
                    </View>
                )}

                {loading ? (
                    <ActivityIndicator size="large" color="#1A237E" style={{ marginTop: 24 }} />
                ) : grupos.length === 0 ? (
                    <EmptyState iconName={busca ? 'search-outline' : 'car-outline'}
                        title={busca ? 'Nada encontrado' : vazio[aba].t}
                        description={busca ? `Nenhuma corrida com "${busca}" nesta aba.` : vazio[aba].d} />
                ) : grupos.map((g) => (
                    <View key={g.data} className="mt-3">
                        <Text className="text-ink-soft font-bold text-sm mb-2" style={{ textTransform: 'capitalize' }}>{rotuloDia(g.data)}</Text>
                        <View style={isDesktop ? { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -6 } : undefined}>
                            {g.itens.map((r) => (
                                <View key={r._id} style={isDesktop ? { width: '50%', paddingHorizontal: 6 } : undefined}>
                                    <TouchableOpacity
                                        accessibilityRole="button"
                                        accessibilityLabel={`Corrida de ${r.passageiroNome} às ${r.hora}`}
                                        onPress={() => navigate('RideDetails', { ride: r, backTo: 'DriverRides' })}
                                        activeOpacity={0.8}
                                        className="bg-background-paper border border-surface-border rounded-2xl flex-row overflow-hidden mb-3"
                                    >
                                        <View className="bg-primary-tint items-center justify-center" style={{ width: 72 }}>
                                            <Text className="text-primary font-bold text-lg">{r.hora}</Text>
                                        </View>
                                        <View className="flex-1 p-4">
                                            <View className="flex-row items-center justify-between mb-1">
                                                <Text className="text-ink font-bold text-base flex-1 pr-2" numberOfLines={1}>{r.passageiroNome}</Text>
                                                <StatusBadge status={r.status} />
                                            </View>
                                            <Text className="text-surface-muted text-sm" numberOfLines={1}>{r.origem}</Text>
                                            <View className="flex-row items-center">
                                                <Ionicons name="arrow-forward" size={12} color="#646A8A" />
                                                <Text className="text-surface-muted text-sm ml-1 flex-1" numberOfLines={1}>{r.destino}</Text>
                                            </View>
                                            <View className="flex-row items-center justify-between mt-2">
                                                <Text className="text-ink-soft text-xs">{r.distanciaKm} km</Text>
                                                <Text className="text-ink font-bold text-sm">
                                                    {r.status === 'aguardando_orcamento' ? 'A orçar' : brl(r.valor)}
                                                    {r.status === 'concluida' && r.lucroLiquido != null ? <Text className="text-status-success"> · lucro {brl(r.lucroLiquido)}</Text> : null}
                                                </Text>
                                            </View>
                                        </View>
                                    </TouchableOpacity>
                                </View>
                            ))}
                        </View>
                    </View>
                ))}
            </ScrollView>

            <DriverBottomNav currentScreen="DriverRides" navigate={navigate} />
        </SafeAreaView>
    );
}
