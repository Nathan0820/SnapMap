import { Alert, Image, KeyboardAvoidingView, Platform, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import React, { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase-client";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import { getCoordinates } from "@/lib/location";
import { uploadMedia } from "@/lib/upload";
import Button from "@/components/Button";
import Field from "@/components/Field";
import SnappyVideo from "@/components/SnappyVideo";
import { tags } from "@/types/Snappy";


const emptySnappy = { title: "", description: "", location: "" };

const askToSaveWithoutPin = () => new Promise<boolean>(resolve => {
    Alert.alert(
        "Location unavailable",
        "SnapMap cannot find your location, so this Snappy will not appear on the map. Save it anyway?",
        [
            { text: "Cancel", style: "cancel", onPress: () => resolve(false) },
            { text: "Save", onPress: () => resolve(true) },
        ],
        { onDismiss: () => resolve(false) },
    );
});

export default function Add() {

    const [snappy, setSnappy] = useState(emptySnappy);
    const [media, setMedia] = useState<string | null>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [selectedTag, setSelectedTag] = useState<string>("");

    //ask for location access early, the location itself is read when the snappy is saved
    useEffect(() => {
        Location.requestForegroundPermissionsAsync().catch(console.log);
    }, []);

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
            //read these now, so every snappy gets its own place and time
            const coordinates = await getCoordinates();
            if (!coordinates && !(await askToSaveWithoutPin())) return;
            const date = new Date().toLocaleString('en-CA', { timeZone: 'Asia/Singapore' }).replace(',', '');

            //Reference: https://www.youtube.com/watch?v=am6w5zEDk_g&t=1695s
            const { data: { user } } = await supabase.auth.getUser();
            const isVideo = media.endsWith('.mp4');
            const mediaUrl = await uploadMedia(
                media,
                `${user?.id}/${Date.now()}.${isVideo ? 'mp4' : 'jpg'}`,
                isVideo ? 'video/mp4' : 'image/jpeg',
            );

            const insertSnappy = {
                ...snappy,
                ...coordinates,
                id: Date.now().toString(),
                date,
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
            setSnappy(emptySnappy);
            setMedia(null);
            setSelectedTag("");
            
            Alert.alert("Snappy added successfully!");
            router.push("/");
        } catch (error) {
            console.log(error);
            Alert.alert("Upload failed", "Please check your connection and try again.");
        } finally {
            setIsUploading(false);
        }
    }

    return (
        <KeyboardAvoidingView className="flex-1 bg-white" behavior={Platform.OS === "ios" ? "padding" : "height"}>
            <SafeAreaView className="flex-1">
                <ScrollView keyboardShouldPersistTaps="handled">
                    <View className="px-6 pt-4 pb-2">
                        <Text className="text-3xl font-bold text-gray-900">Add a new Snappy</Text>
                        <Text className="text-base text-gray-600 mt-1">Create a Snappy and pin it on the map</Text>
                    </View>

                    <View className="px-6 pt-4 pb-8">
                        <Field
                            label="Title"
                            placeholder="Enter a title"
                            value={snappy.title}
                            onChangeText={(title) => setSnappy({ ...snappy, title })}
                        />
                        <Field
                            label="Description"
                            placeholder="Enter a description"
                            multiline
                            value={snappy.description}
                            onChangeText={(description) => setSnappy({ ...snappy, description })}
                        />
                        <Field
                            label="Location"
                            placeholder="Enter your location"
                            value={snappy.location}
                            onChangeText={(location) => setSnappy({ ...snappy, location })}
                        />
                        {/* TODO: Let user choose their own location instead of automatically using their current location */}
                        <View className="flex-row items-center gap-1.5 -mt-3 mb-5">
                            <Ionicons name="location-outline" size={16} color="#6b7280" />
                            <Text className="text-gray-600 text-sm flex-1">
                                This snappy automatically uses your current location
                            </Text>
                        </View>

                        <Text className="text-base font-semibold text-gray-900 mb-2">Tags</Text>
                        <View className="flex-row flex-wrap gap-2 mb-5">
                            {tags.map(tag => (
                                <TouchableOpacity
                                    key={tag}
                                    className={`min-h-[44px] px-4 justify-center rounded-full border ${selectedTag === tag ? 'bg-indigo-600 border-indigo-600' : 'bg-white border-gray-300'}`}
                                    onPress={() => setSelectedTag(tag)}
                                    accessibilityRole="button"
                                    accessibilityState={{ selected: selectedTag === tag }}
                                >
                                    <Text className={`text-sm font-medium ${selectedTag === tag ? 'text-white' : 'text-gray-900'}`}>{tag}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>

                        <Text className="text-base font-semibold text-gray-900 mb-2">Media</Text>
                        {media ? (
                            <>
                                {media.includes('.mp4') ? (
                                    <SnappyVideo uri={media} contentFit="cover" controls />
                                ) : (
                                    <Image
                                        source={{ uri: media }}
                                        className="w-full h-[350px] rounded-2xl mb-3"
                                        resizeMode="cover"
                                    />
                                )}
                                <Button title="Change media" icon="image-outline" variant="secondary" onPress={pickMedia} />
                            </>
                        ) : (
                            <TouchableOpacity
                                className="h-36 rounded-2xl border border-dashed border-gray-400 bg-gray-50 items-center justify-center gap-2"
                                onPress={pickMedia}
                                accessibilityRole="button"
                            >
                                <Ionicons name="image-outline" size={28} color="#4f46e5" />
                                <Text className="text-base font-medium text-gray-900">Tap to choose media</Text>
                            </TouchableOpacity>
                        )}

                        <Button
                            className="mt-6"
                            title={isUploading ? "Adding..." : "Add Snappy"}
                            icon="add-circle"
                            onPress={handleSubmit}
                            loading={isUploading}
                        />
                    </View>
                </ScrollView>
            </SafeAreaView>
        </KeyboardAvoidingView>
    )
}