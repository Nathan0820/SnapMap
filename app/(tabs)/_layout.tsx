import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import React from "react";

export default function TabLayout() {
    return (
        <Tabs screenOptions={{
            tabBarActiveTintColor: "#6366F1",
            tabBarInactiveTintColor: "#6366F1",
        }}>
            <Tabs.Screen 
                name="index" 
                options={{
                    headerShown: false, 
                    title: "Home",
                    tabBarIcon: ({focused, size, color}) => (
                        <Ionicons name={focused ? "home" : "home-outline"} size={size} color={color} />
                    )
                }}
            />
            <Tabs.Screen 
                name="mapScreen" 
                options={{
                    headerShown: false, 
                    title: "Map",
                    tabBarIcon: ({focused, size, color}) => (
                        <Ionicons name={focused ? "map" : "map-outline"} size={size} color={color} />
                    )
                }}
            />
            <Tabs.Screen 
                name="add" 
                options={{
                    headerShown: false, 
                    title: "Add",
                    tabBarIcon: ({focused, size, color}) => (
                        <Ionicons name={focused ? "add-circle" : "add-circle-outline"} size={size} color={color} />
                    )
                }}
            />
            <Tabs.Screen 
                name="favorites" 
                options={{
                    headerShown: false, 
                    title: "Favorites",
                    tabBarIcon: ({focused, size, color}) => (
                        <Ionicons name={focused ? "heart" : "heart-outline"} size={size} color={color} />
                    )
                }}
            />
            <Tabs.Screen 
            name="profile" 
            options={{
                headerShown: false, 
                title: "Profile",
                tabBarIcon: ({focused, size, color}) => (
                    <Ionicons name={focused ? "person" : "person-outline"} size={size} color={color} />
                )
            }}/>
        </Tabs>
    );
}