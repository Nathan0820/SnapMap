import { View, Text } from "react-native";
import { Tabs } from "expo-router";
import React from "react";
import { MaterialCommunityIcons } from "@expo/vector-icons";

export default function TabLayout() {
    return (
        <Tabs>
            <Tabs.Screen 
                name="index" 
                options={{
                    headerShown: false, 
                    title: "Home",
                    tabBarIcon: ({color, size}) => (
                        <MaterialCommunityIcons name="home" color={color} size={size} />
                    )
                }}
            />
            <Tabs.Screen 
                name="mapScreen" 
                options={{
                    headerShown: false, 
                    title: "Map",
                    tabBarIcon: ({color, size}) => (
                        <MaterialCommunityIcons name="map" color={color} size={size} />
                    )
                }}
            />
            <Tabs.Screen 
                name="add" 
                options={{
                    headerShown: false, 
                    title: "Add",
                    tabBarIcon: ({color, size}) => (
                        <MaterialCommunityIcons name="plus" color={color} size={size} />
                    )
                }}
            />
            <Tabs.Screen 
            name="profile" 
            options={{
                headerShown: false, 
                title: "Profile",
                tabBarIcon: ({color, size}) => (
                    <MaterialCommunityIcons name="account" color={color} size={size} />
                )
            }}/>
        </Tabs>
    );
}