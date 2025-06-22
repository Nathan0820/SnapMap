import { supabase } from "@/lib/supabase-client";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import { Alert, Image, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as ImagePicker from 'expo-image-picker';

export default function Profile() {
    const [user, setUser] = useState({
        name: "",
        email: "",
        avatar: require('@/assets/images/profile.png')
    });

    async function logout() {
        const { error } = await supabase.auth.signOut();
        if (error) {
            console.log(error.message);
        } else {
            Alert.alert("Logged out", "You have successfully logged out.");
            router.replace('/auth');
        }
    }

    const fetchUser = async () => {
        const { data: { user }, error } = await supabase.auth.getUser();
        if (error) {
            console.log(error.message);
            return;
        }
        if (user) {
            setUser({
                name: user.user_metadata.name || user.email?.split('@')[0],
                email: user.email || "",
                avatar: user.user_metadata.avatar_url || require('@/assets/images/profile.png')
            });
        }
        return;
    }

    useEffect(() => {
        fetchUser();
    }, []);

    const editName = async () => {
        Alert.prompt("Edit Name", "Enter your new name", [
            {text: "Cancel", style: "cancel"},
            {text: "Save", onPress: async (newName?: string) => {
                const { error } = await supabase.auth.updateUser({ data: { name: newName } });
                if (error) {
                    console.log(error.message);
                } else {
                    Alert.alert("Name updated", "Your name has been updated.");
                    fetchUser();
                }
            }}
        ]);
    };

    const editAvatar = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.6,
        });
        if (!result.canceled) {
            const { data: { user }, error } = await supabase.auth.getUser();
            if (error) {
                console.log(error.message);
                return;
            }
            if (user) {
                const { error } = await supabase.auth.updateUser({ data: { avatar_url: result.assets[0].uri } });
                if (error) {
                    console.log(error.message);
                } else {
                    Alert.alert("Profile Picture updated", "Your profile picture has been updated.");
                    fetchUser();
                }
            }
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-white">
            <View className="px-6 pt-4 pb-2">
                <Text className="text-3xl font-bold text-gray-900">Profile</Text>
            </View>
            
            <View className="flex-1 px-6 py-4 space-y-6">
                <Image 
                    source={{ uri: user.avatar }} 
                    className="w-32 h-32 rounded-full self-center mb-6"
                />
                <TouchableOpacity
                    className="bg-blue-500 p-2 rounded-full absolute right-44 top-24 z-10"
                    onPress={editAvatar}   
                >
                    <Ionicons name="pencil" size={20} color="white" />
                </TouchableOpacity>

                <Text className="text-lg font-semibold text-gray-900 mb-2">Name</Text>
                <View className="rounded-xl p-4 border border-gray-200 flex-row items-center justify-between mb-6">
                    <Text className="text-gray-900">{user.name}</Text>
                    <TouchableOpacity onPress={editName}>
                        <Ionicons name="pencil" size={20} color="gray" />
                    </TouchableOpacity>
                </View>

                <Text className="text-lg font-semibold text-gray-900 mb-2">Email</Text>
                <View className="rounded-xl p-4 border border-gray-200 mb-6">
                    <Text className="text-gray-900">{user.email}</Text>
                </View>

                <TouchableOpacity 
                    className="bg-red-500 py-4 rounded-xl flex-row justify-center shadow-lg"
                    onPress={logout}
                >
                    <Ionicons name="log-out" size={24} color="white" />
                    <Text className="text-white text-lg font-semibold">   Sign Out</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}
