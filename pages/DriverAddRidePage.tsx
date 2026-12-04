import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, SafeAreaView, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform, Switch } from 'react-native';
import { Alert } from '../utils/alert';
import { Ionicons } from '@expo/vector-icons';
import { CustomInput } from '../components/CustomInput';
import { PrimaryButton } from '../components/PrimaryButton';
import { Dropdown } from '../components/Dropdown';
import { AddressAutocomplete } from '../components/AddressAutocomplete';
import { DatePickerModal } from '../components/DatePickerModal';
import { RegisterPassengerModal } from '../components/RegisterPassengerModal';
import { RouteSelector } from '../components/RouteSelector';
import { DriverHeader } from '../components/DriverHeader';
import { useResponsive } from '../hooks/useResponsive';
import { useAuth } from '../contexts/AuthContext';
import api from '../config/api';
import { GeoLocation } from '../utils/geo';

interface Props {
    navigate: (screen: string) => void;
}

interface PricingResult {
    totalDistance: number;
    fuelCost: number;
    tollCost: number;
    waitFee: number;
    totalCost: number;
    totalPrice: number;
    netProfit: number;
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

function shortLabel(loc: GeoLocation) {
    return loc.displayName.split(',').slice(0, 3).join(',').trim();
}

function parseBRL(value: string) {
    return parseFloat(value.replace(',', '.'));
}

function formatNumber(value: number, decimals: number) {
    return value.toFixed(decimals).replace('.', ',');
}

export default function DriverAddRidePage({ navigate }: Props) {
    const { driver } = useAuth();
    const { isDesktop } = useResponsive();
    const [passengers, setPassengers] = useState<any[]>([]);
    const [selectedPassengerId, setSelectedPassengerId] = useState<string | null>(null);
    const [showAddPassenger, setShowAddPassenger] = useState(false);
    const [selectedDate, setSelectedDate] = useState<Date | null>(null);
    const [showCalendar, setShowCalendar] = useState(false);
    const [time, setTime] = useState('');
    const [originLoc, setOriginLoc] = useState<GeoLocation | null>(null);
    const [destLoc, setDestLoc] = useState<GeoLocation | null>(null);
    const [routeDistance, setRouteDistance] = useState<number | null>(null);
    const [routeToll, setRouteToll] = useState<number | null>(null);
    const [distance, setDistance] = useState('');
    const [price, setPrice] = useState('');
    const [consumption, setConsumption] = useState('');
    const [fuelPrice, setFuelPrice] = useState('5,80');
    const [pricePerKm, setPricePerKm] = useState('');
    const [waitFee, setWaitFee] = useState('');
    const [isRoundTrip, setIsRoundTrip] = useState(false);
    const [pricing, setPricing] = useState<PricingResult | null>(null);
    const [loading, setLoading] = useState(false);

    const loadPassengers = useCallback(async () => {
        if (!driver?.driverId) return;
        try {
            const { data } = await api.get(`/api/drivers/${driver.driverId}/passengers`);
            setPassengers(Array.isArray(data) ? data : []);
        } catch {}
    }, [driver?.driverId]);

    useEffect(() => {
        loadPassengers();
    }, [loadPassengers]);

    useEffect(() => {
        if (driver?.precoKm) {
            setPricePerKm(driver.precoKm.toString().replace('.', ','));
        }
        if (driver?.driverId) {
            api.get(`/api/vehicles/driver/${driver.driverId}`)
                .then(({ data }) => {
                    if (data?.consumoMedio) {
                        setConsumption(String(data.consumoMedio).replace('.', ','));
                    }
                })
                .catch(() => {});
        }
    }, [driver?.driverId, driver?.precoKm]);

    useEffect(() => {
        if (routeDistance == null) {
            setDistance('');
            setPrice('');
            setPricing(null);
            return;
        }

        const cons = parseBRL(consumption) || 0;
        const fPrice = parseBRL(fuelPrice) || 0;
        const pKm = parseBRL(pricePerKm) || 0;
        const waiting = parseBRL(waitFee) || 0;
        const multiplier = isRoundTrip ? 2 : 1;
        const totalDistance = routeDistance * multiplier;
        const tollCost = (routeToll ?? 0) * multiplier;
        const fuelCost = cons > 0 ? (totalDistance / cons) * fPrice : 0;
        const totalCost = fuelCost + tollCost;
        const totalPrice = (totalDistance * pKm) + waiting;
        const netProfit = totalPrice - totalCost;

        setDistance(formatNumber(totalDistance, 1));
        setPrice(formatNumber(totalPrice, 2));
        setPricing({ totalDistance, fuelCost, tollCost, waitFee: waiting, totalCost, totalPrice, netProfit });
    }, [routeDistance, routeToll, consumption, fuelPrice, pricePerKm, waitFee, isRoundTrip]);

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

    async function handleSaveRide() {
        const passenger = passengers.find(p => p._id === selectedPassengerId);
        if (!passenger) {
            Alert.alert('Atenção', 'Selecione um passageiro ou cadastre um novo.');
            return;
        }
        if (!originLoc || !destLoc) {
            Alert.alert('Atenção', 'Selecione a origem e o destino na lista de sugestões.');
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

        const distValue = parseBRL(distance);
        const priceValue = parseBRL(price);
        if (!distance.trim() || isNaN(distValue) || distValue <= 0) {
            Alert.alert('Atenção', 'Escolha uma rota válida para calcular a distância.');
            return;
        }
        if (!price.trim() || isNaN(priceValue) || priceValue <= 0) {
            Alert.alert('Atenção', 'Informe um valor final válido.');
            return;
        }

        setLoading(true);
        try {
            // O campo da tela mostra a distância total; a API espera a de IDA e
            // dobra sozinha quando idaVolta = true (senão o combustível sairia em dobro).
            const oneWayKm = isRoundTrip ? distValue / 2 : distValue;
            // Custo e lucro NÃO são enviados: o servidor calcula e ignora o que vier.
            const { data: ride } = await api.post('/api/rides', {
                driverId: driver?.driverId,
                passageiroId: passenger._id,
                passageiroNome: passenger.nome,
                data: toISODate(selectedDate),
                hora: time.trim(),
                origem: shortLabel(originLoc),
                destino: shortLabel(destLoc),
                distanciaKm: Math.round(oneWayKm * 100) / 100, // coluna DECIMAL(8,2)
                valor: priceValue,
                idaVolta: isRoundTrip,
                taxaEspera: parseBRL(waitFee) || 0,
                // Pedágio total (ida + volta quando for o caso): é custo, o servidor não multiplica.
                pedagio: pricing?.tollCost ?? 0,
                consumoMedio: parseBRL(consumption) || undefined,
                combustivelPreco: parseBRL(fuelPrice) || 0,
                precoKm: parseBRL(pricePerKm) || 0,
            });
            const lucro = ride?.lucroLiquido ?? ride?.valor ?? priceValue;
            Alert.alert(
                'Corrida confirmada na agenda!',
                `Lucro líquido calculado: R$ ${formatNumber(lucro, 2)}`,
                [{ text: 'OK', onPress: () => navigate('DriverAgenda') }],
            );
        } catch (err: any) {
            Alert.alert('Erro', err.response?.data?.error ?? 'Não foi possível salvar.');
        } finally {
            setLoading(false);
        }
    }

    const passengerOptions = passengers.map(p => ({ label: p.nome, value: p._id }));

    const section = (step: number, title: string, children: React.ReactNode) => (
        <View className="bg-background-paper rounded-2xl border border-surface-border p-5 mb-4">
            <View className="flex-row items-center mb-4">
                <View className="bg-primary rounded-full items-center justify-center mr-3" style={{ width: 28, height: 28 }}>
                    <Text className="text-white font-bold text-sm">{step}</Text>
                </View>
                <Text className="text-ink font-bold text-lg">{title}</Text>
            </View>
            {children}
        </View>
    );

    const passengerSection = section(1, 'Passageiro', (
        <Dropdown
            label="Quem vai viajar"
            iconName="person-outline"
            placeholder="Selecione o passageiro"
            value={selectedPassengerId}
            options={passengerOptions}
            onSelect={setSelectedPassengerId}
            emptyLabel="Você ainda não tem passageiros. Cadastre um abaixo."
            footerLabel="Cadastrar novo passageiro"
            onFooterPress={() => setShowAddPassenger(true)}
        />
    ));

    const whenSection = section(2, 'Data e horário', (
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
                <CustomInput
                    label="Horário"
                    iconName="time-outline"
                    placeholder="HH:MM"
                    keyboardType="numeric"
                    maxLength={5}
                    value={time}
                    onChangeText={handleTimeChange}
                />
            </View>
        </View>
    ));

    const routeSection = section(3, 'Trajeto', (
        <>
            <AddressAutocomplete
                label="Saída"
                iconName="navigate-circle-outline"
                placeholder="Rua, número e cidade"
                onLocationSelect={setOriginLoc}
                onClear={() => {
                    setOriginLoc(null);
                    setRouteDistance(null);
                    setRouteToll(null);
                }}
            />
            <AddressAutocomplete
                label="Chegada"
                iconName="flag-outline"
                placeholder="Rua, número e cidade"
                onLocationSelect={setDestLoc}
                onClear={() => {
                    setDestLoc(null);
                    setRouteDistance(null);
                    setRouteToll(null);
                }}
            />

            <RouteSelector
                origin={originLoc}
                destination={destLoc}
                onRouteChange={(info) => {
                    setRouteDistance(info ? info.distanceKm : null);
                    setRouteToll(info ? info.tollBRL : null);
                }}
            />

            <CustomInput
                label="Distância total (km)"
                hint="Preenchida pela rota escolhida."
                iconName="map-outline"
                placeholder="0,0"
                keyboardType="numeric"
                value={distance}
                onChangeText={setDistance}
            />

            <View className="flex-row items-center justify-between bg-surface-subtle px-4 rounded-xl border border-surface-border" style={{ minHeight: 56 }}>
                <View className="flex-row items-center flex-1">
                    <Ionicons name="swap-horizontal" size={20} color="#1A237E" />
                    <Text className="text-base font-semibold text-ink ml-3">Cobrar ida e volta</Text>
                </View>
                <Switch
                    accessibilityLabel="Cobrar ida e volta"
                    trackColor={{ false: '#D5D8E6', true: '#FDD835' }}
                    thumbColor={isRoundTrip ? '#1A237E' : '#FFFFFF'}
                    onValueChange={setIsRoundTrip}
                    value={isRoundTrip}
                />
            </View>
        </>
    ));

    const costSection = section(4, 'Custos e valor', (
        <>
            <View className="flex-row" style={{ gap: 12 }}>
                <View className="flex-1">
                    <CustomInput label="Consumo (km/L)" iconName="speedometer-outline" placeholder="0,0" keyboardType="numeric" value={consumption} onChangeText={setConsumption} />
                </View>
                <View className="flex-1">
                    <CustomInput label="Combustível (R$/L)" iconName="water-outline" placeholder="0,00" keyboardType="numeric" value={fuelPrice} onChangeText={setFuelPrice} />
                </View>
            </View>
            <View className="flex-row" style={{ gap: 12 }}>
                <View className="flex-1">
                    <CustomInput label="Preço por km (R$)" iconName="cash-outline" placeholder="0,00" keyboardType="numeric" value={pricePerKm} onChangeText={setPricePerKm} />
                </View>
                <View className="flex-1">
                    <CustomInput label="Taxa de espera (R$)" iconName="hourglass-outline" placeholder="0,00" keyboardType="numeric" value={waitFee} onChangeText={setWaitFee} />
                </View>
            </View>
        </>
    ));

    const summary = (
        <View className="bg-background-paper rounded-2xl border border-surface-border p-5 mb-4">
            <Text className="text-ink font-bold text-lg mb-4">Resumo</Text>

            {pricing ? (
                <View className="mb-4">
                    <View className="flex-row justify-between mb-2">
                        <Text className="text-ink-soft">Distância cobrada</Text>
                        <Text className="text-ink font-semibold">{formatNumber(pricing.totalDistance, 1)} km</Text>
                    </View>
                    <View className="flex-row justify-between mb-2">
                        <Text className="text-ink-soft">Combustível</Text>
                        <Text className="text-ink font-semibold">R$ {formatNumber(pricing.fuelCost, 2)}</Text>
                    </View>
                    <View className="flex-row justify-between mb-2">
                        <Text className="text-ink-soft">Pedágio</Text>
                        <Text className="text-ink font-semibold">R$ {formatNumber(pricing.tollCost, 2)}</Text>
                    </View>
                    <View className="flex-row justify-between pb-3 mb-3 border-b border-surface-border">
                        <Text className="text-ink-soft">Custo estimado</Text>
                        <Text className="text-status-danger font-bold">R$ {formatNumber(pricing.totalCost, 2)}</Text>
                    </View>
                    <View className="flex-row justify-between items-center">
                        <View className="flex-1 mr-3">
                            <Text className="text-ink font-semibold">Lucro estimado</Text>
                            <Text className="text-surface-muted text-xs">O servidor confirma ao salvar</Text>
                        </View>
                        <Text className="text-status-success font-bold text-xl">R$ {formatNumber(pricing.netProfit, 2)}</Text>
                    </View>
                </View>
            ) : (
                <Text className="text-surface-muted mb-4">Escolha a saída, a chegada e a rota para ver custos e lucro.</Text>
            )}

            <CustomInput
                label="Valor final da corrida (R$)"
                iconName="cash-outline"
                placeholder="0,00"
                keyboardType="numeric"
                value={price}
                onChangeText={(text) => {
                    setPrice(text);
                    const manualPrice = parseBRL(text);
                    setPricing(prev => prev && !isNaN(manualPrice)
                        ? { ...prev, totalPrice: manualPrice, netProfit: manualPrice - prev.totalCost }
                        : prev);
                }}
            />

            <PrimaryButton title="Adicionar à agenda" icon="checkmark-circle-outline" onPress={handleSaveRide} loading={loading} />
        </View>
    );

    return (
        <SafeAreaView className="flex-1 bg-background">
            <DriverHeader
                title="Nova corrida"
                subtitle="Corrida combinada direto com o passageiro"
                showBackButton
                onBackPress={() => navigate('DriverAgenda')}
            />

            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
                <ScrollView
                    contentContainerStyle={{ padding: isDesktop ? 32 : 20, paddingTop: isDesktop ? 8 : 20, paddingBottom: 40 }}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                >
                    {isDesktop ? (
                        <View className="flex-row items-start" style={{ gap: 24 }}>
                            <View style={{ flex: 1.4 }}>
                                {passengerSection}
                                {whenSection}
                                {routeSection}
                                {costSection}
                            </View>
                            <View style={{ flex: 1 }}>{summary}</View>
                        </View>
                    ) : (
                        <>
                            {passengerSection}
                            {whenSection}
                            {routeSection}
                            {costSection}
                            {summary}
                        </>
                    )}
                </ScrollView>
            </KeyboardAvoidingView>

            <RegisterPassengerModal
                visible={showAddPassenger}
                driverId={driver?.driverId}
                onClose={() => setShowAddPassenger(false)}
                onCreated={(p) => {
                    setShowAddPassenger(false);
                    setPassengers(prev => [p, ...prev]);
                    setSelectedPassengerId(p._id);
                }}
            />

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
