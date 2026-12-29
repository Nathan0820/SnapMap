import React from "react";
import { Text, TextInput, TextInputProps, View } from "react-native";

//a text input with its label above it
export default function Field({ label, multiline, ...props }: TextInputProps & { label: string }) {
    return (
        <View className="mb-5">
            <Text className="text-base font-semibold text-gray-900 mb-2">{label}</Text>
            <TextInput
                //text-[16px], not text-base: a line height pushes the text off centre on iOS
                className={`bg-gray-50 rounded-xl px-4 py-3.5 text-[16px] text-gray-900 border border-gray-300 focus:border-indigo-600 ${multiline ? "h-32" : ""}`}
                accessibilityLabel={label}
                placeholderTextColor="#6b7280"
                multiline={multiline}
                textAlignVertical={multiline ? "top" : "center"}
                {...props}
            />
        </View>
    );
}
