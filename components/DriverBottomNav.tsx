import React from 'react';
import { BottomNav, BottomNavItem } from './BottomNav';

interface DriverBottomNavProps {
    currentScreen: string;
    navigate: (screen: string) => void;
}

// "Sair" saiu da barra (era fácil tocar sem querer) e foi para o Perfil.
const ITEMS: BottomNavItem[] = [
    { screen: 'DriverDashboard', label: 'Início', icon: 'home-outline', iconActive: 'home' },
    { screen: 'DriverAgenda', label: 'Agenda', icon: 'calendar-outline', iconActive: 'calendar' },
    { screen: 'Calculator', label: 'Calcular', icon: 'calculator-outline', iconActive: 'calculator' },
    { screen: 'DriverHistory', label: 'Histórico', icon: 'time-outline', iconActive: 'time' },
    { screen: 'DriverSettings', label: 'Perfil', icon: 'person-circle-outline', iconActive: 'person-circle' },
];

export function DriverBottomNav({ currentScreen, navigate }: DriverBottomNavProps) {
    return <BottomNav items={ITEMS} currentScreen={currentScreen} navigate={navigate} />;
}
