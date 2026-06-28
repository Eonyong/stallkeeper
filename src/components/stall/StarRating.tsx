import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from 'react-native';

interface Props {
  value: number;
  onChange?: (v: number) => void;
  size?: number;
}

export default function StarRating({ value, onChange, size = 24 }: Props) {
  return (
    <View style={styles.row}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Pressable
          key={star}
          onPress={() => onChange?.(star)}
          disabled={!onChange}
          hitSlop={4}
        >
          <Text style={{ fontSize: size, lineHeight: size + 6 }}>
            {star <= value ? '⭐' : '☆'}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 2 },
});
