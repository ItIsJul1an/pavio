import * as Notifications from "expo-notifications";
import { onSnapshot, doc } from "firebase/firestore";
import { db } from "../lib/firebase";


Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
        shouldShowBanner: true,
        shouldShowList: true,
    }),
});


// in-app notifications
export async function showInAppNotification(title: string, body: string) {
    await Notifications.scheduleNotificationAsync({
        content: {
            title,
            body,
        },
        trigger: null, // immediatly
    });
}


export function listenToRoute(routeId: string, onNotify: (title: string, body: string) => void) {
    let lastState = false;
    return onSnapshot(doc(db, "routes", routeId), (snap) => {
        const data = snap.data();
        if (!data) return;

        const hasConstruction = data.hasConstruction;

        if (hasConstruction && !lastState) {
            onNotify("Baustelle auf deiner Route", "Ab [Datum] ist ein Teil deiner ");
        }

        lastState = hasConstruction;
    });
}