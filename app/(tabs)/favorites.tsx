import { FlatList, Text, ActivityIndicator, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import React, { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase-client";
import { Snappy } from "@/types/Snappy";
import { Redirect, useFocusEffect, router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

export default function Favorites() {
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [favoriteSnappies, setFavoriteSnappies] = useState<Snappy[]>([]);
 
  const fetchFavoriteSnappies = async () => {
    if (!session) return; //login has not loaded yet
    const { data, error } = await supabase.from('snappies')
                                          .select('*')
                                          .eq('user_id', session.user.id)
                                          .eq('favorite', true)
                                          .order('date', { ascending: false });
    if (error) {
      console.error(error);
      return;
    }
    setFavoriteSnappies(data);
  }

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      setSession(session);
    });
    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  //fetch favorite snappies when this page is focused
  useFocusEffect(
    useCallback(() => {
      fetchFavoriteSnappies();
    }, [session])
  );

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-white justify-center items-center">
        <ActivityIndicator size="large" color="#0000ff" />
      </SafeAreaView>
    );
  }

  if (!session) {
    return <Redirect href="/auth" />;
  }

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-1 px-6 pt-4 bg-white">
        <Text className="text-3xl font-bold mb-4">Favorite Snappies</Text>

        {favoriteSnappies.length === 0 && (
          <View className="flex-1 justify-center items-center">
            <Ionicons name="heart-outline" size={64} color="gray" />
            <Text className="text-gray-500 text-lg text-center mt-4">
              You haven't favorited any Snappies yet
            </Text>
          </View>
        )}
        <FlatList
          data={favoriteSnappies}
          showsVerticalScrollIndicator={false}
          renderItem={({ item, index }) => (
            <TouchableOpacity 
              key={index} 
              className="rounded-lg mb-4 p-4 bg-gray-50 border border-gray-100 shadow-sm"
              onPress={() => {
                router.push(`/snappies/${item.id}`);
              }}
            >
              <View className="flex-row items-center justify-between mb-3">
                <Text className="text-2xl font-bold flex-1">{item.title}</Text>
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