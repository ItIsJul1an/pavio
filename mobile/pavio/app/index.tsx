import {View, Text, Pressable, StyleSheet} from "react-native";
import {Link} from "expo-router";

export default function HomePage() {
    return (
        <View style={styles.container}>
            <Text>Home Page</Text>

            <Link href="(tabs)/map">Go to Maps</Link>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
        alignItems: 'center',
        justifyContent: 'center',
    },
});
