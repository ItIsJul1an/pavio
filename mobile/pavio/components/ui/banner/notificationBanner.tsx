import { Modal, View, Text, Pressable, StyleSheet } from 'react-native';
import { Bell } from 'lucide-react-native';
import {useTheme, useThemedStyles} from "../../../shared/theme/themeProvider";
import {Theme} from "../../../shared/theme/types";
import {AppText} from "../../form/appText";
import PrimaryButton from "../../form/buttons/solid_filled/defaultButton";

type Props = {
    visible: boolean;
    title: string;
    body: string;
    onConfirm: () => void;
    onDismiss: () => void;
};

export default function NotificationModal({ visible, title, body, onConfirm, onDismiss }: Props) {
    const theme = useTheme()
    const styles = useThemedStyles(createStyles)

    return (
        <Modal visible={visible} transparent animationType="fade">
            <View style={styles.overlay}>
                <View style={styles.cardWrapper}>
                    {/* Icon */}
                    <View style={styles.iconContainer}>
                        <Bell size={24} color="#e53e3e" />
                    </View>

                    <View style={styles.card}>

                        <AppText variant="title" >{title}</AppText>
                        <AppText variant="body" style={styles.body}>{body}</AppText>

                        {/* Mini Map Placeholder */}
                        {/*TODO: Map Preview mit Anklickfunktion zur Map und UmleitungsRoute -> gleich wie die Button Route Alternative anzeigen*/}
                        <View style={styles.mapPreview}>
                            <AppText style={styles.mapLabel}>🟢 Umfahrung Parkstraße</AppText>
                            <AppText style={styles.mapTime}>+4 Min.</AppText>
                        </View>

                        <PrimaryButton label="Alternative ansehen" onPress={onConfirm}>

                        </PrimaryButton>

                        <PrimaryButton  label="Schließen" onPress={onDismiss}>

                        </PrimaryButton>
                    </View>

                </View>
            </View>
        </Modal>
    );
}

const createStyles = (theme: Theme) =>
    StyleSheet.create({
    overlay: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
    },
    cardWrapper: {
        width: '100%',
        alignItems: 'center',
    },
    iconContainer: {
        width: 52,
        height: 52,
        borderRadius: 26,
        backgroundColor: theme.colors.surface,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: -26,
        zIndex: 1,
        borderWidth: 1,
        borderColor: theme.colors.accentSoftBg,
    },
    card: {
        backgroundColor: theme.colors.background,
        borderWidth: 1,
        borderColor: theme.colors.accentSoftBg,
        borderRadius: 20,
        padding: 24,
        paddingTop: 40,
        width: '100%',
        alignItems: 'center',
        gap: 12,
    },
    title: { fontSize: 20, fontWeight: 'bold', color: theme.colors.text, textAlign: 'center' },
    body: { color: theme.colors.warning, textAlign: 'center', lineHeight: 20 },
    mapPreview: {
        width: '100%',
        backgroundColor: theme.colors.background,
        borderRadius: 12,
        padding: 12,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginVertical: 4,
    },
    mapLabel: { fontSize: 13, color: theme.colors.text },
    mapTime: { fontSize: 13, color: theme.colors.textSecondary },
    buttonPrimary: {
        width: '100%',
        backgroundColor: theme.colors.primary,
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
    },
    buttonPrimaryText: { color: theme.colors.text, fontWeight: 'bold', fontSize: 15 },
    buttonSecondary: { color: theme.colors.text, fontSize: 14, marginTop: 4 },
});