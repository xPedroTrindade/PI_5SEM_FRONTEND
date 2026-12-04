import React, { useState } from 'react';
import { View, Text, SafeAreaView, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Alert } from '../utils/alert';
import { CustomInput } from '../components/CustomInput';
import { PrimaryButton } from '../components/PrimaryButton';
import { DriverHeader } from '../components/DriverHeader';
import { AddressAutocomplete } from '../components/AddressAutocomplete';
import { DatePickerModal } from '../components/DatePickerModal';
import { StatusBadge } from '../components/StatusBadge';
import { useResponsive, contentPadding } from '../hooks/useResponsive';
import { GeoLocation } from '../utils/geo';
import api from '../config/api';

interface Props {
    navigate: (screen: string, params?: Record<string, any>) => void;
    ride?: any;
    backTo?: string; // tela de onde os detalhes foram abertos
}

const pad = (n: number) => String(n).padStart(2, '0');
const toISO = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fromISO = (s: string) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const brDate = (s: string) => s.split('-').reverse().join('/');
const money = (v: unknown) => (v != null ? Number(v).toFixed(2).replace('.', ',') : '');
const parse = (v: string) => { const s = v.trim(); const n = parseFloat(s.includes(',') ? s.replace(/\./g, '').replace(',', '.') : s); return isNaN(n) ? NaN : n; };
const shortLabel = (loc: GeoLocation) => loc.displayName.split(',').slice(0, 3).join(',').trim();

