import { FlatList, Text, ActivityIndicator, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import React, { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase-client";
import { Snappy } from "@/types/Snappy";
import { Redirect, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import SnappyCard from "@/components/SnappyCard";

export default function Favorites() {
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [favoriteSnappies, setFavoriteSnappies] = useState<Snappy[] | null>(null); //null until they are fetched
 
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
        <ActivityIndicator size="large" color="#4f46e5" />
      </SafeAreaView>
    );
  }

  if (!session) {
    return <Redirect href="/auth" />;
  }

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-1 px-6 pt-4 bg-white">
        <Text className="text-3xl font-bold text-gray-900 mb-4">Favorite Snappies</Text>
        <FlatList
          data={favoriteSnappies}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => <SnappyCard snappy={item} />}
          ListEmptyComponent={favoriteSnappies && (
            <View className="items-center pt-16">
              <Ionicons name="heart-outline" size={56} color="#6b7280" />
              <Text className="text-gray-600 text-base text-center mt-4">
                You haven&apos;t favorited any Snappies yet
              </Text>
            </View>
          )}
        />
      </View>
    </SafeAreaView>
  );
} 