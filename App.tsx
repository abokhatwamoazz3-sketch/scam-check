import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ScamCheckScreen } from './src/ui/ScamCheckScreen';

export default function App() {
  return (
    <SafeAreaProvider>
      <ScamCheckScreen />
    </SafeAreaProvider>
  );
}
