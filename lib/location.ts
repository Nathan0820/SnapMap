import * as Location from "expo-location";

const TIMEOUT_MS = 10000;

//get where the user is right now, or null if the phone cannot tell
export const getCoordinates = async () => {
    try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') return null;

        //a fresh position can take very long indoors, so give up and use a recent one
        const position = await Promise.race([
            Location.getCurrentPositionAsync().catch(() => null),
            new Promise<null>(resolve => setTimeout(() => resolve(null), TIMEOUT_MS)),
        ]) ?? await Location.getLastKnownPositionAsync({ maxAge: 5 * 60 * 1000 });

        return position && {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
        };
    } catch (error) {
        console.log(error);
        return null;
    }
};
