import MapWebView from "@/components/MapWebView";
import { MapData } from "@/lib/mapHtml";
import { Snappy } from "@/types/Snappy";
import * as Location from "expo-location";
import { router } from "expo-router";
import React, { useEffect, useMemo, useState } from "react";
import { View } from "react-native";

export default function Map({ snappies }: { snappies: Snappy[] }) {
    const [user, setUser] = useState<MapData["user"]>(undefined);

    //get current location
    useEffect(() => {
        getLocation();
    }, []);

    const getLocation = async () => {
        let { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
            return;
        }
        let location = await Location.getCurrentPositionAsync();
        setUser({
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
        });
    }

    //snappies saved without a location cannot be pinned
    const data = useMemo<MapData>(() => ({
        user,
        pins: snappies.flatMap(({ id, title, date, latitude, longitude }) =>
            latitude == null || longitude == null ? [] : [{ id, title, date, latitude, longitude }]
        ),
    }), [snappies, user]);

    return (
        <View className="flex-1">
            <MapWebView data={data} onOpenPin={(id) => router.push(`/snappies/${id}`)} />
        </View>
    );
}
