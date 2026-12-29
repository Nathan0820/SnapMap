import { ActivityIndicator, Alert, Image, KeyboardAvoidingView, Platform, SafeAreaView, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import React, { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase-client";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import { decode } from "base64-arraybuffer";
import * as FileSystem from "expo-file-system/legacy";
import { ResizeMode, Video } from "expo-av";
import { tags } from "@/types/Snappy";


export default function Add() {

    const [snappy, setSnappy] = useState({
        id: "",
        title: "",
        description: "",
        date: new Date().toLocaleString('en-CA', { timeZone: 'Asia/Singapore' }).replace(',', ''),
        location: "",
        longitude: undefined as number | undefined,
        latitude: undefined as number | undefined,
        mediaUrl: undefined as string | undefined,
    });
    const [media, setMedia] = useState<string | null>(null);
    const [isLoadingImage, setIsLoadingImage] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [selectedTag, setSelectedTag] = useState<string>("");

    //get location from user
    useEffect(() => {
        getLocation();
    }, []);

    const getLocation = async () => {
        //get permission
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
            console.log('Permission denied');
            return;
        }

        //get location
        const location = await Location.getCurrentPositionAsync();
        setSnappy(prev => ({
            ...prev,
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
        }));
    }

    const pickMedia = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images', 'videos'],
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.6,
        });
        if (!result.canceled) {
            setMedia(result.assets[0].uri);
        }
    };

    const handleSubmit = async () => {
        if (!snappy.title || !snappy.description || !snappy.location) {
            Alert.alert("Please fill in all fields");
            return;
        }

        if (!media) {
            Alert.alert("Please choose a media");
            return;
        }

        setIsUploading(true);
        try {
            //Reference: https://www.youtube.com/watch?v=am6w5zEDk_g&t=1695s
            const { data: { user } } = await supabase.auth.getUser();
            let mediaUrl = undefined;
            if (media) {
                const base64 = await FileSystem.readAsStringAsync(media, { encoding: FileSystem.EncodingType.Base64 });
                const filePath = `${user?.id}/${Date.now()}.${media.endsWith('.mp4') ? 'mp4' : 'jpg'}`;
                const contentType = media.endsWith('.mp4') ? 'video/mp4' : 'image/jpg';
                const { data, error } = await supabase.storage.from('media').upload(filePath, decode(base64), {
                                                                                contentType,
                                                                                upsert: true,
                                                                            });
                if (error) {
                    Alert.alert("Upload failed", error.message);
                    setIsUploading(false);
                    return;
                }
                const { data: publicUrlData } = supabase.storage.from('media').getPublicUrl(data.path);
                mediaUrl = publicUrlData.publicUrl;
            }

            const insertSnappy = {
                ...snappy,
                id: Date.now().toString(),
                user_id: user?.id,
                mediaUrl,
                tag: selectedTag || null,
                favorite: false,
            };

            const { error } = await supabase.from('snappies').insert(insertSnappy);
            if (error) {
                Alert.alert("Error adding Snappy", error.message);
                return;
            }

            //reset
            setSnappy({
                id: "",
                title: "",
                description: "",
                date: new Date().toLocaleString('en-CA', { timeZone: 'Asia/Singapore' }).replace(',', ''),
                location: "",
                longitude: undefined,
                latitude: undefined,
                mediaUrl: undefined,
            });
            setMedia(null);
            setSelectedTag("");
            
            Alert.alert("Snappy added successfully!");
            router.push("/");
        } finally {
            setIsUploading(false);
        }
    }

    return (
        <KeyboardAvoidingView className="flex-1 bg-white" behavior={Platform.OS === "ios" ? "padding" : "height"}>
            <SafeAreaView>
                <ScrollView>
                    <View className="px-6 pt-4 pb-2">
                        <Text className="text-3xl font-bold text-gray-900">Add a new Snappy</Text>
                        <Text className="text-gray-500 mt-1">Create a Snappy and pin it on the map</Text>
                    </View>

                    <View className="flex-1 px-6 py-4">
                        <View className="space-y-6">
                            <View className="pb-6">
                                <Text className="text-lg font-semibold text-gray-900 mb-2">Title</Text>
                                <TextInput 
                                    className="bg-gray-50 rounded-xl p-4 text-gray-900 border border-gray-200" 
                                    placeholder="Enter a title" 
                                    placeholderTextColor="black"
                                    value={snappy.title} 
                                    onChangeText={(title) => setSnappy({ ...snappy, title })} 
                                />
                            </View>

                            <View className="pb-6">
                                <Text className="text-lg font-semibold text-gray-900 mb-2">Description</Text>
                                <TextInput 
                                    className="bg-gray-50 rounded-xl p-4 text-gray-900 border border-gray-200 h-32" 
                                    placeholder="Enter a description" 
                                    placeholderTextColor="black"
                                    multiline={true} 
                                    value={snappy.description} 
                                    onChangeText={(description) => setSnappy({ ...snappy, description })} 
                                />
                            </View>

                            <View className="pb-6">
                                <Text className="text-lg font-semibold text-gray-900 mb-2">Location</Text>
                                <TextInput 
                                    className="bg-gray-50 rounded-xl p-4 text-gray-900 border border-gray-200" 
                                    placeholder="Enter your location" 
                                    placeholderTextColor="black"
                                    value={snappy.location} 
                                    onChangeText={(location) => setSnappy({ ...snappy, location })} 
                                />
                            </View>

                            <View className="pb-6">
                                <Text className="text-lg font-semibold text-gray-900 mb-2">Tags</Text>
                                <View className="flex-row flex-wrap gap-2">
                                    {tags.map(tag => (
                                        <TouchableOpacity
                                            key={tag}
                                            className={`px-3 py-2 rounded-full ${selectedTag === tag ? 'bg-indigo-500' : 'bg-gray-100 border border-gray-200'}`}
                                            onPress={() => setSelectedTag(tag)}
                                        >
                                            <Text className={`text-sm ${selectedTag === tag ? 'text-white' : 'text-gray-900'}`}>{tag}</Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            </View>

                            <View className="pb-6">
                                <Text className="text-lg font-semibold text-gray-900 mb-2">Media</Text>
                                {media && (
                                    media.includes('.mp4') ? (
                                        <Video
                                            source={{ uri: media }}
                                            style={{ width: '100%', height: 350, borderRadius: 10, marginBottom: 24 }}
                                            resizeMode={ResizeMode.COVER}
                                            isLooping
                                            shouldPlay
                                            useNativeControls
                                            isMuted={false}
                                        />
                                    ) : (
                                        <Image 
                                            source={{ uri: media }} 
                                            className="w-full h-[350px] rounded-lg mb-6"
                                            resizeMode="cover"
                                        />
                                    )
                                )}
                                <TouchableOpacity 
                                    className="mb-6 p-3 bg-gray-100 rounded-lg self-start flex-row items-center justify-center"
                                    onPress={pickMedia}
                                    disabled={isLoadingImage}
                                >
                                    {isLoadingImage ? (
                                        <ActivityIndicator size="small" color="#0000ff" />
                                    ) : (
                                        <View className="items-center">
                                            <Text className="text-gray-900">Tap to choose media</Text>
                                        </View>
                                    )}
                                </TouchableOpacity>
                            </View>
                        </View>

                        <TouchableOpacity 
                            className="bg-indigo-500 py-4 rounded-xl flex-row justify-center shadow-lg"
                            onPress={handleSubmit}
                            disabled={isUploading}
                        >
                            <Ionicons name="add-circle" size={24} color="white" />
                            <Text className="text-white text-lg font-semibold">
                                {isUploading ? "   Adding..." : "   Add Snappy"}
                            </Text>
                        </TouchableOpacity>

                        {/* TODO: Let user choose their own location instead of automatically using their current location */}
                        <View className="mt-6 mb-8 px-4 flex-row items-center justify-center">
                            <Ionicons name="location" size={16} color="gray" />
                            <Text className="text-gray-500 text-sm ml-2 text-center">
                                This snappy automatically uses your current location
                            </Text>
                        </View>
                    </View>
                </ScrollView>
            </SafeAreaView>
        </KeyboardAvoidingView>
    )
}