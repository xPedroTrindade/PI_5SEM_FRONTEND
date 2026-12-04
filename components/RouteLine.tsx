import React from 'react';
import { View, Text } from 'react-native';

interface RouteLineProps {
    origin?: string;
    destination: string;
    // Sem rótulos "Saída/Chegada", textos em uma linha (para cartões).
    compact?: boolean;
    // Algo à direita do destino (ex.: distância).
    trailing?: React.ReactNode;
}

// Assinatura visual do DriverPro: o trajeto como uma faixa de estrada.
// Saída = anel azul; faixa amarela tracejada; chegada = ponto amarelo.
export function RouteLine({ origin, destination, compact, trailing }: RouteLineProps) {
    const gap = compact ? 10 : 18;

    return (
        <View className="flex-row">
            <View className="items-center mr-3" style={{ width: 14, paddingTop: compact ? 4 : 20 }}>
                {origin !== undefined && (
                    <>
                        <View className="rounded-full border-primary bg-background-paper" style={{ width: 12, height: 12, borderWidth: 3 }} />
                        <View className="items-center" style={{ flex: 1, paddingVertical: 3, gap: 3, minHeight: gap }}>
                            {[0, 1, 2].map((i) => (
                                <View key={i} className="bg-accent rounded-full" style={{ width: 3, flex: 1, minHeight: 3 }} />
                            ))}
                        </View>
                    </>
                )}
                <View className="rounded-full bg-accent border-primary" style={{ width: 14, height: 14, borderWidth: 2 }} />
            </View>

            <View className="flex-1">
                {origin !== undefined && (
                    <View style={{ marginBottom: gap }}>
                        {!compact && <Text className="text-surface-muted text-xs mb-0.5">Saída</Text>}
                        <Text className={compact ? 'text-ink-soft text-sm' : 'text-ink font-semibold text-base'} numberOfLines={compact ? 1 : 2}>
                            {origin}
                        </Text>
                    </View>
                )}
                <View className="flex-row items-end">
                    <View className="flex-1">
                        {!compact && <Text className="text-surface-muted text-xs mb-0.5">Chegada</Text>}
                        <Text className={compact ? 'text-ink font-semibold text-sm' : 'text-ink font-semibold text-base'} numberOfLines={compact ? 1 : 2}>
                            {destination}
                        </Text>
                    </View>
                    {trailing && <View className="ml-3">{trailing}</View>}
                </View>
            </View>
        </View>
    );
}
