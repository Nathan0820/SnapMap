import { ActivityIndicator, Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import React, { useEffect, useState } from "react";
import MapView, { Callout, Marker, PROVIDER_GOOGLE } from "react-native-maps";
import * as Location from "expo-location";
import type { Region } from "react-native-maps";
import { Snappy } from "@/types/Snappy";
import { router } from "expo-router";

export default function Map({ snappies }: { snappies: Snappy[] }) {
    const [region, setRegion] = useState<Region | undefined>(undefined);

    //get current location
    useEffect(() => {
        (async () => {
            let { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                return;
            }
            let location = await Location.getCurrentPositionAsync();
            setRegion({
                latitude: location.coords.latitude,
                longitude: location.coords.longitude,
                latitudeDelta: 0.004,
                longitudeDelta: 0.004,
            });
        })();
    }, []);

    return (
        <View className="flex-1">
            <MapView
                provider={PROVIDER_GOOGLE}
                style={styles.map}
                showsUserLocation={true}
                showsMyLocationButton={true}
                initialRegion={region}
            >
                {snappies.map((snappy) => (
                    <Marker 
                    key={snappy.id} 
                    coordinate={{ latitude: snappy.latitude!, longitude: snappy.longitude! }}
                    >
                        <Callout onPress={() => router.push(`/snappies/${snappy.id}`)}>
                            <View className="p-2">
                                <Text className="text-lg font-bold">{snappy.title}</Text>
                                <Text className="text-sm text-gray-500">{snappy.date}</Text>
                            </View>
                        </Callout>
                    </Marker>
                ))}
            </MapView>
        </View>
    );
}

const styles = StyleSheet.create({
    map: {
        width: "100%",
        height: "100%",
        borderRadius: 16,
    },
});