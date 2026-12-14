import { SafeAreaView } from 'react-native-safe-area-context';
import { SurahList } from './quran';
export default function Listen() { return <SafeAreaView style={{ flex: 1 }} edges={['top']}><SurahList autoplay /></SafeAreaView>; }