// Editar corrida: o cliente pediu para mudar data, horário, endereço ou valor.
// Só envia o que mudou; o servidor valida (data passada, folga, horário ocupado),
// recalcula distância e lucro, e avisa o passageiro (app ou WhatsApp).
export default function EditRidePage({ navigate, ride, backTo = 'DriverRides' }: Props) {
    const { isDesktop } = useResponsive();
    const [nome, setNome] = useState(ride?.passageiroNome ?? '');
    const [data, setData] = useState<string>(ride?.data ?? '');
    const [showCalendar, setShowCalendar] = useState(false);
    const [hora, setHora] = useState(ride?.hora ?? '');
    const [origem, setOrigem] = useState<string | null>(null); // null = sem mudança
    const [destino, setDestino] = useState<string | null>(null);
    const [valor, setValor] = useState(money(ride?.valor));
    const [pedagio, setPedagio] = useState(money(ride?.pedagio ?? 0));
    const [saving, setSaving] = useState(false);

    const voltarDetalhes = (r = ride) => navigate('RideDetails', { ride: r, backTo });

    if (!ride) {
        return (
            <SafeAreaView className="flex-1 bg-background">
                <DriverHeader title="Editar corrida" showBackButton onBackPress={() => navigate(backTo)} />
                <View className="flex-1 items-center justify-center"><Text className="text-surface-muted">Nenhuma corrida selecionada.</Text></View>
            </SafeAreaView>
        );
    }

    const temOrcamento = ride.status !== 'aguardando_orcamento';

    function handleTime(text: string) {
        const d = text.replace(/\D/g, '').slice(0, 4);
        if (d.length <= 2) { setHora(d.length === 2 && Number(d) > 23 ? '23' : d); return; }
        let hh = d.slice(0, 2); let mm = d.slice(2);
        if (Number(hh) > 23) hh = '23';
        if (Number(mm) > 59) mm = '59';
        setHora(`${hh}:${mm}`);
    }

    async function salvar() {
        const body: Record<string, unknown> = {};
        if (nome.trim() && nome.trim() !== ride.passageiroNome) body.passageiroNome = nome.trim();
        if (data && data !== ride.data) body.data = data;
        if (hora !== ride.hora) {
            if (!/^\d{2}:\d{2}$/.test(hora)) { Alert.alert('Atenção', 'Informe o horário no formato HH:MM.'); return; }
            body.hora = hora;
        }
        if (origem && origem !== ride.origem) body.origem = origem;
        if (destino && destino !== ride.destino) body.destino = destino;
        if (temOrcamento) {
            const v = parse(valor);
            if (isNaN(v) || v <= 0) { Alert.alert('Atenção', 'Informe um valor maior que zero.'); return; }
            if (Math.abs(v - Number(ride.valor)) > 0.004) body.valor = v;
            const p = pedagio.trim() ? parse(pedagio) : 0;
            if (isNaN(p) || p < 0) { Alert.alert('Atenção', 'Informe um pedágio válido (ou 0).'); return; }
            if (Math.abs(p - Number(ride.pedagio ?? 0)) > 0.004) body.pedagio = p;
        }
        if (Object.keys(body).length === 0) { Alert.alert('Nada mudou', 'Altere algum campo antes de salvar.'); return; }

        setSaving(true);
        try {
            const { data: atualizada } = await api.put(`/api/rides/${ride._id}`, body);
            const aviso = ride.passageiroId ? ' O passageiro foi avisado das mudanças.' : '';
            Alert.alert('Corrida atualizada', `As alterações foram salvas.${aviso}`, [{ text: 'OK', onPress: () => voltarDetalhes(atualizada) }]);
        } catch (err: any) {
            Alert.alert('Não foi possível salvar', err.response?.data?.error ?? 'Tente de novo em instantes.');
        } finally {
            setSaving(false);
        }
    }

    const card = (titulo: string, children: React.ReactNode) => (
        <View className="bg-background-paper rounded-2xl border border-surface-border p-5 mb-4">
            <Text className="text-ink font-bold text-lg mb-4">{titulo}</Text>
            {children}
        </View>
    );

    return (
        <SafeAreaView className="flex-1 bg-background">
            <DriverHeader title="Editar corrida" showBackButton onBackPress={() => voltarDetalhes()} />

            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
                <ScrollView contentContainerStyle={contentPadding(isDesktop)} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
                    <View style={isDesktop ? { maxWidth: 720 } : undefined}>
                        <View className="flex-row items-center justify-between mb-4">
                            <Text className="text-surface-muted text-base flex-1 pr-3">Altere só o que mudou. O resto continua igual.</Text>
                            <StatusBadge status={ride.status} />
                        </View>

                        {card('Passageiro', (
                            <CustomInput label="Nome" iconName="person-outline" value={nome} onChangeText={setNome} />
                        ))}

                        {card('Data e horário', (
                            <View className="flex-row" style={{ gap: 12 }}>
                                <View className="flex-1">
                                    <Text className="text-ink-soft text-sm font-semibold mb-1.5">Data</Text>
                                    <TouchableOpacity accessibilityRole="button" accessibilityLabel={`Data: ${brDate(data)}`} onPress={() => setShowCalendar(true)}
                                        className="flex-row items-center bg-background-paper px-4 rounded-xl border border-surface-border mb-4" style={{ minHeight: 52 }}>
                                        <Ionicons name="calendar-outline" size={20} color="#646A8A" />
                                        <Text className="text-ink text-base ml-3">{brDate(data)}</Text>
                                    </TouchableOpacity>
                                </View>
                                <View className="flex-1">
                                    <CustomInput label="Horário" iconName="time-outline" placeholder="HH:MM" keyboardType="numeric" maxLength={5} value={hora} onChangeText={handleTime} />
                                </View>
                            </View>
                        ))}

                        {card('Trajeto', (
                            <>
                                <AddressAutocomplete label="Saída" iconName="navigate-circle-outline" placeholder="Rua, número e cidade"
                                    initialValue={ride.origem} onLocationSelect={(l) => setOrigem(shortLabel(l))} onClear={() => setOrigem(null)} />
                                <AddressAutocomplete label="Destino" iconName="flag-outline" placeholder="Rua, número e cidade"
                                    initialValue={ride.destino} onLocationSelect={(l) => setDestino(shortLabel(l))} onClear={() => setDestino(null)} />
                                <Text className="text-surface-muted text-xs">
                                    Para trocar um endereço, digite e escolha na lista. A distância é recalculada automaticamente.
                                </Text>
                            </>
                        ))}

                        {temOrcamento ? card('Valores', (
                            <View className="flex-row" style={{ gap: 12 }}>
                                <View className="flex-1">
                                    <CustomInput label="Valor da corrida (R$)" iconName="cash-outline" keyboardType="numeric" value={valor} onChangeText={setValor} />
                                </View>
                                <View className="flex-1">
                                    <CustomInput label="Pedágio (R$)" iconName="card-outline" keyboardType="numeric" value={pedagio} onChangeText={setPedagio} />
                                </View>
                            </View>
                        )) : (
                            <View className="flex-row items-center bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-4">
                                <Ionicons name="information-circle-outline" size={20} color="#B45309" />
                                <Text className="text-yellow-800 ml-3 flex-1">O valor desta corrida é definido no orçamento, em Pedidos.</Text>
                            </View>
                        )}

                        {ride.passageiroId && (
                            <View className="flex-row items-center bg-primary-tint rounded-xl p-4 mb-4">
                                <Ionicons name="notifications-outline" size={20} color="#1A237E" />
                                <Text className="text-ink-soft ml-3 flex-1">O passageiro recebe um aviso com o que mudou (no app ou no WhatsApp).</Text>
                            </View>
                        )}

                        <PrimaryButton title="Salvar alterações" icon="checkmark" onPress={salvar} loading={saving} />
                        <PrimaryButton title="Cancelar" variant="ghost" onPress={() => voltarDetalhes()} />
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>

            <DatePickerModal
                visible={showCalendar}
                value={data ? fromISO(data) : null}
                minDate={new Date()}
                onSelect={(d) => { setData(toISO(d)); setShowCalendar(false); }}
                onClose={() => setShowCalendar(false)}
            />
        </SafeAreaView>
    );
}
