import { Text, View, StyleSheet, Image,Pressable } from "react-native";
import { router } from "expo-router";

const EXPO_PUBLIC_BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

export default function Index() {
  console.log(EXPO_PUBLIC_BACKEND_URL, "EXPO_PUBLIC_BACKEND_URL");

  return (
    <View style={styles.container}>
      <Image
        source={require("../assets/images/app-image.png")}
        style={styles.image}
      />

      <Pressable
        onPress={() => router.push("/(tabs)")}
        style={{ position: "absolute", bottom: 40 }}
      >
        <Text style={{ color: "white", fontSize: 20 }}>Enter App</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0c0c0c",
    alignItems: "center",
    justifyContent: "center",
  },
  image: {
    width: "100%",
    height: "100%",
    resizeMode: "contain",
  },
});
