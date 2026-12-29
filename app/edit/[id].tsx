import { Alert, KeyboardAvoidingView, Platform, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import React, { useEffect, useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import { supabase } from "@/lib/supabase-client";

export default function Edit() {
    const { id } = useLocalSearchParams();
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [location, setLocation] = useState("");

    //fetch original data to be edited
    useEffect(() => {
        fetchSnappy();
    }, [id]);

    const fetchSnappy = async () => {
        const { data, error } = await supabase.from('snappies').select('*').eq('id', id);
        if (error) {
            console.log(error);
            return;
        }
        setTitle(data[0].title);
        setDescription(data[0].description);
        setLocation(data[0].location);
    }

    const handleEdit = async () => {
        const { data: { user }, error } = await supabase.auth.getUser();
        if (error) {
            console.log(error);
            return;
        }

        const { data, error: updateError } = await supabase.from('snappies')
                                                           .update({ title, description, location })
                                                           .eq('user_id', user?.id)
                                                           .eq('id', id);

        if (updateError) {
            console.log(updateError);
            return;
        }
        Alert.alert("Success", "Snappy updated");
        router.push("/");
    }

    //Additional functions to be implemented: edit media, edit coordinates
    return (
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} className="flex-1">
            <SafeAreaView className="flex-1 bg-white">
                <View className="p-4">
                    <Text className="text-3xl font-bold">Edit</Text>
                </View>
                <View className="px-6 pb-4">
                    <Text className="text-lg font-bold">Title</Text>
                    <TextInput 
                        className="bg-gray-50 rounded-xl p-4 text-gray-900 border border-gray-200"
                        placeholder="Enter a new title"
                        placeholderTextColor="black"
                        value={title} 
                        onChangeText={setTitle} 
                    />
                </View>
                <View className="px-6 pb-4">
                    <Text className="text-lg font-bold">Description</Text>
                    <TextInput
                        className="bg-gray-50 rounded-xl p-4 text-gray-900 border border-gray-200 h-32"
                        placeholder="Enter a new description"
                        placeholderTextColor="black"
                        multiline={true}
                        value={description} 
                        onChangeText={setDescription} 
                    />
                </View>
                <View className="px-6 pb-4">
                    <Text className="text-lg font-bold">Location</Text>
                    <TextInput
                        className="bg-gray-50 rounded-xl p-4 text-gray-900 border border-gray-200"
                        placeholder="Enter a new location"
                        placeholderTextColor="black"
                        value={location} 
                        onChangeText={setLocation} 
                    />
                </View>
                <View className="px-6 flex-row gap-3">
                    <TouchableOpacity className="bg-emerald-500 rounded-xl justify-center py-4 mt-6 flex-1" onPress={handleEdit}>
                        <Text className="text-white text-center font-semibold text-lg">Save</Text>
                    </TouchableOpacity>
                    <TouchableOpacity className="bg-red-500 rounded-xl justify-center py-4 mt-6 flex-1" onPress={() => router.back()}>
                        <Text className="text-white text-center font-semibold text-lg">Cancel</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        </KeyboardAvoidingView>
    );
}