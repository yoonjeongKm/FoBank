import { useLocalSearchParams } from 'expo-router';

export default function MyAccountDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  console.log(id);
}
