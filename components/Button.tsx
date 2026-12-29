import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { ActivityIndicator, Text, TouchableOpacity } from "react-native";

const variants = {
    primary: { box: "bg-indigo-600", text: "text-white", icon: "white" },
    secondary: { box: "bg-gray-100", text: "text-gray-900", icon: "#111827" },
    danger: { box: "bg-red-50", text: "text-red-700", icon: "#b91c1c" },
};

type Props = {
    title: string;
    onPress: () => void;
    variant?: keyof typeof variants;
    icon?: keyof typeof Ionicons.glyphMap;
    loading?: boolean;
    className?: string;
};

export default function Button({ title, onPress, variant = "primary", icon, loading = false, className = "" }: Props) {
    const colors = variants[variant];
    return (
        <TouchableOpacity
            className={`min-h-[52px] px-4 py-3 rounded-xl flex-row items-center justify-center gap-2 ${colors.box} ${className}`}
            onPress={onPress}
            disabled={loading}
            accessibilityRole="button"
            accessibilityState={{ disabled: loading, busy: loading }}
        >
            {loading ? (
                <ActivityIndicator size="small" color={colors.icon} />
            ) : (
                icon && <Ionicons name={icon} size={20} color={colors.icon} />
            )}
            <Text className={`text-base font-semibold ${colors.text}`}>{title}</Text>
        </TouchableOpacity>
    );
}
