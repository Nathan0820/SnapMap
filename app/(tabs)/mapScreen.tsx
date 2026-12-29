import { Text, View } from "react-native";
import React, { useCallback, useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import Button from "@/components/Button";
import Map from "@/components/Map";
import { supabase } from "@/lib/supabase-client";
import { Snappy } from "@/types/Snappy";
import { router, useFocusEffect } from "expo-router";


export default function MapScreen() {
    const [snappies, setSnappies] = useState<Snappy[]>([]);

    //refresh map when this page is focused
    useFocusEffect(
        useCallback(() => {
            fetchPins();
        }, [])
    );

    const fetchPins = async () => {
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
    }
    
    return (
        <SafeAreaView className="flex-1 bg-white">
            <View className="px-6 pt-4 pb-2">
                <Text className="text-3xl font-bold text-gray-900 mb-1">Your Snappies</Text>
                <Text className="text-base text-gray-600">View your snappies on the map</Text>
            </View>

            <View className="flex-1 mx-6 mt-2 rounded-2xl overflow-hidden border border-gray-200">
                <Map snappies={snappies} />
            </View>

            <View className="px-6 py-4">
                <Button title="Add a New Snappy" icon="add-circle" onPress={() => router.push("/add")} />
            </View>
        </SafeAreaView>
    );
}

