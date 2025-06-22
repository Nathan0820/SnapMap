import { Link, Redirect, useFocusEffect, useRouter, useSegments } from "expo-router";
import React, { useCallback, useEffect } from "react";
import { View, Text, Image, FlatList, SafeAreaView, TouchableOpacity } from "react-native";
import { useState } from "react";
import { supabase } from "@/lib/supabase-client";
import { ActivityIndicator } from "react-native-paper";
import { Snappy } from "@/types/Snappy";

export default function Index() {
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [snappies, setSnappies] = useState<Snappy[]>([]);

  const router = useRouter();

  const fetchSnappies = async () => {
    const { data, error } = await supabase.from('snappies')
                                          .select('*')
                                          .eq('user_id', session.user.id)
                                          .order('date', { ascending: false });
    if (error) {
      console.error("Error:", error);
      return;
    }
    setSnappies(data);
  }

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });
    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchSnappies();
    }, [session])
  );


  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-white justify-center items-center">
        <ActivityIndicator size="large" color="#0000ff" className="mt-4" />
      </SafeAreaView>
    );
  }

  if (!session) {
    return <Redirect href="/auth" />;
  }

  

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="w-full px-6 pt-6 pb-6 flex-row items-center justify-between w-full">
        <View className="flex-1">
          <Text className="text-3xl font-bold">
            Hello, {session?.user?.user_metadata?.name || session?.user?.email?.split('@')[0]}
          </Text>
          <Text className="text-lg text-gray-700">Welcome to SnapMap!</Text>
        </View>
        <TouchableOpacity onPress={() => router.push('/profile')}>
          <Image 
            source={{ uri: session?.user?.user_metadata?.avatar_url || require('@/assets/images/profile.png') }} 
            className="w-16 h-16 rounded-full" 
          />
        </TouchableOpacity>
      </View>
      
      <View className="flex-1 px-6 pt-4 bg-white">
        <Text className="text-3xl font-semibold mb-4">Your Recent Snappies</Text>
        {snappies.length === 0 && (
          <Text className="text-gray-500 text-lg text-center">
            You haven't created any Snappies yet. Start by adding one!
          </Text>
        )}
        <FlatList
          data={snappies}
          showsVerticalScrollIndicator={false}
          renderItem={({ item, index }) => (
            <TouchableOpacity 
              key={index} 
              className="rounded-lg mb-4 p-4 bg-gray-50 border border-gray-100 shadow-sm"
              onPress={() => {
                router.push(`/snappies/${item.id}`);
              }}
            >
              <View className="flex-row items-center mb-3">
                <Text className="text-2xl font-bold">{item.title}</Text>
              </View>
              <Text className="text-gray-600 mb-3">{item.description}</Text>
              <View className="flex-row justify-between">
                <Text className="text-xs text-gray-400">{item.date.split(' ')[0]}</Text>
                <Text className="text-xs text-gray-400">{item.location}</Text>
              </View>
            </TouchableOpacity>
          )}
        />
      </View>
    </SafeAreaView>
  );
}
