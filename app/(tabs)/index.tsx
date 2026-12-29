import { FlatList, Image, Text, TouchableOpacity, View, TextInput } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import React, { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase-client";
import { Snappy } from "@/types/Snappy";
import { Redirect, useFocusEffect, router } from "expo-router";
import { ActivityIndicator } from "react-native-paper";
import { Ionicons } from "@expo/vector-icons";
import Button from "@/components/Button";
import SnappyCard from "@/components/SnappyCard";

export default function Index() {
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [snappies, setSnappies] = useState<Snappy[] | null>(null); //null until they are fetched
  const [search, setSearch] = useState('');

  const fetchSnappies = async () => {
    if (!session) return; //login has not loaded yet
    const { data, error } = await supabase.from('snappies')
                                          .select('*')
                                          .eq('user_id', session.user.id)
                                          .order('date', { ascending: false });
    if (error) {
      console.error(error);
      return;
    }
    setSnappies(data);
  }
  
  //filter snappies based on search
  //if search is empty, show all snappies, if search is not empty, filter snappies based on search
  //flatlist will show the filtered snappies instead of the original snappies
  const filteredSnappies = search === '' ? snappies : snappies?.filter(snappy => {
    return (
      snappy.title.toLowerCase().includes(search.toLowerCase()) ||
      snappy.description.toLowerCase().includes(search.toLowerCase()) ||
      snappy.location.toLowerCase().includes(search.toLowerCase())
    )
  });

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

  //fetch snappies of the user when this page is focused
  useFocusEffect(
    useCallback(() => {
      fetchSnappies();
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
      <View className="w-full px-6 pt-4 pb-2 flex-row items-center justify-between gap-4">
        <View className="flex-1">
          <Text className="text-3xl font-bold text-gray-900" numberOfLines={1}>
            Hello, {session?.user?.user_metadata?.name || session?.user?.email.split('@')[0]}
          </Text>
          <Text className="text-base text-gray-600">Welcome to SnapMap!</Text>
        </View>
        <TouchableOpacity onPress={() => router.push('/profile')} accessibilityRole="button" accessibilityLabel="Profile">
          <Image 
            source={
              session?.user?.user_metadata?.avatar_url
                ? { uri: session.user.user_metadata.avatar_url }
                : require('@/assets/images/profile.png')
            }
            className="w-14 h-14 rounded-full"
          />
        </TouchableOpacity>
      </View>
      
      <View className="flex-1 px-6 pt-4 bg-white">
        <Text className="text-xl font-semibold text-gray-900 mb-3">Your Recent Snappies</Text>
        <View className="mb-4 justify-center">
          <TextInput
            placeholder="Search for a Snappy"
            placeholderTextColor="#6b7280"
            className="h-12 pl-11 pr-4 text-[16px] text-gray-900 bg-gray-50 border border-gray-300 focus:border-indigo-600 rounded-xl"
            onChangeText={setSearch}
            value={search}
            accessibilityLabel="Search for a Snappy"
            clearButtonMode="while-editing"
          />
          <View className="absolute left-4" pointerEvents="none">
            <Ionicons name="search" size={18} color="#6b7280" />
          </View>
        </View>
        <FlatList
          data={filteredSnappies}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          renderItem={({ item }) => <SnappyCard snappy={item} />}
          ListEmptyComponent={snappies && (
            snappies.length === 0 ? (
              <View className="items-center pt-16">
                <Ionicons name="images-outline" size={56} color="#6b7280" />
                <Text className="text-gray-600 text-base text-center mt-4 mb-6">
                  You haven&apos;t created any Snappies yet. Start by adding one!
                </Text>
                <Button title="Add a New Snappy" icon="add-circle" onPress={() => router.push('/add')} />
              </View>
            ) : (
              <Text className="text-gray-600 text-base text-center pt-16">No Snappies match “{search}”</Text>
            )
          )}
        />
      </View>
    </SafeAreaView>
  );
}