import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { CachedImage } from '../helpers/image';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { ChevronLeftIcon, ClockIcon, FireIcon } from 'react-native-heroicons/outline';
import { HeartIcon, Square3Stack3DIcon, UsersIcon } from 'react-native-heroicons/solid';
import { useNavigation } from '@react-navigation/native';
import axios from 'axios';
import Loading from '../components/loading';
import YouTubeIframe from 'react-native-youtube-iframe';
import Animated, { FadeInDown, FadeIn } from 'react-native-reanimated';
import { Platform } from 'react-native';
import * as Linking from 'expo-linking';
import db from './db'; 
import AsyncStorage from '@react-native-async-storage/async-storage';

const ios = Platform.OS == 'ios';

export default function RecipeDetailScreen(props) {
  let item = props.route.params;
  const [isFavourite, setIsFavourite] = useState(false);
  const navigation = useNavigation();
  const [meal, setMeal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [comment, setComment] = useState('');
  const [rating, setRating] = useState('');
  const [commentsList, setCommentsList] = useState([]);
  const [personCount, setPersonCount] = useState('1');
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    getMealData(item.idMeal);
    createCommentsTable();
    fetchComments(item.idMeal);
  }, []);

  const createCommentsTable = () => {
    db.transaction(tx => {
      tx.executeSql(
        `CREATE TABLE IF NOT EXISTS comments (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          mealId TEXT,
          userName TEXT,
          comment TEXT,
          rating TEXT
        );`
      );
    });
  };

  const fetchComments = (mealId) => {
    db.transaction(tx => {
      tx.executeSql(
        'SELECT * FROM comments WHERE mealId = ?',
        [mealId],
        (_, { rows }) => {
          setCommentsList(rows._array);
        }
      );
    });
  };

  const saveComment = async () => {
    if (!comment || !rating) {
      alert("Lütfen yorum ve puan giriniz.");
      return;
    }

    try {
      const userData = await AsyncStorage.getItem('user');
      const user = JSON.parse(userData);
      const userName = user?.name || 'Bilinmeyen';

      db.transaction(tx => {
        tx.executeSql(
          'INSERT INTO comments (mealId, userName, comment, rating) VALUES (?, ?, ?, ?)',
          [item.idMeal, userName, comment, rating],
          () => {
            setComment('');
            setRating('');
            fetchComments(item.idMeal);
            alert("Yorumunuz kaydedildi 🎉");
          },
          error => console.log("Yorum kaydedilirken hata:", error)
        );
      });
    } catch (e) {
      console.log("Kullanıcı bilgisi alınamadı:", e);
      alert("Yorum eklenemedi. Lütfen tekrar giriş yapın.");
    }
  };

  const getMealData = async (id) => {
    try {
      const response = await axios.get(`https://themealdb.com/api/json/v1/1/lookup.php?i=${id}`);
      if (response && response.data && response.data.meals) {
        const fetchedMeal = response.data.meals[0];

        if (fetchedMeal.strMeal === "Beef and Mustard Pie") {
          fetchedMeal.strMeal = "Etli Nohut Güveç";
          fetchedMeal.strCategory = "Et";
          fetchedMeal.strArea = "Türk";
          fetchedMeal.strInstructions = "1. Eti doğrayın...\n2. Soğanı kavurun...\n3. Salçayı ekleyin...";
          fetchedMeal.strIngredient1 = "500g dana eti";
          fetchedMeal.strIngredient2 = "1 adet soğan";
          fetchedMeal.strIngredient3 = "2 adet havuç";
          fetchedMeal.strIngredient4 = "1 yemek kaşığı salça";
          fetchedMeal.strIngredient5 = "Tuz, karabiber";
          fetchedMeal.strMeasure1 = "500g";
          fetchedMeal.strMeasure2 = "1 adet";
          fetchedMeal.strMeasure3 = "2 adet";
          fetchedMeal.strMeasure4 = "1 yemek kaşığı";
          fetchedMeal.strMeasure5 = "Yeteri kadar";
        }

        setMeal(fetchedMeal);
        setLoading(false);
      }
    } catch (err) {
      console.log('error: ', err.message);
    }
  };

  const multiplyMeasure = (measure, multiplier) => {
    if (!measure) return '';
    
    if (measure === 'Yeteri kadar') return measure;
    
    // Eğer ölçü birim içermiyorsa (sadece sayı ise)
    if (/^\d+$/.test(measure.trim())) {
      const value = parseFloat(measure);
      if (isNaN(value)) return measure;
      return (value * multiplier).toString();
    }
    
    // Ondalıklı sayılar için
    const regex = /([\d.]+)\s?(.*)/;
    const match = measure.match(regex);
    if (!match) return measure;

    const value = parseFloat(match[1]);
    const unit = match[2];

    if (isNaN(value)) return measure;
    
    const result = value * multiplier;
    
    // Eğer sonuç tam sayı ise .0 kısmını gösterme
    const displayValue = result % 1 === 0 ? result.toString() : result.toFixed(1);
    
    return `${displayValue} ${unit}`.trim();
  };

  const ingredientsIndexes = (meal) => {
    if (!meal) return [];
    let indexes = [];
    for (let i = 1; i <= 20; i++) {
      if (meal['strIngredient' + i]) {
        indexes.push(i);
      }
    }
    return indexes;
  };

  const getYoutubeVideoId = url => {
    const regex = /[?&]v=([^&]+)/;
    const match = url.match(regex);
    return match ? match[1] : null;
  };

  const handleOpenLink = url => {
    Linking.openURL(url);
  };

  const handlePersonCountChange = (text) => {
    // Sadece sayısal değerlere izin ver
    const numericValue = text.replace(/[^0-9]/g, '');
    setPersonCount(numericValue);
  };

  const adjustPersonCount = (increment) => {
    let num = parseInt(personCount || '1', 10);
    num = Math.max(1, num + increment);
    setPersonCount(num.toString());
  };

  return (
    <View className="flex-1 bg-white relative">
      <StatusBar style="light" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 30 }}>
        {/* meal image */}
        <View className="flex-row justify-center">
          <CachedImage
            uri={item.strMealThumb}
            style={{ width: wp(100), height: hp(50), borderBottomLeftRadius: 40, borderBottomRightRadius: 40 }}
          />
        </View>

        {/* ingredient list */}
        {
          loading ? (
            <Loading size="large" className="mt-16" />
          ) : (
            <View className="px-4 pt-8">
              <Text style={{ fontSize: hp(2.5) }} className="font-bold text-neutral-700 mb-4">
                Malzemeler
              </Text>
              
              {
                ingredientsIndexes(meal).map(i => (
                  <Animated.View 
                    key={i} 
                    entering={FadeInDown.duration(200).delay(i*100)}
                    className="flex-row space-x-4 mb-2"
                  >
                    <View style={{ height: hp(1.8), width: hp(1.8) }} className="bg-amber-300 rounded-full mt-1" />
                    <View className="flex-1">
                      <Text style={{ fontSize: hp(1.8) }} className="text-neutral-600">
                        <Text className="font-medium">
                          {multiplyMeasure(meal['strMeasure' + i], parseInt(personCount || '1', 10))}
                        </Text> {meal['strIngredient' + i]}
                      </Text>
                    </View>
                  </Animated.View>
                ))
              }

              {/* Kişi Sayısı Girişi - YENİ TASARIM */}
              <View className="flex-row items-center justify-between mt-6 mb-4 p-3 bg-neutral-100 rounded-lg">
                <Text style={{ fontSize: hp(2) }} className="text-neutral-700">Kişi sayısı:</Text>
                
                <View className="flex-row items-center space-x-3">
                  <TouchableOpacity 
                    onPress={() => adjustPersonCount(-1)}
                    className="bg-amber-400 w-8 h-8 rounded-full justify-center items-center"
                  >
                    <Text className="text-white font-bold">-</Text>
                  </TouchableOpacity>
                  
                  <TextInput
                    value={personCount}
                    onChangeText={handlePersonCountChange}
                    keyboardType="numeric"
                    style={{
                      width: wp(15),
                      textAlign: 'center',
                      fontSize: hp(2),
                      borderBottomWidth: isFocused ? 1 : 0,
                      borderBottomColor: '#f59e0b'
                    }}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => {
                      setIsFocused(false);
                      if (personCount === '' || personCount === '0') {
                        setPersonCount('1');
                      }
                    }}
                  />
                  
                  <TouchableOpacity 
                    onPress={() => adjustPersonCount(1)}
                    className="bg-amber-400 w-8 h-8 rounded-full justify-center items-center"
                  >
                    <Text className="text-white font-bold">+</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          )
        }

        {/* instructions */}
        {meal && (
          <View className="px-4 pt-8">
            <Text style={{ fontSize: hp(2.5) }} className="font-bold text-neutral-700 mb-2">
              Hazırlanışı
            </Text>
            <Text style={{ fontSize: hp(1.7) }} className="text-neutral-600 text-justify">
              {meal.strInstructions}
            </Text>
          </View>
        )}

        {/* comments section */}
        <View className="px-4 pt-8">
          <Text style={{ fontSize: hp(2.5) }} className="font-bold text-neutral-700 mb-4">
            Yorumlar
          </Text>
          
          {/* comment input */}
          <View className="mb-6">
            <TextInput
              placeholder="Yorumunuz..."
              value={comment}
              onChangeText={setComment}
              multiline
              style={{
                borderWidth: 1,
                borderColor: "#ccc",
                borderRadius: 8,
                padding: 10,
                minHeight: hp(8),
                marginBottom: 10
              }}
            />
            <View className="flex-row items-center space-x-4 mb-4">
              <Text style={{ fontSize: hp(1.8) }}>Puan:</Text>
              <TextInput
                placeholder="1-5"
                value={rating}
                onChangeText={setRating}
                keyboardType="numeric"
                style={{
                  borderWidth: 1,
                  borderColor: "#ccc",
                  borderRadius: 8,
                  padding: 8,
                  width: wp(15),
                  textAlign: 'center'
                }}
              />
              <TouchableOpacity
                onPress={saveComment}
                className="bg-amber-400 px-4 py-2 rounded-full"
              >
                <Text style={{ fontSize: hp(1.8) }} className="text-white font-medium">
           npx        Gönder
                </Text>
              </TouchableOpacity>
            </View>
          </View>
          
          {/* comments list */}
          {commentsList.map((item, index) => (
            <View key={index} className="mb-4 p-3 bg-neutral-100 rounded-lg">
              <Text className="font-bold text-neutral-700">{item.userName}</Text>
              <Text className="text-amber-500 mb-1">{"★".repeat(item.rating)}{"☆".repeat(5-item.rating)}</Text>
              <Text className="text-neutral-600">{item.comment}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}