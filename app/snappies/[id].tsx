import { ActivityIndicator, Alert, Image, ScrollView, Share, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import React, { useEffect, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { supabase } from '@/lib/supabase-client';
import { Snappy } from '@/types/Snappy';
import MapWebView from '@/components/MapWebView';
import SnappyVideo from '@/components/SnappyVideo';
import Button from '@/components/Button';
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
        <ActivityIndicator size="large" color="#4f46e5" />
      </SafeAreaView>
    );
  }

  if (!snappy) {
    return (
      <SafeAreaView className="flex-1 bg-white justify-center items-center">
        <Text className="text-lg text-gray-600 mb-6">Snappy not found</Text>
        <Button title="Back" variant="secondary" onPress={() => router.back()} />
      </SafeAreaView>
    );
  }

  const [day, ...time] = snappy.date.split(' ');

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="px-6 py-3 flex-row items-center justify-between">
        <TouchableOpacity
          className="w-11 h-11 items-center justify-center rounded-full bg-gray-100"
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Back"
        >
          <Ionicons name="chevron-back" size={24} color="#111827" />
        </TouchableOpacity>
        <TouchableOpacity
          className={`w-11 h-11 items-center justify-center rounded-full ${isFavorite ? 'bg-red-50' : 'bg-gray-100'}`}
          onPress={submitFavorite}
          accessibilityRole="button"
          accessibilityLabel="Favorite"
          accessibilityState={{ selected: isFavorite }}
        >
          <Ionicons name={isFavorite ? "heart" : "heart-outline"} size={24} color={isFavorite ? "#dc2626" : "#111827"} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerClassName="px-6 pt-1 pb-8">
        {snappy.mediaUrl && (
          snappy.mediaUrl.includes('.mp4') ? (
            <SnappyVideo uri={snappy.mediaUrl} contentFit="contain" />
          ) : (
            <Image
              source={{ uri: snappy.mediaUrl }}
              className="w-full h-[350px] rounded-2xl mb-5"
              resizeMode="cover"
            />
          )
        )}

        <Text className="text-3xl font-bold text-gray-900">{snappy.title}</Text>
        <View className="flex-row flex-wrap items-center gap-x-4 gap-y-2 mt-3">
          {!!snappy.tag && (
            <Text className="px-3 py-1 rounded-full overflow-hidden bg-indigo-50 text-sm font-medium text-indigo-700">{snappy.tag}</Text>
          )}
          <View className="flex-row items-center gap-1.5">
            <Ionicons name="calendar-outline" size={16} color="#6b7280" />
            <Text className="text-sm text-gray-600">{day}</Text>
          </View>
          <View className="flex-row items-center gap-1.5">
            <Ionicons name="time-outline" size={16} color="#6b7280" />
            <Text className="text-sm text-gray-600">{time.join(' ')}</Text>
          </View>
        </View>

        <Text className="text-xl font-semibold text-gray-900 mt-8 mb-2">Description</Text>
        <Text className="text-base text-gray-700">{snappy.description}</Text>

        <Text className="text-xl font-semibold text-gray-900 mt-8 mb-2">Location</Text>
        <Text className="text-base text-gray-700 mb-3">{snappy.location}</Text>
        {snappy.latitude != null && snappy.longitude != null ? (
          <View className="w-full h-48 rounded-2xl overflow-hidden border border-gray-200" pointerEvents="none">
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
          <Text className="text-base text-gray-600">Not pinned on the map</Text>
        )}

        <View className="flex-row gap-3 mt-8">
          <Button title="Edit" icon="create-outline" className="flex-1" onPress={editSnappy} />
          <Button title="Share" icon="share-outline" variant="secondary" className="flex-1" onPress={shareSnappy} />
        </View>
        <Button title="Delete" icon="trash-outline" variant="danger" className="mt-3" onPress={confirmDelete} />
      </ScrollView>
    </SafeAreaView>
  );
}