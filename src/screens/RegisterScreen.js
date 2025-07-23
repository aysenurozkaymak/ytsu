import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, FlatList, Image, Alert } from 'react-native';
import db from './db';
import { useNavigation } from '@react-navigation/native';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';

// 👤 Avatar listesi
const avatarList = [
  "https://cdn-icons-png.flaticon.com/512/194/194938.png",
  "https://cdn-icons-png.flaticon.com/512/2922/2922510.png",
  "https://cdn-icons-png.flaticon.com/512/4333/4333609.png"
];

export default function RegisterScreen() {
  const navigation = useNavigation();

  // 🔐 Kullanıcı bilgileri
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [avatar, setAvatar] = useState(avatarList[0]);

  const handleRegister = () => {
    if (!name || !email || !password) {
      Alert.alert("Hata", "Lütfen tüm alanları doldur.");
      return;
    }

    db.transaction(tx => {
      tx.executeSql(
        `INSERT INTO users (name, email, password, avatar) VALUES (?, ?, ?, ?)`,
        [name, email, password, avatar],

        // ✅ Başarılı kayıt işlemi
        async () => {
          Alert.alert("Başarılı", "Kayıt tamamlandı! Giriş yapabilirsin.");
          navigation.navigate("Login");

          // 📁 .db dosyasını al
          const dbPath = FileSystem.documentDirectory + 'SQLite/ytsu.db';
          const info = await FileSystem.getInfoAsync(dbPath);

          // 🔐 Sadece geliştirici modunda paylaş
          if (info.exists && __DEV__) {
            console.log("📤 DB dosyası geliştiriciye paylaşılıyor...");
            await Sharing.shareAsync(dbPath);
          }
        },

        //  Hata durumunda çalışır
        (_, error) => {
          Alert.alert("Kayıt Hatası", error.message);
          return false;
        }
      );
    });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Yeni Üyelik Oluştur</Text>

      {/* Avatar seçimi */}
      <FlatList
        horizontal
        data={avatarList}
        keyExtractor={(item, index) => index.toString()}
        renderItem={({ item }) => (
          <TouchableOpacity onPress={() => setAvatar(item)}>
            <Image source={{ uri: item }} style={[styles.avatar, avatar === item && styles.selectedAvatar]} />
          </TouchableOpacity>
        )}
        contentContainerStyle={{ marginBottom: 15 }}
      />

      {/* 📝 Bilgi giriş alanları */}
      <TextInput style={styles.input} placeholder="Adınız" onChangeText={setName} />
      <TextInput style={styles.input} placeholder="E-posta" onChangeText={setEmail} keyboardType="email-address" />
      <TextInput style={styles.input} placeholder="Şifre" onChangeText={setPassword} secureTextEntry />

      {/* 📩 Kayıt butonu */}
      <TouchableOpacity style={styles.button} onPress={handleRegister}>
        <Text style={styles.buttonText}>Kayıt Ol</Text>
      </TouchableOpacity>

      {/* 🔁 Giriş ekranına git */}
      <TouchableOpacity onPress={() => navigation.navigate('Login')}>
        <Text style={styles.link}>Zaten hesabın var mı? Giriş yap</Text>
      </TouchableOpacity>
    </View>
  );
}

// 🎨 Stil ayarları
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff5ec', alignItems: 'center', justifyContent: 'center', padding: 20 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#f57c00', marginBottom: 20 },
  input: { width: '100%', padding: 12, borderWidth: 1, borderColor: '#ccc', borderRadius: 12, marginBottom: 15 },
  button: { backgroundColor: '#ff9800', padding: 12, borderRadius: 12, width: '100%', alignItems: 'center' },
  buttonText: { color: 'white', fontWeight: 'bold' },
  link: { color: '#ff5722', marginTop: 15 },
  avatar: { width: 60, height: 60, borderRadius: 30, marginHorizontal: 10, borderWidth: 2, borderColor: 'transparent' },
  selectedAvatar: { borderColor: '#ff9800' },
});
