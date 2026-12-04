import React, { useState } from 'react';
import { Modal, View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface Option {
    label: string;
    value: string;
}

interface Props {
    iconName?: keyof typeof Ionicons.glyphMap;
    placeholder: string;
    value: string | null;
    options: Option[];
    onSelect: (value: string) => void;
    footerLabel?: string;       // ex.: "Cadastrar novo passageiro"
    onFooterPress?: () => void;
    emptyLabel?: string;
    label?: string;             // rótulo visível acima do campo
}

export function Dropdown({ iconName, placeholder, value, options, onSelect, footerLabel, onFooterPress, emptyLabel, label }: Props) {
    const [open, setOpen] = useState(false);
    const selected = options.find(o => o.value === value);

    return (
        <View className="w-full mb-4">
            {label && <Text className="text-ink-soft text-sm font-semibold mb-1.5">{label}</Text>}
            <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel={`${label ?? placeholder}: ${selected ? selected.label : 'nenhum selecionado'}`}
                onPress={() => setOpen(true)}
                className="flex-row items-center bg-background-paper w-full px-4 rounded-xl border border-surface-border"
                style={{ minHeight: 52 }}
                activeOpacity={0.7}
            >
                {iconName && <Ionicons name={iconName} size={20} color="#646A8A" />}
                <Text className={`flex-1 text-base ${iconName ? 'ml-3' : ''} ${selected ? 'text-ink' : 'text-surface-muted'}`} numberOfLines={1}>
                    {selected ? selected.label : placeholder}
                </Text>
                <Ionicons name="chevron-down" size={20} color="#646A8A" />
            </TouchableOpacity>

            <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
                <TouchableOpacity
                    activeOpacity={1}
                    onPress={() => setOpen(false)}
                    style={{ flex: 1, backgroundColor: 'rgba(14,20,82,0.45)', justifyContent: 'center', alignItems: 'center', padding: 24 }}
                >
                    <TouchableOpacity
                        activeOpacity={1}
                        onPress={() => {}}
                        className="bg-background-paper rounded-2xl w-full overflow-hidden"
                        style={{ maxHeight: 460, maxWidth: 440 }}
                    >
                        <View className="flex-row items-center justify-between px-5 pt-5 pb-3">
                            <Text className="text-ink font-bold text-lg">{label ?? placeholder}</Text>
                            <TouchableOpacity accessibilityRole="button" accessibilityLabel="Fechar" onPress={() => setOpen(false)} style={{ padding: 6 }}>
                                <Ionicons name="close" size={22} color="#646A8A" />
                            </TouchableOpacity>
                        </View>
                        <ScrollView contentContainerStyle={{ paddingHorizontal: 8, paddingBottom: 8 }}>
                            {options.length === 0 ? (
                                <Text className="text-surface-muted text-center p-6">{emptyLabel ?? 'Nenhuma opção disponível.'}</Text>
                            ) : options.map(o => {
                                const isSel = o.value === value;
                                return (
                                    <TouchableOpacity
                                        key={o.value}
                                        accessibilityRole="radio"
                                        accessibilityState={{ checked: isSel }}
                                        onPress={() => { onSelect(o.value); setOpen(false); }}
                                        className={`flex-row items-center justify-between px-4 rounded-xl ${isSel ? 'bg-primary-tint' : ''}`}
                                        style={{ minHeight: 48 }}
                                        activeOpacity={0.7}
                                    >
                                        <Text className={`text-base flex-1 ${isSel ? 'text-primary font-bold' : 'text-ink'}`} numberOfLines={1}>{o.label}</Text>
                                        {isSel && <Ionicons name="checkmark-circle" size={20} color="#1A237E" />}
                                    </TouchableOpacity>
                                );
                            })}
                        </ScrollView>
                        {footerLabel && onFooterPress && (
                            <TouchableOpacity
                                accessibilityRole="button"
                                onPress={() => { setOpen(false); onFooterPress(); }}
                                className="flex-row items-center justify-center border-t border-surface-border"
                                style={{ minHeight: 52 }}
                                activeOpacity={0.7}
                            >
                                <Ionicons name="add-circle-outline" size={20} color="#1A237E" />
                                <Text className="text-primary font-bold ml-2">{footerLabel}</Text>
                            </TouchableOpacity>
                        )}
                    </TouchableOpacity>
                </TouchableOpacity>
            </Modal>
        </View>
    );
}
