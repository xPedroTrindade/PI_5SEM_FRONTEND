import React, { useState, useEffect } from 'react';
import { View, Text, SafeAreaView, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { Alert } from '../utils/alert';
import { Ionicons } from '@expo/vector-icons';
import { CustomInput } from '../components/CustomInput';
import { CustomCheckbox } from '../components/CustomCheckbox';
import { PrimaryButton } from '../components/PrimaryButton';
import { SegmentedControl } from '../components/SegmentedControl';
import { AddressAutocomplete } from '../components/AddressAutocomplete';
import { DatePickerModal } from '../components/DatePickerModal';
import { RouteSelector } from '../components/RouteSelector';
import api from '../config/api';
import { GeoLocation } from '../utils/geo';
import { DriverHeader } from '../components/DriverHeader';
import { useResponsive, contentPadding } from '../hooks/useResponsive';

interface Props {
    navigate: (screen: string) => void;
}

interface DriverOption {
    _id: string;
    precoKm: number;
    disponivel: boolean;
    userId: { nome: string };
    vehicle: { modelo: string; placa: string } | null;
}

function pad(n: number) {
    return n.toString().padStart(2, '0');
}
function formatBR(d: Date) {
    return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
}
function toISODate(d: Date) {
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
// Encurta o endereco completo para algo legivel.
function shortLabel(loc: GeoLocation) {
    return loc.displayName.split(',').slice(0, 3).join(',').trim();
}

export default function NewBookingPage({ navigate }: Props) {
    const { isDesktop } = useResponsive();
    const [originLoc, setOriginLoc] = useState<GeoLocation | null>(null);
    const [destLoc, setDestLoc] = useState<GeoLocation | null>(null);
    const [distance, setDistance] = useState('');
    const [selectedDate, setSelectedDate] = useState<Date | null>(null);
    const [showCalendar, setShowCalendar] = useState(false);
    const [time, setTime] = useState('');
    const [category, setCategory] = useState<'Padrão' | 'VIP'>('Padrão');
    const [hasPets, setHasPets] = useState(false);
    const [hasChild, setHasChild] = useState(false);
    const [hasVolume, setHasVolume] = useState(false);
    const [drivers, setDrivers] = useState<DriverOption[]>([]);
    const [selectedDriver, setSelectedDriver] = useState<DriverOption | null>(null);
    const [loadingDrivers, setLoadingDrivers] = useState(true);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        api.get('/api/drivers')
            .then(({ data }) => setDrivers(Array.isArray(data) ? data : []))
            .catch(() => {})
            .finally(() => setLoadingDrivers(false));
    }, []);

    const distValue = parseFloat(distance.replace(',', '.')) || 0;

    // Máscara de horário: formata os dígitos como HH:MM e valida 00-23 / 00-59
    function handleTimeChange(text: string) {
        const digits = text.replace(/\D/g, '').slice(0, 4);
        if (digits.length <= 2) {
            let hh = digits;
            if (digits.length === 2 && parseInt(digits, 10) > 23) hh = '23';
            setTime(hh);
        } else {
            let hh = digits.slice(0, 2);
            let mm = digits.slice(2);
            if (parseInt(hh, 10) > 23) hh = '23';
            if (parseInt(mm, 10) > 59) mm = '59';
            setTime(`${hh}:${mm}`);
        }
    }

    async function handleConfirm() {
        if (!originLoc || !destLoc) {
            Alert.alert('Atenção', 'Selecione a origem e o destino na lista de sugestões.');
            return;
        }
        if (distValue <= 0) {
            Alert.alert('Atenção', 'Aguarde o cálculo da distância da rota.');
            return;
        }
        if (!selectedDriver) {
            Alert.alert('Atenção', 'Selecione um motorista.');
            return;
        }
        if (!selectedDate) {
            Alert.alert('Atenção', 'Selecione a data da corrida.');
            return;
        }
        if (!time.trim() || !/^\d{2}:\d{2}$/.test(time.trim())) {
            Alert.alert('Atenção', 'Informe o horário no formato HH:MM.');
            return;
        }
        setLoading(true);
        try {
            await api.post('/api/rides/request', {
                driverId: selectedDriver._id,
                origem: shortLabel(originLoc),
                destino: shortLabel(destLoc),
                distanciaKm: distValue,
                data: toISODate(selectedDate),
                hora: time.trim(),
            });
            Alert.alert('Solicitação enviada', 'O motorista vai enviar o orçamento. Acompanhe em "Minhas Viagens" para confirmar o valor.', [
                { text: 'OK', onPress: () => navigate('PassengerAgenda') }
            ]);
        } catch (err: any) {
            Alert.alert('Erro', err.response?.data?.error ?? 'Não foi possível agendar.');
        } finally {
            setLoading(false);
        }
    }

    return (
        <SafeAreaView className="flex-1 bg-background">
            <DriverHeader title="Agendar corrida" showBackButton onBackPress={() => navigate('PassengerDashboard')} />

            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
                <ScrollView contentContainerStyle={contentPadding(isDesktop, { paddingBottom: 20 })} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
                    <View style={isDesktop ? { maxWidth: 760 } : undefined}>

                        <View className="bg-background-paper rounded-2xl border border-surface-border p-5 mb-4">
                            <Text className="text-ink font-bold text-lg mb-4">Trajeto</Text>
                            <AddressAutocomplete label="Saída" iconName="navigate-circle-outline" placeholder="Rua, número e cidade" onLocationSelect={setOriginLoc} onClear={() => setOriginLoc(null)} />
                            <AddressAutocomplete label="Chegada" iconName="flag-outline" placeholder="Para onde você vai?" onLocationSelect={setDestLoc} onClear={() => setDestLoc(null)} />
                            <RouteSelector
                                origin={originLoc}
                                destination={destLoc}
                                onRouteChange={(info) => setDistance(info ? info.distanceKm.toFixed(1).replace('.', ',') : '')}
                            />
                        </View>

                        <View className="bg-background-paper rounded-2xl border border-surface-border p-5 mb-4">
                            <Text className="text-ink font-bold text-lg mb-4">Quando</Text>
                            <View className="flex-row" style={{ gap: 12 }}>
                                <View className="flex-1">
                                    <Text className="text-ink-soft text-sm font-semibold mb-1.5">Data</Text>
                                    <TouchableOpacity
                                        accessibilityRole="button"
                                        accessibilityLabel={selectedDate ? `Data: ${formatBR(selectedDate)}` : 'Escolher data'}
                                        onPress={() => setShowCalendar(true)}
                                        className="flex-row items-center bg-background-paper w-full px-4 rounded-xl border border-surface-border mb-4"
                                        style={{ minHeight: 52 }}
                                    >
                                        <Ionicons name="calendar-outline" size={20} color="#646A8A" />
                                        <Text className={`text-base ml-3 ${selectedDate ? 'text-ink' : 'text-surface-muted'}`}>
                                            {selectedDate ? formatBR(selectedDate) : 'Escolher'}
                                        </Text>
                                    </TouchableOpacity>
                                </View>
                                <View className="flex-1">
                                    <CustomInput label="Horário" iconName="time-outline" placeholder="HH:MM" keyboardType="numeric" maxLength={5} value={time} onChangeText={handleTimeChange} />
                                </View>
                            </View>
                        </View>

                        <View className="bg-background-paper rounded-2xl border border-surface-border p-5 mb-4">
                            <Text className="text-ink font-bold text-lg mb-4">Motorista</Text>
                            {loadingDrivers ? (
                                <ActivityIndicator size="small" color="#1A237E" style={{ marginBottom: 16 }} />
                            ) : drivers.length === 0 ? (
                                <Text className="text-surface-muted text-center p-4">Nenhum motorista disponível no momento.</Text>
                            ) : (
                                <View accessibilityRole="radiogroup">
                                    {drivers.map((d) => {
                                        const sel = selectedDriver?._id === d._id;
                                        return (
                                            <TouchableOpacity
                                                key={d._id}
                                                accessibilityRole="radio"
                                                accessibilityState={{ checked: sel }}
                                                onPress={() => setSelectedDriver(d)}
                                                className={`px-4 rounded-xl border mb-2 flex-row justify-between items-center ${sel ? 'bg-primary-tint border-primary' : 'bg-background-paper border-surface-border'}`}
                                                style={{ minHeight: 64 }}
                                            >
                                                <View className="flex-1">
                                                    <Text className="text-ink font-bold">{d.userId?.nome ?? 'Motorista'}</Text>
                                                    <Text className="text-surface-muted text-sm mt-0.5">
                                                        {d.vehicle ? `${d.vehicle.modelo}, placa ${d.vehicle.placa}` : 'Veículo não cadastrado'}
                                                    </Text>
                                                </View>
                                                <Ionicons name={sel ? 'radio-button-on' : 'radio-button-off'} size={22} color={sel ? '#1A237E' : '#8A8FAD'} />
                                            </TouchableOpacity>
                                        );
                                    })}
                                </View>
                            )}
                        </View>

                        <View className="bg-background-paper rounded-2xl border border-surface-border p-5 mb-4">
                            <Text className="text-ink font-bold text-lg mb-4">Preferências</Text>
                            <View className="mb-4">
                                <SegmentedControl
                                    options={['Padrão', 'VIP']}
                                    selectedValue={category}
                                    onValueChange={(val) => setCategory(val as 'Padrão' | 'VIP')}
                                />
                            </View>
                            <CustomCheckbox label="Vou levar pet" iconName="paw-outline" isChecked={hasPets} onToggle={() => setHasPets(!hasPets)} />
                            <CustomCheckbox label="Preciso de cadeirinha infantil" iconName="body-outline" isChecked={hasChild} onToggle={() => setHasChild(!hasChild)} />
                            <CustomCheckbox label="Levo volume ou carga extra" iconName="cube-outline" isChecked={hasVolume} onToggle={() => setHasVolume(!hasVolume)} />
                        </View>
                    </View>
                </ScrollView>

                {/* Rodapé fixo com a ação principal */}
                <View className="bg-background-paper border-t border-surface-border px-5 pt-4 pb-5">
                    <View style={isDesktop ? { maxWidth: 760, width: '100%', alignSelf: isDesktop ? 'flex-start' : 'auto', marginLeft: 12 } : undefined}>
                        <View className="flex-row items-center mb-2">
                            <Ionicons name="information-circle-outline" size={16} color="#646A8A" />
                            <Text className="text-surface-muted text-sm ml-2 flex-1">O motorista envia o valor e você aceita depois.</Text>
                        </View>
                        <PrimaryButton title="Pedir orçamento" icon="send" onPress={handleConfirm} loading={loading} />
                    </View>
                </View>
            </KeyboardAvoidingView>

            <DatePickerModal
                visible={showCalendar}
                value={selectedDate}
                minDate={new Date()}
                onSelect={(d) => setSelectedDate(d)}
                onClose={() => setShowCalendar(false)}
            />
        </SafeAreaView>
    );
}
