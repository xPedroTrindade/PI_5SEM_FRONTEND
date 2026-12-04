import React, { useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export const MONTH_NAMES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
const WEEKDAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

interface Props {
    year: number;
    month: number; // 0-11
    selectedDay: number;
    daysWithRides: number[];
    onPrevMonth: () => void;
    onNextMonth: () => void;
    onSelectDay: (day: number) => void;
    // true quando fica sobre fundo claro (cabeçalho do computador)
    light?: boolean;
    // "grid": calendário do mês inteiro (computador, onde a faixa não rola com o mouse)
    variant?: 'strip' | 'grid';
    rideCounts?: Record<number, number>;
    onToday?: () => void;
}

// Calendário mensal em grade: todos os dias visíveis, com a quantidade de corridas.
function MonthGrid({ year, month, selectedDay, daysWithRides, onPrevMonth, onNextMonth, onSelectDay, rideCounts, onToday }: Props) {
    const today = new Date();
    const isCurrentMonth = today.getFullYear() === year && today.getMonth() === month;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstWeekDay = new Date(year, month, 1).getDay();
    const cells: (number | null)[] = [
        ...Array.from({ length: firstWeekDay }, () => null),
        ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
    ];
    while (cells.length % 7 !== 0) cells.push(null);
    const weeks = Array.from({ length: cells.length / 7 }, (_, w) => cells.slice(w * 7, w * 7 + 7));

    return (
        <View>
            <View className="flex-row items-center mb-4">
                <TouchableOpacity accessibilityRole="button" accessibilityLabel="Mês anterior" onPress={onPrevMonth}
                    className="rounded-full items-center justify-center bg-background-paper border border-surface-border" style={{ width: 40, height: 40 }}>
                    <Ionicons name="chevron-back" size={20} color="#1A237E" />
                </TouchableOpacity>
                <Text className="text-ink text-lg font-bold flex-1 text-center">{MONTH_NAMES[month]} {year}</Text>
                <TouchableOpacity accessibilityRole="button" accessibilityLabel="Próximo mês" onPress={onNextMonth}
                    className="rounded-full items-center justify-center bg-background-paper border border-surface-border" style={{ width: 40, height: 40 }}>
                    <Ionicons name="chevron-forward" size={20} color="#1A237E" />
                </TouchableOpacity>
            </View>

            <View className="flex-row mb-1">
                {WEEKDAYS.map((w) => (
                    <Text key={w} className="text-surface-muted text-xs font-semibold text-center" style={{ width: `${100 / 7}%` }}>{w}</Text>
                ))}
            </View>

            {weeks.map((week, wi) => (
                <View key={wi} className="flex-row">
                    {week.map((day, di) => {
                        if (!day) return <View key={di} style={{ width: `${100 / 7}%`, height: 58 }} />;
                        const isSelected = selectedDay === day;
                        const isToday = isCurrentMonth && today.getDate() === day;
                        const count = rideCounts?.[day] ?? (daysWithRides.includes(day) ? 1 : 0);
                        return (
                            <View key={di} style={{ width: `${100 / 7}%`, height: 58, padding: 3 }}>
                                <TouchableOpacity
                                    accessibilityRole="button"
                                    accessibilityState={{ selected: isSelected }}
                                    accessibilityLabel={`${day} de ${MONTH_NAMES[month]}${count ? `, ${count} corrida${count > 1 ? 's' : ''}` : ''}`}
                                    onPress={() => onSelectDay(day)}
                                    className={`flex-1 rounded-xl items-center justify-center ${isSelected ? 'bg-accent' : count ? 'bg-primary-tint' : ''} ${isToday && !isSelected ? 'border-2 border-primary' : ''}`}
                                >
                                    <Text className={`text-base font-bold ${isSelected || count ? 'text-primary' : 'text-ink'}`}>{day}</Text>
                                    {count > 0 && (
                                        <Text className={`font-semibold ${isSelected ? 'text-primary' : 'text-ink-soft'}`} style={{ fontSize: 10 }}>
                                            {count} {count > 1 ? 'corridas' : 'corrida'}
                                        </Text>
                                    )}
                                </TouchableOpacity>
                            </View>
                        );
                    })}
                </View>
            ))}

            {onToday && (
                <View className="flex-row items-center justify-between mt-3">
                    <View className="flex-row items-center">
                        <View className="rounded bg-primary-tint mr-1.5" style={{ width: 12, height: 12 }} />
                        <Text className="text-surface-muted text-xs mr-3">Com corridas</Text>
                        <View className="rounded border-2 border-primary mr-1.5" style={{ width: 12, height: 12 }} />
                        <Text className="text-surface-muted text-xs">Hoje</Text>
                    </View>
                    <TouchableOpacity accessibilityRole="button" onPress={onToday} className="px-3 py-1.5 rounded-lg border border-surface-border">
                        <Text className="text-primary font-semibold text-sm">Ir para hoje</Text>
                    </TouchableOpacity>
                </View>
            )}
        </View>
    );
}

// Seletor de mês + faixa de dias, usado nas agendas do motorista e do passageiro.
export function MonthDayStrip(props: Props) {
    if (props.variant === 'grid') return <MonthGrid {...props} />;
    return <DayStrip {...props} />;
}

function DayStrip({ year, month, selectedDay, daysWithRides, onPrevMonth, onNextMonth, onSelectDay, light }: Props) {
    const scroll = useRef<ScrollView>(null);
    const today = new Date();
    const isCurrentMonth = today.getFullYear() === year && today.getMonth() === month;
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    // Leva a faixa até o dia selecionado ao trocar de mês.
    useEffect(() => {
        const t = setTimeout(() => {
            scroll.current?.scrollTo({ x: Math.max(0, (selectedDay - 3) * 64), animated: false });
        }, 50);
        return () => clearTimeout(t);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [month, year]);

    const navBtnClass = light ? 'bg-background-paper border border-surface-border' : '';
    const navBtnStyle = light ? { width: 40, height: 40 } : { width: 40, height: 40, backgroundColor: 'rgba(255,255,255,0.12)' };

    return (
        <View>
            <View className="flex-row justify-between items-center mb-3">
                <TouchableOpacity accessibilityRole="button" accessibilityLabel="Mês anterior" onPress={onPrevMonth}
                    className={`rounded-full items-center justify-center ${navBtnClass}`} style={navBtnStyle}>
                    <Ionicons name="chevron-back" size={20} color={light ? '#1A237E' : '#FDD835'} />
                </TouchableOpacity>
                <Text className={`text-lg font-bold ${light ? 'text-ink' : 'text-white'}`}>{MONTH_NAMES[month]} {year}</Text>
                <TouchableOpacity accessibilityRole="button" accessibilityLabel="Próximo mês" onPress={onNextMonth}
                    className={`rounded-full items-center justify-center ${navBtnClass}`} style={navBtnStyle}>
                    <Ionicons name="chevron-forward" size={20} color={light ? '#1A237E' : '#FDD835'} />
                </TouchableOpacity>
            </View>

            <ScrollView ref={scroll} horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
                    const isSelected = selectedDay === day;
                    const isToday = isCurrentMonth && today.getDate() === day;
                    const hasRide = daysWithRides.includes(day);
                    const weekDay = WEEKDAYS[new Date(year, month, day).getDay()];
                    const bg = isSelected ? 'bg-accent' : light ? 'bg-background-paper border border-surface-border' : '';
                    return (
                        <TouchableOpacity
                            key={day}
                            accessibilityRole="button"
                            accessibilityState={{ selected: isSelected }}
                            accessibilityLabel={`${day} de ${MONTH_NAMES[month]}${hasRide ? ', tem corridas' : ''}`}
                            onPress={() => onSelectDay(day)}
                            className={`items-center justify-center rounded-xl ${bg}`}
                            style={[{ width: 56, height: 68 }, !isSelected && !light ? { backgroundColor: 'rgba(255,255,255,0.10)' } : null]}
                        >
                            <Text
                                className={`text-xs font-semibold ${isSelected ? 'text-primary' : light ? 'text-surface-muted' : ''}`}
                                style={!isSelected && !light ? { color: '#C9CCEB' } : undefined}
                            >
                                {isToday ? 'Hoje' : weekDay}
                            </Text>
                            <Text className={`text-xl font-bold ${isSelected ? 'text-primary' : light ? 'text-ink' : 'text-white'}`}>{day}</Text>
                            <View className={`rounded-full mt-1 ${hasRide ? (isSelected ? 'bg-primary' : 'bg-accent') : ''}`} style={{ width: 6, height: 6 }} />
                        </TouchableOpacity>
                    );
                })}
            </ScrollView>
        </View>
    );
}
