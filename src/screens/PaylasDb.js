// screens/PaylasDb.js

import React from 'react';
import { View, Button, Alert } from 'react-native';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';

export default function PaylasDb() {
  const gonder = async () => {
    const dbPath = FileSystem.documentDirectory + 'SQLite/ytsu.db';

    const info = await FileSystem.getInfoAsync(dbPath);
    if (info.exists) {
      await Sharing.shareAsync(dbPath); // Veritabanı dosyasını paylaş
    } else {
      Alert.alert("⚠️ Hata", "Veritabanı dosyası bulunamadı.");
    }
  };

  return (
    <View style={{ marginTop: 50, padding: 20 }}>
      <Button title=" Veritabanını Paylaş" onPress={gonder} />
    </View>
  );
}
