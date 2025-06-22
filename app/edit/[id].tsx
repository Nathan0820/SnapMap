import { Alert, SafeAreaView, Text, TouchableOpacity, View } from "react-native";
import React, { useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import { TextInput } from "react-native-paper";
import { supabase } from "@/lib/supabase-client";

export default function Edit() {
    const { id } = useLocalSearchParams();
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [location, setLocation] = useState("");


    const handleEdit = async () => {
        const { data: { user }, error } = await supabase.auth.getUser();
        if (error) {
            console.log("Error getting user:", error.message);
            return;
        }

        const { data, error: updateError } = await supabase.from('snappies')
                                                           .update({ title, description, location })
                                                           .eq('user_id', user?.id)
                                                           .eq('id', id);

        if (updateError) {
            console.log("Error updating snappy:", updateError.message);
            return;
        }
        Alert.alert("Success", "Snappy updated");
        router.push("/");
    }

    //Additional functions to be implemented: edit media, edit coordinates
    return (
        <SafeAreaView className="flex-1 bg-white">
            <View className="p-4">
                <Text className="text-3xl font-bold">Edit</Text>
            </View>
            <View className="px-6 pb-4">
                <Text className="text-lg font-bold">Title</Text>
                <TextInput 
                    mode="outlined" 
                    label="Enter a new title" 
                    className="py-4" 
                    outlineColor="#ddd" 
                    activeOutlineColor="#007AFF" 
                    value={title} 
                    onChangeText={setTitle} 
                />
            </View>
            <View className="px-6 pb-4">
                <Text className="text-lg font-bold">Description</Text>
                <TextInput
                    mode="outlined" 
                    label="Enter a new description" 
                    className="py-4" 
                    outlineColor="#ddd" 
                    activeOutlineColor="#007AFF" 
                    value={description} 
                    onChangeText={setDescription} 
                />
            </View>
            <View className="px-6 pb-4">
                <Text className="text-lg font-bold">Location</Text>
                <TextInput
                    mode="outlined" 
                    label="Enter a new location" 
                    className="py-4" 
                    outlineColor="#ddd" 
                    activeOutlineColor="#007AFF" 
                    value={location} 
                    onChangeText={setLocation} 
                />
            </View>
            <View className="px-6 flex-row gap-3">
                <TouchableOpacity className="bg-blue-500 rounded-xl justify-center shadow-lg py-4 mt-6 flex-1" onPress={handleEdit}>
                    <Text className="text-white text-center font-semibold text-lg">Save</Text>
                </TouchableOpacity>
                <TouchableOpacity className="bg-red-500 rounded-xl justify-center shadow-lg py-4 mt-6 flex-1" onPress={() => router.back()}>
                    <Text className="text-white text-center font-semibold text-lg">Cancel</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}