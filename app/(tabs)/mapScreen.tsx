import { Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import React, { useCallback, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import Map from "@/components/Map";
import { supabase } from "@/lib/supabase-client";
import { Snappy } from "@/types/Snappy";
import { router, useFocusEffect } from "expo-router";


export default function MapScreen() {
    const [snappies, setSnappies] = useState<Snappy[]>([]);

    //refresh map when this page is focused
    useFocusEffect(
        useCallback(() => {
            (async () => {
                const { data: userData, error: userError } = await supabase.auth.getUser();
                if (userError) {
                    console.log(userError);
                    return;
                }
                const { data, error } = await supabase.from('snappies').select('*').eq('user_id', userData.user?.id);
                if (error) {
                    console.log(error);
                    return;
                }
                setSnappies(data);
            })();
        }, [])
    );

    return (
        <SafeAreaView className="flex-1 bg-white">
            <View className="px-6 pt-4 pb-2">
                <Text className="text-3xl font-bold text-gray-900 mb-1">Your Snappies</Text>
                <Text className="text-gray-500">View your snappies on the map</Text>
            </View>

            <View className="flex-1 m-4 mb-2 rounded-2xl overflow-hidden shadow-lg">
                <Map snappies={snappies} />
            </View>

            <View className="px-6 py-4">
                <TouchableOpacity
                    onPress={() => {
                        router.push("/add");
                    }}
                    className="bg-indigo-500 py-4 rounded-xl flex-row justify-center shadow-lg"    
                >
                    <Ionicons name="add-circle" size={24} color="white" />
                    <Text className="text-white text-lg font-semibold">  Add a New Snappy</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

