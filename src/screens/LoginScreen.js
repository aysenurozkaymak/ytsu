import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Image, Alert } from 'react-native';
import db from './db';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';

8
export default function LoginScreen() {
  const navigation = useNavigation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [avatarUri, setAvatarUri] = useState(null); // Eklenen: avatar gösterimi
const handleLogin = async () => {
  db.transaction(tx => {
    tx.executeSql(
      'SELECT * FROM users WHERE email=? AND password=?',
      [email, password],
      async (_, { rows }) => {
        if (rows.length > 0) {
          const user = rows._array[0];
          setAvatarUri(user.avatar);

          // ✅ Kullanıcıyı yerel hafızaya kaydet (yorum için lazım)
          await AsyncStorage.setItem('user', JSON.stringify({
            name: user.name,
            email: user.email
          }));

          navigation.navigate("Home", {
            name: user.name,
            avatar: user.avatar,
            email: user.email
          });
        } else {
          Alert.alert("Giriş Başarısız", "Email veya şifre hatalı.");
        }
      }
    );
  });
};


  return (
    <View style={styles.container}>
      {avatarUri && (
        <Image source={{ uri: avatarUri }} style={styles.avatar} />
      )}
      {!avatarUri && (
        <Image
          source={{ uri: 'https://cdn-icons-png.flaticon.com/512/219/219986.png' }}
          style={styles.avatar}
        />
      )}
      <Text style={styles.title}>YTSU'ya Hoş Geldin!</Text>
      <TextInput style={styles.input} placeholder="E-posta" onChangeText={setEmail} />
      <TextInput style={styles.input} placeholder="Şifre" secureTextEntry onChangeText={setPassword} />
      <TouchableOpacity style={styles.button} onPress={handleLogin}>
        <Text style={styles.buttonText}>Giriş Yap</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => navigation.navigate('Register')}>
        <Text style={styles.link}>Yeni misin? Kayıt ol</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff5ec', alignItems: 'center', justifyContent: 'center' },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    marginBottom: 20,
    borderWidth: 2,
    borderColor: '#f57c00',
  },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20, color: '#f57c00' },
  input: { width: '80%', padding: 12, borderWidth: 1, borderColor: '#ccc', borderRadius: 12, marginBottom: 15 },
  button: { backgroundColor: '#ff9800', padding: 12, borderRadius: 12, width: '80%', alignItems: 'center' },
  buttonText: { color: 'white', fontWeight: 'bold' },
  link: { color: '#ff5722', marginTop: 10 },
});
