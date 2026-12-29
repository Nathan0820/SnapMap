import { ActivityIndicator, Alert, Image, Text, TextInput, TouchableOpacity, View } from "react-native";
import React, { useEffect, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import { supabase } from "@/lib/supabase-client";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import * as ImagePicker from 'expo-image-picker';
import { uploadMedia } from "@/lib/upload";
import Button from "@/components/Button";

export default function Profile() {
    const [user, setUser] = useState({
        name: "",
        email: "",
        avatar: ""
    });
    //the name being typed, or null when the name is not being edited
    const [draftName, setDraftName] = useState<string | null>(null);
    const [savingName, setSavingName] = useState(false);

    async function logout() {
        const { error } = await supabase.auth.signOut();
        if (error) {
            console.log(error);
        } else {
            Alert.alert("Success", "You have successfully logged out.");
            router.push('/auth');
        }
    }

    const fetchUser = async () => {
        const { data: { user }, error } = await supabase.auth.getUser();
        if (error) {
            console.log(error);
            return;
        }
        if (user) {
            setUser({
                name: user.user_metadata.name || user.email?.split('@')[0],
                email: user.email || "",
                avatar: user.user_metadata.avatar_url || ""
            });
        }
        return;
    }

    useEffect(() => {
        fetchUser();
    }, []);

    const saveName = async () => {
        const name = draftName?.trim();
        if (!name) {
            Alert.alert("Please enter a name");
            return;
        }

        setSavingName(true);
        const { error } = await supabase.auth.updateUser({ data: { name } });
        setSavingName(false);
        if (error) {
            console.log(error);
            Alert.alert("Error", "Your name could not be updated. Please try again.");
            return;
        }
        setUser(prev => ({ ...prev, name }));
        setDraftName(null);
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
                console.log(error);
                return;
            }
            if (user) {
                try {
                    const url = await uploadMedia(result.assets[0].uri, `${user.id}/avatar.jpg`, 'image/jpeg');
                    //the file name never changes, so add the time to stop phones showing the old picture
                    const { error } = await supabase.auth.updateUser({ data: { avatar_url: `${url}?t=${Date.now()}` } });
                    if (error) throw error;
                    Alert.alert("Success", "Your profile picture has been updated.");
                    fetchUser();
                } catch (error) {
                    console.log(error);
                    Alert.alert("Error", "Your profile picture could not be updated. Please try again.");
                }
            }
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-white">
            <View className="px-6 pt-4 pb-2">
                <Text className="text-3xl font-bold text-gray-900">Profile</Text>
            </View>
            
            <View className="flex-1 px-6 py-4">
                <View className="self-center mb-6">
                    <Image
                        source={user.avatar ? { uri: user.avatar } : require('@/assets/images/profile.png')}
                        className="w-32 h-32 rounded-full"
                    />
                    <TouchableOpacity
                        className="absolute bottom-0 right-0 w-11 h-11 items-center justify-center bg-indigo-600 border-2 border-white rounded-full"
                        onPress={editAvatar}
                        accessibilityRole="button"
                        accessibilityLabel="Change profile picture"
                    >
                        <Ionicons name="pencil" size={18} color="white" />
                    </TouchableOpacity>
                </View>

                <Text className="text-base font-semibold text-gray-900 mb-2">Name</Text>
                <View className="rounded-xl p-4 border border-gray-300 flex-row items-center justify-between mb-5">
                    {draftName === null ? (
                        <>
                            <Text className="text-base text-gray-900 flex-1">{user.name}</Text>
                            <TouchableOpacity onPress={() => setDraftName(user.name)} accessibilityLabel="Edit name" hitSlop={12}>
                                <Ionicons name="pencil" size={20} color="#6b7280" />
                            </TouchableOpacity>
                        </>
                    ) : (
                        <>
                            <TextInput
                                className="text-[16px] text-gray-900 flex-1 p-0"
                                accessibilityLabel="Name"
                                value={draftName}
                                onChangeText={setDraftName}
                                onSubmitEditing={saveName}
                                editable={!savingName}
                                returnKeyType="done"
                                maxLength={50}
                                autoFocus
                            />
                            {savingName ? (
                                <ActivityIndicator size="small" color="#4f46e5" />
                            ) : (
                                <View className="flex-row gap-3">
                                    <TouchableOpacity onPress={() => setDraftName(null)} accessibilityLabel="Cancel" hitSlop={6}>
                                        <Ionicons name="close" size={24} color="#6b7280" />
                                    </TouchableOpacity>
                                    <TouchableOpacity onPress={saveName} accessibilityLabel="Save name" hitSlop={6}>
                                        <Ionicons name="checkmark" size={24} color="#4f46e5" />
                                    </TouchableOpacity>
                                </View>
                            )}
                        </>
                    )}
                </View>

                <Text className="text-base font-semibold text-gray-900 mb-2">Email</Text>
                <View className="rounded-xl p-4 bg-gray-50 border border-gray-200 mb-8">
                    <Text className="text-base text-gray-600">{user.email}</Text>
                </View>

                <Button title="Sign Out" icon="log-out-outline" variant="danger" onPress={logout} />
            </View>
        </SafeAreaView>
    );
}
