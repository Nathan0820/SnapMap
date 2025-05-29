import { Link } from "expo-router";
import { View, Text, Image } from "react-native";

export default function Index() {
  return (
    <View className="flex-1 items-center justify-center bg-white">
      <Text className="font-serif text-3xl mb-4">Welcome to the SnapMap!</Text>
      <Link href="/sign-in">Sign-In</Link>
      <Link href="/profile">Profile</Link>
    </View>
  );
}
