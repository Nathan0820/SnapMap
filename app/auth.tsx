import { supabase } from "@/lib/supabase-client";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, Text, TouchableOpacity, View } from "react-native";
import { TextInput } from "react-native-paper";

const Auth = () => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [isSignUp, setIsSignUp] = useState(false);
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    useEffect(() => {
        supabase.auth.getSession().then(({ data: { session } }) => {
            if (session) {
                router.replace('/');
            }
        });
    }, [router]);

    const handleAuth = async () => {
        setLoading(true);
        if (!email || !password) {
            Alert.alert("Error", "Please enter both email and password.");
            setLoading(false);
            return;
        }

        if (password.length < 6) {
            Alert.alert("Error", "Password must be at least 6 characters long.");
            setLoading(false);
            return;
        }

        try {
            if (isSignUp) {
                const { error } = await supabase.auth.signUp({
                    email,
                    password,
                });

                if (error) {
                    Alert.alert(error.message);
                }
                const { error: signInError } = await supabase.auth.signInWithPassword({
                    email,
                    password,
                });

                if (signInError) {
                    Alert.alert("Error", signInError.message);
                } else {
                    router.replace('/');
                }
            } else {
                const { error } = await supabase.auth.signInWithPassword({
                    email,
                    password,
                });

                if (error) {
                    if (error.message === "Invalid login credentials") {
                        Alert.alert("Oops, No User Found", "Please Sign Up first");
                        return;
                    }
                    Alert.alert("Error", error.message);
                } else {
                    router.replace('/');
                }
            }

        } catch (error) {
            console.error(error);
            Alert.alert("Error", "An unexpected error occurred. Please try again later.");
        } finally {
            setLoading(false);
        }
    }
    

    const handleSwitchMode = () => {
        setIsSignUp(!isSignUp);
        setEmail("");
        setPassword("");
    }

  return (
    <KeyboardAvoidingView className="flex-1 bg-white p-8" behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
            <View className="flex-1 bg-white p-2">
                <View className="flex-1 items-center justify-center">
                    <Text className="text-3xl font-bold text-gray-800 mb-8">
                        Welcome to SnapMap, {"\n"}Let's Get You Started!
                    </Text>
            
                    <View className="w-full max-w-md space-y-2">
                        <TextInput
                            mode="outlined"
                            label="Email"
                            className="py-4"
                            outlineColor="#ddd"
                            activeOutlineColor="#007AFF"
                            value={email}
                            onChangeText={setEmail}
                            autoCapitalize="none"
                            keyboardType="email-address"
                            />
                        
                        <TextInput
                            mode="outlined"
                            label="Password"
                            secureTextEntry
                            className="py-4"
                            outlineColor="#ddd"
                            activeOutlineColor="#007AFF"
                            value={password}
                            onChangeText={setPassword}
                            style={{ marginBottom: 16 }}
                        />
                        
                        <TouchableOpacity
                            className="w-full bg-indigo-500 py-4 rounded-xl flex-row justify-center"
                            onPress={handleAuth}
                            disabled={loading}
                        >
                            {loading ? (
                                <ActivityIndicator size="small" color="white" />
                            ) : (
                                <Text className="text-white text-lg font-semibold">
                                    {isSignUp ? "Sign Up" : "Sign In"}
                                </Text>
                            )}
                        </TouchableOpacity>
                        
                        <TouchableOpacity className="flex-row items-center justify-center mt-4">
                            <Text className="text-gray-600">{isSignUp ? "Already have an account?" : "Don't have an account?"}</Text>
                            <Text className="text-blue-600 ml-1" onPress={handleSwitchMode}>
                                {isSignUp ? "Sign In" : "Sign Up"}
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </KeyboardAvoidingView>
  )
}

export default Auth