import { supabase } from '@/lib/supabase-client';
import { ActivityIndicator, Alert, Image, SafeAreaView, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { Snappy } from '@/types/Snappy';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ResizeMode, Video } from 'expo-av';


export default function SnappyDetail() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [snappy, setSnappy] = useState<Snappy | null>(null);
  const [loading, setLoading] = useState(true);

  
  const deleteSnappy = async () => {
    if (!snappy) return;

    const url = snappy.mediaUrl;
    const path = url?.split('/media/')[1];

    if (!path) return;

    const { error: storageError } = await supabase.storage.from('media').remove([path]);
    if (storageError) {
      console.log('Error deleting image from storage:', storageError.message);
    }

    const { error } = await supabase.from('snappies').delete().eq('id', id);

    if (error) {
      console.log('Error deleting snappy:', error.message);
    } else {
      Alert.alert("Success", "Snappy deleted");
      router.push('/');
    }
  }

  const editSnappy = () => {
    router.push(`/edit/${id}`);
  };

  const fetchSnappies = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    const { data, error } = await supabase.from('snappies')
                                          .select('*')
                                          .eq('user_id', user?.id)
                                          .eq('id', id)
                                          .single();
                                          
    
    if (error) {
      console.error("Error fetching snappies:", error);
      setSnappy(null);
      return;
    }
    setSnappy(data);
    setLoading(false);
  }

  useEffect(() => {
    fetchSnappies();
  }, [id]);

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-white justify-center items-center">
        <ActivityIndicator size="large" color="#0000ff" />
      </SafeAreaView>
    );
  }

  if (!snappy) {
    return (
      <SafeAreaView className="flex-1 bg-white justify-center items-center">
        <Text className="text-lg text-gray-500">Snappy not found</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScrollView>
        <View className="px-6 pt-6 pb-4">
          <TouchableOpacity 
            onPress={() => router.back()}
            className="mb-6 p-3 bg-gray-100 rounded-lg self-start"
          >
            <Text className="text-base font-medium">← Back to Home</Text>
          </TouchableOpacity>
        </View>

        <View className="px-6">
          <Text className="text-3xl font-bold mb-10">{snappy.title}</Text>

            <View className="mb-6">
            {snappy.mediaUrl && (
              snappy.mediaUrl.includes('.mp4') ? (
                <Video
                  source={{ uri: snappy.mediaUrl }}
                  style={{ width: '100%', height: 350, borderRadius: 10}}
                  resizeMode={ResizeMode.CONTAIN}
                  isLooping
                  shouldPlay
                />
              ) : (
                <Image 
                  source={{ uri: snappy.mediaUrl }} 
                  className="w-full h-[350px] rounded-lg mb-6"
                  resizeMode="cover"
                />
              )
            )}
            </View>
    
            <View className="flex-row justify-between mb-4">
              <Text className="text-xl text-gray-700 mb-4 font-bold">Date</Text>
              <Text className="text-lg font-medium">{snappy.date.split(' ')[0]}</Text>
            </View>
            <View className="flex-row justify-between mb-4">
              <Text className="text-xl text-gray-700 mb-4 font-bold">Time</Text>
              <Text className="text-lg font-medium">{snappy.date.split(' ')[1]}</Text>
            </View> 
            <View className="flex-row justify-between mb-4">
              <Text className="text-xl text-gray-700 mb-4 font-bold">Location</Text>
              <Image 
                source={{ 
                    uri: `https://maps.geoapify.com/v1/staticmap?style=osm-bright&width=600&height=400&center=lonlat:${snappy.longitude},${snappy.latitude}&zoom=16&marker=lonlat:${snappy.longitude},${snappy.latitude};color:%23ff0000;size:medium&apiKey=${process.env.EXPO_PUBLIC_GEOAPIFY_API_KEY}`
                }}
                className="w-[200px] h-[200px] rounded-lg"
                />
            </View>
          

          <View className="mb-6">
            <Text className="text-xl font-bold mb-3">Description</Text>
            <Text className="text-base text-gray-700 leading-6">
              {snappy.description}
            </Text>
          </View>

          <View className="flex-row gap-3 mb-8">
            <TouchableOpacity 
              className="flex-1 bg-blue-500 p-4 rounded-lg"
              onPress={editSnappy}
            >
              <Text className="text-white text-center font-semibold">Edit</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              className="flex-1 bg-red-500 p-4 rounded-lg"
              onPress={deleteSnappy}
            >
              <Text className="text-white text-center font-semibold">Delete</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}