import React, { useEffect, useState } from 'react';
import { Modal, View, Text, TouchableOpacity } from 'react-native';
import { AlertButton } from 'react-native';
import { DialogRequest, dismissDialog, subscribeDialogs } from '../utils/alert';

// Diálogo do app usado pelo utils/alert na web (no celular o Alert é o nativo).
export function DialogHost() {
    const [req, setReq] = useState<DialogRequest | null>(null);

    useEffect(() => subscribeDialogs(setReq), []);

    if (!req) return null;

    // Ordem visual: ação secundária (cancelar) à esquerda, ação principal à direita.
    const buttons = [...req.buttons].sort((a, b) => (a.style === 'cancel' ? -1 : 0) - (b.style === 'cancel' ? -1 : 0));

    function press(b: AlertButton) {
        dismissDialog();
        b.onPress?.();
    }

    return (
        <Modal visible transparent animationType="fade" onRequestClose={() => {
            const cancel = req.buttons.find((b) => b.style === 'cancel');
            press(cancel ?? req.buttons[req.buttons.length - 1]);
        }}>
            <View style={{ flex: 1, backgroundColor: 'rgba(14,20,82,0.45)', justifyContent: 'center', alignItems: 'center', padding: 24 }}>
                <View
                    accessibilityRole="alert"
                    className="bg-background-paper rounded-2xl p-6 w-full"
                    style={{ maxWidth: 420 }}
                >
                    <Text className="text-ink text-lg font-bold mb-2">{req.title}</Text>
                    {!!req.message && <Text className="text-ink-soft text-base leading-6 mb-6">{req.message}</Text>}
                    <View className="flex-row justify-end flex-wrap" style={{ gap: 8 }}>
                        {buttons.map((b, i) => {
                            const isCancel = b.style === 'cancel';
                            const isDanger = b.style === 'destructive';
                            const bg = isCancel ? 'bg-surface-subtle border border-surface-border' : isDanger ? 'bg-status-danger' : 'bg-accent';
                            const fg = isCancel ? 'text-ink' : isDanger ? 'text-white' : 'text-primary';
                            return (
                                <TouchableOpacity
                                    key={`${b.text}-${i}`}
                                    onPress={() => press(b)}
                                    accessibilityRole="button"
                                    className={`px-5 rounded-xl items-center justify-center ${bg}`}
                                    style={{ minHeight: 44 }}
                                    activeOpacity={0.8}
                                >
                                    <Text className={`font-bold text-base ${fg}`}>{b.text ?? 'OK'}</Text>
                                </TouchableOpacity>
                            );
                        })}
                    </View>
                </View>
            </View>
        </Modal>
    );
}
