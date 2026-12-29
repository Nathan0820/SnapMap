import { Snappy } from "@/types/Snappy";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import { Image, Text, TouchableOpacity, View } from "react-native";

//one snappy in a list, opens its page when tapped
export default function SnappyCard({ snappy }: { snappy: Snappy }) {
    const isVideo = snappy.mediaUrl?.includes(".mp4");
    return (
        <TouchableOpacity
            className="flex-row gap-4 mb-3 p-3 bg-white border border-gray-200 rounded-2xl"
            onPress={() => router.push(`/snappies/${snappy.id}`)}
            accessibilityRole="button"
        >
            <View className="w-24 h-24 rounded-xl overflow-hidden bg-indigo-50 items-center justify-center">
                {snappy.mediaUrl && !isVideo ? (
                    <Image source={{ uri: snappy.mediaUrl }} className="w-full h-full" resizeMode="cover" />
                ) : (
                    <Ionicons name={isVideo ? "play" : "image-outline"} size={28} color="#4f46e5" />
                )}
            </View>
            <View className="flex-1 justify-center">
                <Text className="text-lg font-semibold text-gray-900" numberOfLines={1}>{snappy.title}</Text>
                <Text className="text-sm text-gray-600 mt-0.5" numberOfLines={2}>{snappy.description}</Text>
                <View className="flex-row items-center justify-between gap-3 mt-2">
                    <View className="flex-row items-center gap-1 flex-1">
                        <Ionicons name="location-outline" size={14} color="#6b7280" />
                        <Text className="text-xs text-gray-500 flex-1" numberOfLines={1}>{snappy.location}</Text>
                    </View>
                    <Text className="text-xs text-gray-500">{snappy.date.split(' ')[0]}</Text>
                </View>
            </View>
        </TouchableOpacity>
    );
}
