import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, SafeAreaView, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Alert } from '../utils/alert';
import { Ionicons } from '@expo/vector-icons';
import { CustomInput } from '../components/CustomInput';
import { PrimaryButton } from '../components/PrimaryButton';
import { DriverHeader } from '../components/DriverHeader';
import { EmptyState } from '../components/EmptyState';
import { useAuth } from '../contexts/AuthContext';
import { useResponsive, contentPadding } from '../hooks/useResponsive';
import api from '../config/api';

interface Props {
    navigate: (screen: string, params?: any) => void;
}

// Valores aceitos pela API (enum PeriodoMotivo). Antes o campo era texto livre
// e qualquer outro texto era recusado pelo servidor.
const MOTIVOS: { value: string; label: string }[] = [
    { value: 'descanso', label: 'Descanso' },
    { value: 'manutencao', label: 'Manutenção' },
    { value: 'compromisso_pessoal', label: 'Compromisso pessoal' },
    { value: 'outros', label: 'Outros' },
];

export default function UnavailablePeriodsPage({ navigate }: Props) {
    const { driver } = useAuth();
    const { isDesktop } = useResponsive();
    const [periods, setPeriods] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [dataInicio, setDataInicio] = useState('');
    const [dataFim, setDataFim] = useState('');
    const [motivo, setMotivo] = useState('');

    const loadPeriods = useCallback(async () => {
        if (!driver?.driverId) return;
        setLoading(true);
        try {
            const { data } = await api.get(`/api/unavailable-periods/driver/${driver.driverId}`);
            setPeriods(Array.isArray(data) ? data : []);
        } catch {}
        finally { setLoading(false); }
    }, [driver?.driverId]);

    useEffect(() => { loadPeriods(); }, [loadPeriods]);

    function parseDate(input: string): string | null {
        const parts = input.trim().split('/');
        if (parts.length === 2) return `${new Date().getFullYear()}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
        if (parts.length === 3) return `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
        return null;
    }

    // A API manda a data como "AAAA-MM-DDT00:00:00Z". Converter para Date e
    // ler no fuso de Brasília mostrava o dia anterior; aqui lemos os dígitos.
    function formatDate(isoStr: string) {
        const [y, m, d] = String(isoStr).slice(0, 10).split('-');
        return `${d}/${m}/${y}`;
    }

    async function handleAdd() {
        const inicio = parseDate(dataInicio);
        const fim = parseDate(dataFim);
        if (!inicio || !fim) {
            Alert.alert('Atenção', 'Informe as datas no formato DD/MM ou DD/MM/AAAA.');
            return;
        }
        if (inicio > fim) {
            Alert.alert('Atenção', 'A data de início deve ser anterior à data de fim.');
            return;
        }
        setSaving(true);
        try {
            await api.post('/api/unavailable-periods', {
                driverId: driver?.driverId,
                dataInicio: inicio,
                dataFim: fim,
                ...(motivo.trim() && { motivo: motivo.trim() }),
            });
            setDataInicio('');
            setDataFim('');
            setMotivo('');
            loadPeriods();
        } catch (err: any) {
            Alert.alert('Erro', err.response?.data?.error ?? 'Não foi possível salvar.');
        } finally {
            setSaving(false);
        }
    }

    async function handleDelete(periodId: string) {
        try {
            await api.delete(`/api/unavailable-periods/${periodId}`);
            loadPeriods();
        } catch (err: any) {
            Alert.alert('Erro', err.response?.data?.error ?? 'Não foi possível remover.');
        }
    }

    const motivoLabel = (v?: string) => MOTIVOS.find((m) => m.value === v)?.label ?? v;

    const form = (
        <View className="bg-background-paper p-5 rounded-2xl border border-surface-border mb-6">
            <Text className="text-ink font-bold text-lg mb-1">Bloquear datas</Text>
            <Text className="text-surface-muted text-sm mb-4">Nessas datas você não recebe pedidos novos.</Text>

            <View className="flex-row" style={{ gap: 12 }}>
                <View className="flex-1">
                    <CustomInput label="Início" iconName="calendar-outline" placeholder="DD/MM" value={dataInicio} onChangeText={setDataInicio} />
                </View>
                <View className="flex-1">
                    <CustomInput label="Fim" iconName="calendar-outline" placeholder="DD/MM" value={dataFim} onChangeText={setDataFim} />
                </View>
            </View>

            <Text className="text-ink-soft text-sm font-semibold mb-2">Motivo (opcional)</Text>
            <View accessibilityRole="radiogroup" className="flex-row flex-wrap mb-2" style={{ gap: 8 }}>
                {MOTIVOS.map((m) => {
                    const sel = motivo === m.value;
                    return (
                        <TouchableOpacity
                            key={m.value}
                            accessibilityRole="radio"
                            accessibilityState={{ checked: sel }}
                            onPress={() => setMotivo(sel ? '' : m.value)}
                            className={`px-4 rounded-full border items-center justify-center ${sel ? 'bg-primary border-primary' : 'bg-background-paper border-surface-border'}`}
                            style={{ minHeight: 40 }}
                        >
                            <Text className={`font-semibold ${sel ? 'text-white' : 'text-ink-soft'}`}>{m.label}</Text>
                        </TouchableOpacity>
                    );
                })}
            </View>

            <PrimaryButton title="Bloquear período" icon="ban-outline" onPress={handleAdd} loading={saving} style={{ marginTop: 12 }} />
        </View>
    );

    const list = (
        <View>
            <Text className="text-ink font-bold text-lg mb-3">Períodos bloqueados</Text>
            {loading ? (
                <ActivityIndicator size="large" color="#1A237E" style={{ marginTop: 20 }} />
            ) : periods.length === 0 ? (
                <EmptyState
                    iconName="calendar-clear-outline"
                    title="Nenhum período bloqueado"
                    description="Bloqueie datas de folga ou manutenção para não receber pedidos nesses dias."
                />
            ) : (
                periods.map((p) => (
                    <View key={p._id} className="flex-row items-center bg-background-paper p-4 rounded-2xl border border-surface-border mb-3">
                        <View className="bg-red-50 rounded-xl items-center justify-center mr-3" style={{ width: 40, height: 40 }}>
                            <Ionicons name="ban-outline" size={20} color="#DC2626" />
                        </View>
                        <View className="flex-1">
                            <Text className="text-ink font-bold">{formatDate(p.dataInicio)} até {formatDate(p.dataFim)}</Text>
                            {p.motivo ? <Text className="text-surface-muted text-sm mt-0.5">{motivoLabel(p.motivo)}</Text> : null}
                        </View>
                        <TouchableOpacity
                            accessibilityRole="button"
                            accessibilityLabel="Remover período"
                            onPress={() => Alert.alert('Remover', 'Deseja remover este período?', [
                                { text: 'Cancelar', style: 'cancel' },
                                { text: 'Remover', style: 'destructive', onPress: () => handleDelete(p._id) },
                            ])}
                            className="rounded-full items-center justify-center"
                            style={{ width: 44, height: 44 }}
                        >
                            <Ionicons name="trash-outline" size={20} color="#DC2626" />
                        </TouchableOpacity>
                    </View>
                ))
            )}
        </View>
    );

    return (
        <SafeAreaView className="flex-1 bg-background">
            <DriverHeader title="Períodos indisponíveis" showBackButton onBackPress={() => navigate('DriverSettings')} />
            <ScrollView contentContainerStyle={contentPadding(isDesktop)} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
                {isDesktop ? (
                    <View className="flex-row items-start" style={{ gap: 24 }}>
                        <View style={{ flex: 1 }}>{form}</View>
                        <View style={{ flex: 1 }}>{list}</View>
                    </View>
                ) : (
                    <>
                        {form}
                        {list}
                    </>
                )}
            </ScrollView>
        </SafeAreaView>
    );
}
