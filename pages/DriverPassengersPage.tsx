import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, SafeAreaView, ScrollView, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { RegisterPassengerModal } from '../components/RegisterPassengerModal';
import { EmptyState } from '../components/EmptyState';
import { Avatar } from '../components/Avatar';
import { DriverHeader } from '../components/DriverHeader';
import { PrimaryButton } from '../components/PrimaryButton';
import { useAuth } from '../contexts/AuthContext';
import { useResponsive, contentPadding } from '../hooks/useResponsive';
import api from '../config/api';

interface Props {
    navigate: (screen: string) => void;
}

export default function DriverPassengersPage({ navigate }: Props) {
    const { driver } = useAuth();
    const { isDesktop } = useResponsive();
    const [passengers, setPassengers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showAdd, setShowAdd] = useState(false);

    const load = useCallback(async () => {
        if (!driver?.driverId) return;
        setLoading(true);
        try {
            const { data } = await api.get(`/api/drivers/${driver.driverId}/passengers`);
            setPassengers(Array.isArray(data) ? data : []);
        } catch {}
        finally { setLoading(false); }
    }, [driver?.driverId]);

    useEffect(() => { load(); }, [load]);

    return (
        <SafeAreaView className="flex-1 bg-background">
            <DriverHeader
                title="Meus passageiros"
                subtitle={passengers.length > 0 ? `${passengers.length} cadastrados` : undefined}
                showBackButton
                onBackPress={() => navigate('DriverSettings')}
            />

            <ScrollView contentContainerStyle={contentPadding(isDesktop)} showsVerticalScrollIndicator={false}>
                <View className="flex-row items-center justify-between mb-5" style={{ gap: 16 }}>
                    <Text className="text-surface-muted text-base flex-1">
                        Passageiros cadastrados aparecem na lista ao registrar uma corrida.
                    </Text>
                    <View style={{ width: isDesktop ? 240 : 150 }}>
                        <PrimaryButton title={isDesktop ? 'Cadastrar passageiro' : 'Cadastrar'} icon="person-add-outline" onPress={() => setShowAdd(true)} style={{ marginTop: 0 }} />
                    </View>
                </View>

                {loading ? (
                    <ActivityIndicator size="large" color="#1A237E" style={{ marginTop: 20 }} />
                ) : passengers.length > 0 ? (
                    <View style={isDesktop ? { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -6 } : undefined}>
                        {passengers.map((p) => (
                            <View key={p._id} style={isDesktop ? { width: '50%', paddingHorizontal: 6 } : undefined}>
                                <View className="flex-row items-center bg-background-paper p-4 rounded-2xl border border-surface-border mb-3">
                                    <Avatar size="md" />
                                    <View className="ml-3 flex-1">
                                        <Text className="text-ink font-bold text-base" numberOfLines={1}>{p.nome}</Text>
                                        <Text className="text-surface-muted text-sm" numberOfLines={1}>{p.email}</Text>
                                    </View>
                                    {p.telefone ? (
                                        <View className="flex-row items-center bg-surface-subtle rounded-full px-3 py-1">
                                            <Ionicons name="call-outline" size={14} color="#3B4063" />
                                            <Text className="text-ink-soft text-xs font-semibold ml-1">{p.telefone}</Text>
                                        </View>
                                    ) : null}
                                </View>
                            </View>
                        ))}
                    </View>
                ) : (
                    <EmptyState
                        iconName="people-outline"
                        title="Nenhum passageiro ainda"
                        description="Cadastre seus passageiros frequentes para agilizar o registro das corridas."
                        actionTitle="Cadastrar passageiro"
                        onAction={() => setShowAdd(true)}
                    />
                )}
            </ScrollView>

            <RegisterPassengerModal
                visible={showAdd}
                driverId={driver?.driverId}
                onClose={() => setShowAdd(false)}
                onCreated={() => { setShowAdd(false); load(); }}
            />
        </SafeAreaView>
    );
}
