import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { GeoLocation, RouteResult, getRouteAlternatives } from '../utils/geo';
import { RouteMapView } from './RouteMapView';

interface RouteInfo {
    distanceKm: number;
    durationMin: number;
    tollBRL: number | null;
}

interface Props {
    origin: GeoLocation | null;
    destination: GeoLocation | null;
    onRouteChange: (info: RouteInfo | null) => void;
}

export function RouteSelector({ origin, destination, onRouteChange }: Props) {
    const [routes, setRoutes] = useState<RouteResult[]>([]);
    const [selected, setSelected] = useState(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(false);

    useEffect(() => {
        if (!origin || !destination) {
            setRoutes([]);
            onRouteChange(null);
            return;
        }
        let active = true;
        setLoading(true);
        setError(false);
        getRouteAlternatives(origin.lat, origin.lon, destination.lat, destination.lon)
            .then((rs) => {
                if (!active) return;
                setRoutes(rs);
                setSelected(0);
                onRouteChange({ distanceKm: rs[0].distanceKm, durationMin: rs[0].durationMin, tollBRL: rs[0].tollBRL });
            })
            .catch(() => {
                if (!active) return;
                setError(true);
                setRoutes([]);
                onRouteChange(null);
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => { active = false; };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [origin, destination]);

    function pick(i: number) {
        setSelected(i);
        onRouteChange({ distanceKm: routes[i].distanceKm, durationMin: routes[i].durationMin, tollBRL: routes[i].tollBRL });
    }

    if (!origin || !destination) return null;

    if (loading) {
        return (
            <View className="flex-row items-center bg-primary-tint rounded-xl px-4 mb-4" style={{ minHeight: 48 }}>
                <ActivityIndicator size="small" color="#1A237E" />
                <Text className="text-primary text-sm font-semibold ml-3">Buscando rotas...</Text>
            </View>
        );
    }

    if (error) {
        return (
            <View accessibilityRole="alert" className="flex-row items-center bg-red-50 border border-red-200 rounded-xl px-4 mb-4" style={{ minHeight: 48 }}>
                <Ionicons name="alert-circle-outline" size={18} color="#DC2626" />
                <Text className="text-status-danger text-sm ml-2 flex-1">
                    Não foi possível calcular a rota entre esses endereços. Confira a origem e o destino.
                </Text>
            </View>
        );
    }

    if (routes.length === 0) return null;

    const sel = routes[selected];

    return (
        <View className="mb-4">
            <View className="rounded-2xl overflow-hidden border border-surface-border mb-3">
                <RouteMapView
                    coordinates={sel.coordinates}
                    oLat={origin.lat}
                    oLon={origin.lon}
                    dLat={destination.lat}
                    dLon={destination.lon}
                    height={200}
                />
            </View>

            <Text className="text-ink-soft text-sm font-semibold mb-2">
                {routes.length > 1 ? `Escolha a rota (${routes.length} opções)` : 'Rota encontrada'}
            </Text>
            <View accessibilityRole="radiogroup">
                {routes.map((r, i) => {
                    const isSel = i === selected;
                    return (
                        <TouchableOpacity
                            key={i}
                            accessibilityRole="radio"
                            accessibilityState={{ checked: isSel }}
                            onPress={() => pick(i)}
                            className={`flex-row items-center justify-between px-4 rounded-xl border mb-2 ${isSel ? 'bg-primary-tint border-primary' : 'bg-background-paper border-surface-border'}`}
                            style={{ minHeight: 56 }}
                            activeOpacity={0.7}
                        >
                            <View className="flex-row items-center">
                                <Ionicons name={isSel ? 'radio-button-on' : 'radio-button-off'} size={20} color={isSel ? '#1A237E' : '#8A8FAD'} />
                                <View className="ml-3">
                                    <Text className="text-ink font-bold">Rota {i + 1}</Text>
                                    <Text className="text-surface-muted text-sm">
                                        {r.distanceKm.toFixed(1).replace('.', ',')} km · {r.durationMin} min
                                    </Text>
                                </View>
                            </View>
                            {r.tollBRL != null ? (
                                <View className="bg-orange-50 border border-orange-200 rounded-full px-2.5 py-1">
                                    <Text className="text-orange-800 text-xs font-semibold">Pedágio R$ {r.tollBRL.toFixed(2).replace('.', ',')}</Text>
                                </View>
                            ) : (
                                <View className="bg-green-50 border border-green-200 rounded-full px-2.5 py-1">
                                    <Text className="text-green-800 text-xs font-semibold">Sem pedágio</Text>
                                </View>
                            )}
                        </TouchableOpacity>
                    );
                })}
            </View>
        </View>
    );
}
