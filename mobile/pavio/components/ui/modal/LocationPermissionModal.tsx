import { View, Text, Pressable, StyleSheet, Linking } from 'react-native';

type Props = {
    onRetry: () => void;
};

export default function LocationPermissionModal({ onRetry }: Props) {
    return (
        <View style={styles.banner}>
            <Text style={styles.text}>
                Ohne Standortfreigabe zeigen wir dir deine letzte bekannte Position bzw. Oberösterreich.
            </Text>
            <View style={styles.row}>
                <Pressable style={styles.buttonSecondary} onPress={onRetry}>
                    <Text style={styles.buttonSecondaryText}>Erneut versuchen</Text>
                </Pressable>
                {/* Opens system settings directly, only on explicit tap */}
                <Pressable style={styles.buttonPrimary} onPress={() => Linking.openSettings()}>
                    <Text style={styles.buttonPrimaryText}>Einstellungen</Text>
                </Pressable>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    banner: {
        position: 'absolute',
        bottom: 24,
        left: 16,
        right: 16,
        backgroundColor: '#0D0221',
        borderRadius: 16,
        padding: 16,
        gap: 12,
    },
    text: { color: '#fff', fontSize: 14, lineHeight: 20 },
    row: { flexDirection: 'row', gap: 10 },
    buttonSecondary: {
        flex: 1,
        paddingVertical: 10,
        borderRadius: 10,
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.15)',
    },
    buttonSecondaryText: { color: '#fff', fontWeight: '600' },
    buttonPrimary: {
        flex: 1,
        paddingVertical: 10,
        borderRadius: 10,
        alignItems: 'center',
        backgroundColor: '#fff',
    },
    buttonPrimaryText: { color: '#0D0221', fontWeight: '600' },
});