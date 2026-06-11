// @react-native-firebase is initialized automatically via the native config
// files (google-services.json / GoogleService-Info.plist) — no JS init needed.
import firebase from '@react-native-firebase/app';
import firestore from '@react-native-firebase/firestore';

export const db = firestore();
export default firebase;
