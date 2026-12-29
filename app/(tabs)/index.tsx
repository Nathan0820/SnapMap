import { FlatList, Image, Text, TouchableOpacity, View, TextInput } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import React, { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase-client";
import { Snappy } from "@/types/Snappy";
import { Redirect, useFocusEffect, router } from "expo-router";
import { ActivityIndicator } from "react-native-paper";

export default function Index() {
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [snappies, setSnappies] = useState<Snappy[]>([]);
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
  const filteredSnappies = search === '' ? snappies : snappies.filter(snappy => {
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
        <ActivityIndicator size="large" color="#0000ff" className="mt-4" />
      </SafeAreaView>
    );
  }

  if (!session) {
    return <Redirect href="/auth" />;
  }

  
  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="w-full px-6 pt-2 pb-2 flex-row items-center justify-between">
        <View className="flex-1">
          <Text className="text-3xl font-bold">
            Hello, {session?.user?.user_metadata?.name || session?.user?.email.split('@')[0]}
          </Text>
          <Text className="text-lg text-gray-700">Welcome to SnapMap!</Text>
        </View>
        <TouchableOpacity onPress={() => router.push('/profile')}>
          <Image 
            source={
              session?.user?.user_metadata?.avatar_url
                ? { uri: session.user.user_metadata.avatar_url }
                : require('@/assets/images/profile.png')
            }
            className="w-16 h-16 rounded-full" 
          />
        </TouchableOpacity>
      </View>
      
      <View className="flex-1 px-6 pt-4 bg-white">
        <Text className="text-3xl font-semibold mb-4">Your Recent Snappies</Text>
        <TextInput
          placeholder="Search for a Snappy"
          placeholderTextColor="gray"
          className="w-full h-12 mb-2 border border-gray-400 p-4 mb-4 rounded-xl"
          onChangeText={setSearch}
          value={search}
        />
        {snappies.length === 0 && (
          <Text className="text-gray-500 text-lg text-center">
            You haven't created any Snappies yet. Start by adding one!
          </Text>
        )}
        <FlatList
          data={filteredSnappies}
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