import { ActivityIndicator, Alert, Image, SafeAreaView, ScrollView, Share, Text, TouchableOpacity, View } from 'react-native';
import React, { useEffect, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { supabase } from '@/lib/supabase-client';
import { Snappy } from '@/types/Snappy';
import MapWebView from '@/components/MapWebView';
import { ResizeMode, Video } from 'expo-av';
import { Ionicons } from '@expo/vector-icons';


export default function SnappyDetail() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [snappy, setSnappy] = useState<Snappy | null>(null);
  const [loading, setLoading] = useState(true);
  const [isFavorite, setIsFavorite] = useState(false);

  
  const confirmDelete = () => {
    Alert.alert("Delete this Snappy?", "This cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: deleteSnappy },
    ]);
  };

  const deleteSnappy = async () => {
    if (!snappy) return;

    const url = snappy.mediaUrl;
    const path = url?.split('/media/')[1];

    if (!path) return;

    const { error: storageError } = await supabase.storage.from('media').remove([path]);
    if (storageError) {
      console.log(storageError);
    }

    const { error } = await supabase.from('snappies').delete().eq('id', id);

    if (error) {
      console.log(error);
    } else {
      Alert.alert("Success", "Snappy deleted");
      router.push('/');
    }
  }

  const editSnappy = () => {
    router.push(`/edit/${id}`);
  };


  const submitFavorite = async () => {
    const status = !snappy?.favorite;
    const { data, error } = await supabase.from('snappies')
                                          .update({ favorite: status })
                                          .eq('id', id);

    if (error) {
      Alert.alert("Error", "Failed to update favorite status");
      return;
    }
    
    setIsFavorite(status);
    setSnappy(prev => prev ? { ...prev, favorite: status } : null);
    
    console.log("Success", status ? "Added to favorites!" : "Removed from favorites!");
  } 

  //TODO: Share snappy
  const shareSnappy = () => {
    return;
  }

  const fetchSnappies = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    const { data, error } = await supabase.from('snappies')
                                          .select('*')
                                          .eq('user_id', user?.id)
                                          .eq('id', id)
                                          .single();
                                          
    
    if (error) {
      console.error(error);
      setSnappy(null);
      setLoading(false);
      return;
    }
    setSnappy(data);
    setIsFavorite(data.favorite || false);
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
        <View className="px-6 pt-4 pb-2">
          <TouchableOpacity 
            onPress={() => router.back()}
            className="mb-2 p-3 bg-gray-100 rounded-lg self-start"
          >
            <Text className="font-medium">Back</Text>
          </TouchableOpacity>
        </View>

        <View className="px-6">
          <Text className="text-3xl font-bold mb-6">{snappy.title}</Text>
          <Text className="text-gray-500 mb-6">{snappy.tag}</Text>
            <View className="mb-4">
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

            <View className="pb-6 flex-row items-center justify-between">
              <Text className="text-xl text-gray-700 mb-4 font-bold">Add to Favorites</Text>
                <TouchableOpacity 
                  className={`flex-row items-center p-3 rounded-lg ${isFavorite ? 'bg-red-100 border border-red-300' : 'bg-gray-100 border border-gray-500'}`}
                  onPress={submitFavorite}
                >
                  <Ionicons 
                    name={isFavorite ? "heart" : "heart-outline"} 
                    size={24} 
                    color={isFavorite ? "red" : "black"} 
                  />
                  <Text className={`ml-2 text-lg ${isFavorite ? 'text-red-600 font-semibold' : 'text-gray-600'}`}>
                    {isFavorite ? 'Favorited' : 'Add'}
                  </Text>
                </TouchableOpacity>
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
              {snappy.latitude != null && snappy.longitude != null ? (
                <View className="w-[200px] h-[200px] rounded-lg overflow-hidden" pointerEvents="none">
                  <MapWebView
                    interactive={false}
                    data={{
                      pins: [{
                        id: snappy.id,
                        title: snappy.title,
                        date: snappy.date,
                        latitude: snappy.latitude,
                        longitude: snappy.longitude,
                      }],
                    }}
                  />
                </View>
              ) : (
                <Text className="text-lg font-medium">Not saved</Text>
              )}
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
              onPress={confirmDelete}
            >
              <Text className="text-white text-center font-semibold">Delete</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              className="flex-1 bg-emerald-500 p-4 rounded-lg"
              onPress={shareSnappy}
            >
              <Text className="text-white text-center font-semibold">Share</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}