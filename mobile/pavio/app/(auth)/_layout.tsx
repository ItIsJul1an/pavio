/**
 * @fileoverview Layout für den Authentifizierungsbereich
 *
 * Definiert die Stack-Navigation für Login und Registrierung.
 * Header sind ausgeblendet, da beide Screens ihre eigenen
 * UI-Elemente für Navigation bereitstellen.
 *
 * Screens in dieser Gruppe:
 * - `login` → Anmelde-Screen
 * - `register` → Registrierungs-Screen
 *
 * @module AuthLayout
 */

import {Stack} from "expo-router";

export default function AuthLayout() {
    return (
        <Stack screenOptions={{headerShown: false}}>
            <Stack.Screen name="login"/>
            <Stack.Screen name="register"/>
        </Stack>
    );
}