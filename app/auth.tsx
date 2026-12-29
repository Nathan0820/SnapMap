import { supabase } from "@/lib/supabase-client";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Text, TouchableOpacity, View } from "react-native";
import Button from "@/components/Button";
import Field from "@/components/Field";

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
    <KeyboardAvoidingView className="flex-1 bg-white px-6 items-center justify-center" behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <View className="w-full max-w-md">
        <Text className="text-3xl font-bold text-gray-900 mb-8">
          Welcome to SnapMap, {"\n"}Let&apos;s Get You Started!
        </Text>
        <Field
          label="Email"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          autoComplete="email"
          keyboardType="email-address"
        />
        <Field
          label="Password"
          value={password}
          onChangeText={setPassword}
          autoCapitalize="none"
          secureTextEntry
        />
        <Button className="mt-2" title={isSignUp ? "Sign Up" : "Sign In"} onPress={handleAuth} loading={loading} />
        <TouchableOpacity
          className="min-h-[44px] flex-row items-center justify-center gap-1 mt-3"
          onPress={handleSwitchMode}
          accessibilityRole="button"
        >
          <Text className="text-base text-gray-600">{isSignUp ? "Already have an account?" : "Don't have an account?"}</Text>
          <Text className="text-base font-semibold text-indigo-600">{isSignUp ? "Sign In" : "Sign Up"}</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  )
}

export default Auth