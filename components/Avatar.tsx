import React from 'react';
import { View, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface AvatarProps {
    imageUrl?: string; // Opcional: se não passar, mostra o ícone
    size?: 'sm' | 'md' | 'lg' | 'xl';
}

const PX = { sm: 32, md: 40, lg: 48, xl: 96 };
const ICON = { sm: 16, md: 20, lg: 24, xl: 44 };

export function Avatar({ imageUrl, size = 'md' }: AvatarProps) {
    const px = PX[size];
    return (
        <View
            className="bg-primary-tint rounded-full items-center justify-center overflow-hidden"
            style={{ width: px, height: px }}
        >
            {imageUrl ? (
                <Image source={{ uri: imageUrl }} style={{ width: px, height: px }} resizeMode="cover" />
            ) : (
                <Ionicons name="person" size={ICON[size]} color="#1A237E" />
            )}
        </View>
    );
}
