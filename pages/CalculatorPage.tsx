import React, { useState, useEffect } from 'react';
import { View, Text, SafeAreaView, ScrollView, Switch, Keyboard } from 'react-native';
import { Alert } from '../utils/alert';
import { Ionicons } from '@expo/vector-icons';
import { CustomInput } from '../components/CustomInput';
import { PrimaryButton } from '../components/PrimaryButton';
import { AddressAutocomplete } from '../components/AddressAutocomplete';
import { RouteSelector } from '../components/RouteSelector';
import { DriverHeader } from '../components/DriverHeader';
import { DriverBottomNav } from '../components/DriverBottomNav';
import { GeoLocation } from '../utils/geo';
import { useAuth } from '../contexts/AuthContext';
import { useResponsive, contentPadding } from '../hooks/useResponsive';
import api from '../config/api';

interface Props {
    navigate: (screen: string) => void;
}

export default function CalculatorPage({ navigate }: Props) {
    const { driver } = useAuth();
    const { isDesktop } = useResponsive();

    const [originLoc, setOriginLoc] = useState<GeoLocation | null>(null);
    const [destLoc, setDestLoc] = useState<GeoLocation | null>(null);
    const [routeDistance, setRouteDistance] = useState<number | null>(null);
    const [routeToll, setRouteToll] = useState<number | null>(null);
    const [consumption, setConsumption] = useState('');
    const [fuelPrice, setFuelPrice] = useState('5.80');
    const [pricePerKm, setPricePerKm] = useState('');
    const [isRoundTrip, setIsRoundTrip] = useState(false);
    const [results, setResults] = useState<{ distance: string; fuel: string; toll: string; cost: string; profit: string; total: string } | null>(null);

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

    const handleCalculate = () => {
        Keyboard.dismiss();
        if (routeDistance == null) {
            Alert.alert('Atenção', 'Escolha a origem e o destino para calcular a rota.');
            return;
        }
        const cons = parseFloat(consumption.replace(',', '.')) || 1;
        const fPrice = parseFloat(fuelPrice.replace(',', '.')) || 0;
        const pKm = parseFloat(pricePerKm.replace(',', '.')) || 0;

        const mult = isRoundTrip ? 2 : 1;
        const totalDist = routeDistance * mult;
        const totalToll = (routeToll ?? 0) * mult;
        const fuelCost = (totalDist / cons) * fPrice;
        const totalCost = fuelCost + totalToll;
        const totalPrice = totalDist * pKm;
        const netProfit = totalPrice - totalCost;

        setResults({
            distance: totalDist.toFixed(1).replace('.', ','),
            fuel: fuelCost.toFixed(2).replace('.', ','),
            toll: totalToll.toFixed(2).replace('.', ','),
            cost: totalCost.toFixed(2).replace('.', ','),
            profit: netProfit.toFixed(2).replace('.', ','),
            total: totalPrice.toFixed(2).replace('.', ','),
        });
    };

    const inputs = (
        <>
            <View className="bg-background-paper rounded-2xl border border-surface-border p-5 mb-4">
                <Text className="text-ink font-bold text-lg mb-4">Trajeto</Text>
                <AddressAutocomplete label="Saída" iconName="navigate-circle-outline" placeholder="Rua, número e cidade" onLocationSelect={setOriginLoc} onClear={() => setOriginLoc(null)} />
                <AddressAutocomplete label="Chegada" iconName="flag-outline" placeholder="Rua, número e cidade" onLocationSelect={setDestLoc} onClear={() => setDestLoc(null)} />
                <RouteSelector
                    origin={originLoc}
                    destination={destLoc}
                    onRouteChange={(info) => {
                        setRouteDistance(info ? info.distanceKm : null);
                        setRouteToll(info ? info.tollBRL : null);
                    }}
                />
                <View className="flex-row items-center justify-between bg-surface-subtle px-4 rounded-xl border border-surface-border" style={{ minHeight: 56 }}>
                    <View className="flex-row items-center flex-1">
                        <Ionicons name="swap-horizontal" size={20} color="#1A237E" />
                        <Text className="text-base font-semibold text-ink ml-3">Ida e volta</Text>
                    </View>
                    <Switch
                        accessibilityLabel="Ida e volta"
                        trackColor={{ false: '#D5D8E6', true: '#FDD835' }}
                        thumbColor={isRoundTrip ? '#1A237E' : '#FFFFFF'}
                        onValueChange={setIsRoundTrip}
                        value={isRoundTrip}
                    />
                </View>
            </View>

            <View className="bg-background-paper rounded-2xl border border-surface-border p-5 mb-4">
                <Text className="text-ink font-bold text-lg mb-1">Seus custos</Text>
                <Text className="text-surface-muted text-sm mb-4">Consumo e preço por km vêm do seu perfil.</Text>
                <View className="flex-row" style={{ gap: 12 }}>
                    <View className="flex-1">
                        <CustomInput label="Consumo (km/L)" iconName="speedometer-outline" placeholder="0,0" keyboardType="numeric" value={consumption} onChangeText={setConsumption} />
                    </View>
                    <View className="flex-1">
                        <CustomInput label="Combustível (R$/L)" iconName="water-outline" placeholder="0,00" keyboardType="numeric" value={fuelPrice} onChangeText={setFuelPrice} />
                    </View>
                </View>
                <CustomInput label="Preço por km (R$)" iconName="cash-outline" placeholder="0,00" keyboardType="numeric" value={pricePerKm} onChangeText={setPricePerKm} />
                <PrimaryButton title="Calcular" icon="calculator-outline" onPress={handleCalculate} />
            </View>
        </>
    );

    const resultPanel = results ? (
        <View className="mb-4">
            <View className="bg-primary rounded-2xl p-5 mb-4">
                <Text className="text-sm" style={{ color: '#C9CCEB' }}>Preço sugerido ao passageiro</Text>
                <Text className="text-white font-bold mt-1" style={{ fontSize: 34, lineHeight: 40 }}>R$ {results.total}</Text>
                <View className="flex-row mt-4 pt-4" style={{ borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.15)', gap: 16 }}>
                    <View className="flex-1">
                        <Text className="text-xs" style={{ color: '#C9CCEB' }}>Lucro líquido</Text>
                        <Text className="text-accent font-bold text-xl">R$ {results.profit}</Text>
                    </View>
                    <View className="flex-1">
                        <Text className="text-xs" style={{ color: '#C9CCEB' }}>Custo estimado</Text>
                        <Text className="text-white font-bold text-xl">R$ {results.cost}</Text>
                    </View>
                </View>
            </View>
            <View className="bg-background-paper rounded-2xl border border-surface-border p-5">
                <View className="flex-row justify-between mb-2">
                    <Text className="text-ink-soft">Distância {isRoundTrip ? '(ida e volta)' : ''}</Text>
                    <Text className="text-ink font-semibold">{results.distance} km</Text>
                </View>
                <View className="flex-row justify-between mb-2">
                    <Text className="text-ink-soft">Combustível</Text>
                    <Text className="text-ink font-semibold">R$ {results.fuel}</Text>
                </View>
                <View className="flex-row justify-between">
                    <Text className="text-ink-soft">Pedágio</Text>
                    <Text className="text-ink font-semibold">R$ {results.toll}</Text>
                </View>
            </View>
        </View>
    ) : (
        <View className="bg-background-paper rounded-2xl border border-dashed border-surface-border p-6 items-center mb-4">
            <View className="bg-primary-tint rounded-2xl items-center justify-center mb-3" style={{ width: 56, height: 56 }}>
                <Ionicons name="calculator-outline" size={26} color="#1A237E" />
            </View>
            <Text className="text-ink font-bold text-base">O resultado aparece aqui</Text>
            <Text className="text-surface-muted text-sm text-center mt-1">Escolha a rota e toque em Calcular para ver preço, custo e lucro.</Text>
        </View>
    );

    return (
        <SafeAreaView className="flex-1 bg-background">
            <DriverHeader title="Calculadora de lucro" showBackButton={!isDesktop} onBackPress={() => navigate('DriverDashboard')} />

            <ScrollView contentContainerStyle={contentPadding(isDesktop)} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
                {isDesktop ? (
                    <View className="flex-row items-start" style={{ gap: 24 }}>
                        <View style={{ flex: 1.3 }}>{inputs}</View>
                        <View style={{ flex: 1 }}>{resultPanel}</View>
                    </View>
                ) : (
                    <>
                        {inputs}
                        {resultPanel}
                    </>
                )}
            </ScrollView>

            <DriverBottomNav currentScreen="Calculator" navigate={navigate} />
        </SafeAreaView>
    );
}
