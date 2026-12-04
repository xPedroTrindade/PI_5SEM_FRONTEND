import React from 'react';
import { View, Text, SafeAreaView, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { DriverHeader } from '../components/DriverHeader';

interface Props {
    navigate: (screen: string) => void;
}

const TEAM = [
    'João Pedro Alves',
    'Laís Caneschi de Siqueira',
    'Leonardo Henrique Trindade',
    'Lucas Oliveira Rodrigues',
    'Lucas Rodrigues França',
    'Pedro Henrique Trindade',
];

const FEATURES: { icon: keyof typeof Ionicons.glyphMap; title: string; text: string }[] = [
    { icon: 'logo-whatsapp', title: 'Pedidos pelo WhatsApp', text: 'O passageiro pede pelo WhatsApp e o pedido aparece na agenda do motorista.' },
    { icon: 'calculator-outline', title: 'Orçamento pela rota', text: 'Distância, combustível e pedágio calculados para chegar ao preço certo.' },
    { icon: 'trending-up-outline', title: 'Lucro de cada corrida', text: 'Custos e lucro líquido registrados a cada corrida concluída.' },
];

export default function AboutPage({ navigate }: Props) {
    return (
        <SafeAreaView className="flex-1 bg-background">
            <DriverHeader title="Sobre o DriverPro" showBackButton onBackPress={() => navigate('Login')} />

            <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
                <View className="flex-row items-center mb-6">
                    <View className="bg-primary rounded-2xl items-center justify-center" style={{ width: 64, height: 64 }}>
                        <Ionicons name="car-sport" size={32} color="#FDD835" />
                    </View>
                    <View className="ml-4">
                        <Text className="text-ink font-bold text-2xl">DriverPro</Text>
                        <Text className="text-surface-muted">Versão 1.0.0 (MVP)</Text>
                    </View>
                </View>

                <Text className="text-ink-soft text-base leading-6 mb-6">
                    Um app para motoristas particulares organizarem pedidos, preços, agenda e o resultado de cada corrida em um só lugar.
                </Text>

                <View className="mb-6" style={{ gap: 12 }}>
                    {FEATURES.map((f) => (
                        <View key={f.title} className="flex-row bg-background-paper border border-surface-border rounded-2xl p-4">
                            <View className="bg-primary-tint rounded-xl items-center justify-center mr-4" style={{ width: 40, height: 40 }}>
                                <Ionicons name={f.icon} size={20} color="#1A237E" />
                            </View>
                            <View className="flex-1">
                                <Text className="text-ink font-bold text-base">{f.title}</Text>
                                <Text className="text-surface-muted text-sm mt-0.5 leading-5">{f.text}</Text>
                            </View>
                        </View>
                    ))}
                </View>

                <View className="bg-background-paper border border-surface-border rounded-2xl p-5 mb-6">
                    <Text className="text-ink font-bold text-lg mb-3">Equipe</Text>
                    {TEAM.map((name) => (
                        <View key={name} className="flex-row items-center py-2">
                            <Ionicons name="person-circle-outline" size={22} color="#1A237E" />
                            <Text className="text-ink-soft text-base ml-2">{name}</Text>
                        </View>
                    ))}
                </View>

                <View className="flex-row items-center justify-center">
                    <Ionicons name="school-outline" size={18} color="#646A8A" />
                    <Text className="text-surface-muted text-sm ml-2">Projeto Integrador de ADS, FATEC Indaiatuba</Text>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}
