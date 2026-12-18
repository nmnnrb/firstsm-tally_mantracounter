import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';

export async function getCsv(csv) {
  if (!await Sharing.isAvailableAsync()) throw new Error('Sharing is unavailable on this device.');
  const uri = FileSystem.cacheDirectory + 'japa-daily-history.csv';
  await FileSystem.writeAsStringAsync(uri, csv, { encoding: FileSystem.EncodingType.UTF8 });
  try {
    await Sharing.shareAsync(uri, { mimeType: 'text/csv', dialogTitle: 'Export Japa Daily history' });
  } finally {
    await FileSystem.deleteAsync(uri, { idempotent: true });
  }
}
