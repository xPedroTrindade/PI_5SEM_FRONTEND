import React from 'react';
import { BottomNav, BottomNavItem } from './BottomNav';

interface PassengerBottomNavProps {
    currentScreen: string;
    navigate: (screen: string) => void;
}

const ITEMS: BottomNavItem[] = [
    { screen: 'PassengerDashboard', label: 'Início', icon: 'home-outline', iconActive: 'home' },
    { screen: 'PassengerAgenda', label: 'Viagens', icon: 'calendar-outline', iconActive: 'calendar' },
    { screen: 'NewBooking', label: 'Agendar', icon: 'add', iconActive: 'add', highlight: true },
    { screen: 'PassengerHistory', label: 'Histórico', icon: 'time-outline', iconActive: 'time' },
    { screen: 'PassengerProfile', label: 'Perfil', icon: 'person-circle-outline', iconActive: 'person-circle' },
];

export function PassengerBottomNav({ currentScreen, navigate }: PassengerBottomNavProps) {
    return <BottomNav items={ITEMS} currentScreen={currentScreen} navigate={navigate} />;
}
