import {View, Text, Pressable, StyleSheet, Linking, BackHandler, Modal} from 'react-native';
import {useEffect} from "react";

type Props = {
    visible: boolean;
    onRetry: () => void;
};

export default function LocationPermissionModal({ visible, onRetry }: Props) {
    useEffect(() => {
        if (!visible) return;

        const subscription = BackHandler.addEventListener('hardwareBackPress', () => true);
        return () => subscription.remove();
    }, [visible]);

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={() => {}} // no-op: blocks Android back gesture from closing it
        >
            <View style={styles.overlay}>
                <View style={styles.card}>
                    <Text style={styles.title}>Standortzugriff erforderlich</Text>
                    <Text style={styles.text}>
                        Pavio braucht deinen Standort, um dir Straßensperren in deiner Nähe anzuzeigen.
                        Ohne Standortfreigabe kannst du die App nicht nutzen.
                    </Text>
                    <View style={styles.row}>
                        <Pressable style={styles.buttonSecondary} onPress={onRetry}>
                            <Text style={styles.buttonSecondaryText}>Erneut versuchen</Text>
                        </Pressable>
                        <Pressable style={styles.buttonPrimary} onPress={() => Linking.openSettings()}>
                            <Text style={styles.buttonPrimaryText}>Einstellungen</Text>
                        </Pressable>
                    </View>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.6)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    card: {
        width: '100%',
        backgroundColor: '#0D0221',
        borderRadius: 16,
        padding: 20,
        gap: 14,
    },
    title: { color: '#fff', fontSize: 17, fontWeight: '700' },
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
    closeButton: {
        position: 'absolute',
        top: 8,
        right: 8,
        width: 28,
        height: 28,
        alignItems: 'center',
        justifyContent: 'center',
    },
    closeButtonText: { color: '#fff', fontSize: 18, lineHeight: 18 },
});