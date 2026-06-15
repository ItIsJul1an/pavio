import {View, StyleSheet, Pressable} from "react-native";

export default function HomePage() {
    return (
        <View style={styles.container}>
            <Pressable>Button</Pressable>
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
