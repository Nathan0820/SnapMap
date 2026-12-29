import { Alert, KeyboardAvoidingView, Platform, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import React, { useEffect, useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import { supabase } from "@/lib/supabase-client";
import Button from "@/components/Button";
import Field from "@/components/Field";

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
                <ScrollView contentContainerClassName="px-6 pt-4 pb-8" keyboardShouldPersistTaps="handled">
                    <Text className="text-3xl font-bold text-gray-900 mb-6">Edit</Text>
                    <Field label="Title" placeholder="Enter a new title" value={title} onChangeText={setTitle} />
                    <Field label="Description" placeholder="Enter a new description" multiline value={description} onChangeText={setDescription} />
                    <Field label="Location" placeholder="Enter a new location" value={location} onChangeText={setLocation} />
                    <View className="flex-row gap-3 mt-2">
                        <Button title="Cancel" variant="secondary" className="flex-1" onPress={() => router.back()} />
                        <Button title="Save" className="flex-1" onPress={handleEdit} />
                    </View>
                </ScrollView>
            </SafeAreaView>
        </KeyboardAvoidingView>
    );
}