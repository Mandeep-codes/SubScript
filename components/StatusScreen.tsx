import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

type StatusScreenProps = {
  message: string;
  detail?: string;
  loading?: boolean;
};

const StatusScreen = ({ message, detail, loading = true }: StatusScreenProps) => {
  return (
    <View style={styles.container}>
      {loading ? <ActivityIndicator size="large" color="#ea7a53" /> : null}
      <Text style={styles.message}>{message}</Text>
      {detail ? <Text style={styles.detail}>{detail}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    backgroundColor: '#081126',
  },
  message: {
    marginTop: 16,
    color: '#fff9e3',
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
  },
  detail: {
    marginTop: 10,
    color: 'rgba(255, 249, 227, 0.78)',
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
});

export default StatusScreen;
