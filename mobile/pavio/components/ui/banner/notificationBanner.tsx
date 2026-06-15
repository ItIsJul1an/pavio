import { Modal, View, Text, Pressable, StyleSheet } from 'react-native';
import { Bell } from 'lucide-react-native';

type Props = {
    visible: boolean;
    title: string;
    body: string;
    onConfirm: () => void;
    onDismiss: () => void;
};

export default function NotificationModal({ visible, title, body, onConfirm, onDismiss }: Props) {
    return (
        <Modal visible={visible} transparent animationType="fade">
            <View style={styles.overlay}>
                <View style={styles.cardWrapper}>
                    {/* Icon */}
                    <View style={styles.iconContainer}>
                        <Bell size={24} color="#e53e3e" />
                    </View>

                    <View style={styles.card}>

                        <Text style={styles.title}>{title}</Text>
                        <Text style={styles.body}>{body}</Text>

                        {/* Mini Map Placeholder */}
                        {/*TODO: Map Preview mit Anklickfunktion zur Map und UmleitungsRoute -> gleich wie die Button Route Alternative anzeigen*/}
                        <View style={styles.mapPreview}>
                            <Text style={styles.mapLabel}>🟢 Umfahrung Parkstraße</Text>
                            <Text style={styles.mapTime}>+4 Min.</Text>
                        </View>

                        <Pressable style={styles.buttonPrimary} onPress={onConfirm}>
                            <Text style={styles.buttonPrimaryText}>Alternative ansehen</Text>
                        </Pressable>

                        <Pressable onPress={onDismiss}>
                            <Text style={styles.buttonSecondary}>Schließen</Text>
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
        backgroundColor: 'rgba(0,0,0,0.4)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    cardWrapper: {
        width: '100%',
        alignItems: 'center',
    },
    iconContainer: {
        width: 52,
        height: 52,
        borderRadius: 26,
        backgroundColor: '#fee2e2',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: -26,
        zIndex: 1,
    },
    card: {
        backgroundColor: '#fff',
        borderRadius: 20,
        padding: 24,
        paddingTop: 40,
        width: '100%',
        alignItems: 'center',
        gap: 12,
    },
    title: { fontSize: 20, fontWeight: 'bold', color: '#0D0221', textAlign: 'center' },
    body: { fontSize: 14, color: '#666', textAlign: 'center', lineHeight: 20 },
    mapPreview: {
        width: '100%',
        backgroundColor: '#F5F2ED',
        borderRadius: 12,
        padding: 12,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginVertical: 4,
    },
    mapLabel: { fontSize: 13, color: '#333' },
    mapTime: { fontSize: 13, color: '#666' },
    buttonPrimary: {
        width: '100%',
        backgroundColor: '#0D0221',
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
    },
    buttonPrimaryText: { color: '#fff', fontWeight: 'bold', fontSize: 15 },
    buttonSecondary: { color: '#666', fontSize: 14, marginTop: 4 },
});