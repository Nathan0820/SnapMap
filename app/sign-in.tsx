import { View, Text, ScrollView, TouchableOpacity, Image } from 'react-native'
import React from 'react'
import { SafeAreaView } from 'react-native-safe-area-context'

const SignIn = () => {

    const handleLogin = async () => {};
    
  return (
    <SafeAreaView className="flex-1 bg-white">
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} className="px-6">
            
            <View className="items-center mt-12 mb-8">
                <Image
                    source={require('../assets/images/login.avif')}
                    className="w-full aspect-square mb-4"
                    resizeMode="contain"
                />
            </View>

            <View className="items-center">
                    <Text className='text-center font-bold text-4xl mb-3 text-gray-800'>
                        Welcome to <Text className="text-blue-600">SnapMap</Text>!
                    </Text>
                    <Text className='text-center text-lg text-gray-600 mb-4'>
                        Sign in to Store and Share your Memories{'\n'}using Real-Life Locations!
                    </Text>
                </View>

            <View className="px-4">
                <TouchableOpacity
                    onPress={handleLogin}
                    className="bg-white shadow-md shadow-zinc-300 rounded-full w-full py-4 mb-6"
                >
                    <View className="flex flex-row items-center justify-center">
                        <Image
                            source={require('../assets/images/google.png')}
                            className="w-5 h-5"
                            resizeMode="contain"
                        />
                        <Text className="text-lg font-rubik-medium text-black-300 ml-2">
                            Continue with Google
                        </Text>
                    </View>
                </TouchableOpacity>
            </View>
        </ScrollView>
    </SafeAreaView>
  )
}

export default SignIn