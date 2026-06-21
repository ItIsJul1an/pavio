import {Stack} from "expo-router";
import {ThemeProvider} from "../shared/theme/themeProvider";

export default function RootLayout() {
    return (
        <ThemeProvider>
            <Stack screenOptions={{headerShown: false}}>
                <Stack.Screen name="index"/>
                <Stack.Screen name="(auth)"/>
                <Stack.Screen name="(tabs)"/>
            </Stack>
        </ThemeProvider>

    );
}