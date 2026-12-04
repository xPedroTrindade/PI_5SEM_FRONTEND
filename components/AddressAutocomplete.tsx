import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, Keyboard, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { searchAddress, resolvePlace, Prediction, GeoLocation } from '../utils/geo';

interface Props {
    placeholder: string;
    iconName: keyof typeof Ionicons.glyphMap;
    initialValue?: string;
    onLocationSelect: (location: GeoLocation) => void;
    onClear?: () => void;
    label?: string; // rótulo visível acima do campo
}

const WEB_NO_OUTLINE: any = Platform.OS === 'web' ? { outlineStyle: 'none' } : null;

export function AddressAutocomplete({ placeholder, iconName, initialValue = '', onLocationSelect, onClear, label }: Props) {
    const [query, setQuery] = useState(initialValue);
    const [suggestions, setSuggestions] = useState<Prediction[]>([]);
    const [loading, setLoading] = useState(false);
    const [confirmed, setConfirmed] = useState(false);
    const [focused, setFocused] = useState(false);
    const [searchError, setSearchError] = useState<string | null>(null);
    const debounce = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => { setQuery(initialValue); }, [initialValue]);

    function handleChange(text: string) {
        setQuery(text);
        setConfirmed(false);
        setSearchError(null);
        if (debounce.current) clearTimeout(debounce.current);
        if (text.length < 3) { setSuggestions([]); return; }
        debounce.current = setTimeout(async () => {
            setLoading(true);
            try {
                const results = await searchAddress(text);
                setSuggestions(results);
            } catch (err: any) {
                setSuggestions([]);
                setSearchError(err?.response?.data?.error ?? 'Não foi possível buscar endereços agora. Tente de novo em instantes.');
            }
            finally { setLoading(false); }
        }, 400);
    }

    async function handleSelect(p: Prediction) {
        Keyboard.dismiss();
        setSuggestions([]);
        setLoading(true);
        try {
            const loc = await resolvePlace(p);
            const short = loc.displayName.split(',').slice(0, 3).join(',').trim();
            setQuery(short);
            setConfirmed(true);
            onLocationSelect(loc);
        } catch (err: any) {
            // mantém o texto digitado e explica o que houve
            setSearchError(err?.response?.data?.error ?? 'Não foi possível confirmar este endereço. Tente outra sugestão.');
        } finally {
            setLoading(false);
        }
    }

    function handleClear() {
        setQuery('');
        setSuggestions([]);
        setConfirmed(false);
        onClear?.();
    }

    const borderClass = confirmed ? 'border-green-500' : focused ? 'border-primary' : 'border-surface-border';

    return (
        <View className="mb-3">
            {label && <Text className="text-ink-soft text-sm font-semibold mb-1.5">{label}</Text>}
            <View
                className={`flex-row items-center bg-background-paper border rounded-xl px-4 ${borderClass}`}
                style={[
                    { minHeight: 52 },
                    focused && !confirmed && Platform.OS === 'web' ? ({ boxShadow: '0 0 0 3px rgba(26,35,126,0.14)' } as any) : null,
                ]}
            >
                <Ionicons name={iconName} size={20} color={confirmed ? '#16A34A' : focused ? '#1A237E' : '#646A8A'} />
                <TextInput
                    className="flex-1 ml-3 text-ink text-base"
                    placeholder={placeholder}
                    placeholderTextColor="#8A8FAD"
                    accessibilityLabel={label ?? placeholder}
                    value={query}
                    onChangeText={handleChange}
                    onFocus={() => setFocused(true)}
                    onBlur={() => setFocused(false)}
                    returnKeyType="search"
                    style={[{ paddingVertical: 14, minWidth: 0 }, WEB_NO_OUTLINE]}
                />
                {loading
                    ? <ActivityIndicator size="small" color="#1A237E" />
                    : confirmed
                        ? <Ionicons name="checkmark-circle" size={20} color="#16A34A" accessibilityLabel="Endereço confirmado" />
                        : query.length > 0
                            ? <TouchableOpacity accessibilityRole="button" accessibilityLabel="Limpar endereço" onPress={handleClear} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                                <Ionicons name="close-circle" size={20} color="#8A8FAD" />
                              </TouchableOpacity>
                            : null
                }
            </View>

            {searchError && (
                <View accessibilityRole="alert" className="flex-row items-center mt-1.5">
                    <Ionicons name="alert-circle-outline" size={16} color="#DC2626" />
                    <Text className="text-status-danger text-sm ml-1.5 flex-1">{searchError}</Text>
                </View>
            )}

            {/* Sugestões no fluxo da página (não flutuam por cima dos outros campos) */}
            {suggestions.length > 0 && (
                <View accessibilityRole="list" className="bg-background-paper border border-surface-border rounded-xl mt-1.5 overflow-hidden">
                    {suggestions.map((item, i) => (
                        <TouchableOpacity
                            key={item.id + i}
                            accessibilityRole="button"
                            onPress={() => handleSelect(item)}
                            className={`px-4 flex-row items-center ${i < suggestions.length - 1 ? 'border-b border-surface-border' : ''}`}
                            style={{ minHeight: 48, paddingVertical: 10 }}
                            activeOpacity={0.7}
                        >
                            <Ionicons name="location-outline" size={18} color="#646A8A" style={{ marginRight: 10 }} />
                            <Text className="text-ink text-sm flex-1" numberOfLines={2}>{item.label}</Text>
                        </TouchableOpacity>
                    ))}
                </View>
            )}
        </View>
    );
}
