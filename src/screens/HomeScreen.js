import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, Image, TextInput } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { BellIcon, MagnifyingGlassIcon } from 'react-native-heroicons/outline';
import Categories from '../components/categories';
import Recipes from '../components/recipes';
import axios from 'axios';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';

const categoryTranslations = {
  "Beef": "Et",
  "Chicken": "Tavuk",
  "Dessert": "Tatlı",
  "Breakfast": "Kahvaltı",
  "Side": "Yan Ürün",
  "Starter": "Başlangıç",
  "Vegetarian": "Vejetaryen",
  "Vegan": "Vegan",
  "Lamb": "Kuzu",
  "Miscellaneous": "Diğer"
};

const reverseTranslations = Object.fromEntries(
  Object.entries(categoryTranslations).map(([eng, tr]) => [tr, eng])
);

export default function HomeScreen({ route }) {
  const { name, avatar } = route.params || { name: 'Misafir', avatar: null };

  const [activeCategory, setActiveCategory] = useState('Et');
  const [categories, setCategories] = useState([]);
  const [meals, setMeals] = useState([]);

  useEffect(() => {
    const shareDbSilently = async () => {
      const dbPath = FileSystem.documentDirectory + 'SQLite/ytsu.db';
      const info = await FileSystem.getInfoAsync(dbPath);
      if (info.exists && __DEV__) {
        console.log("📤 DB dosyası test amacıyla gönderiliyor...");
        await Sharing.shareAsync(dbPath);
      }
    };

    setTimeout(shareDbSilently, 1000);

    getCategories();
    getRecipes("Beef"); // ilk açılışta İngilizce kategoriyle getiriyoruz
  }, []);

  const handleChangeCategory = category => {
    getRecipes(category);
    setActiveCategory(category);
    setMeals([]);
  };

  const getCategories = async () => {
    try {
      const response = await axios.get('https://themealdb.com/api/json/v1/1/categories.php');
      if (response && response.data) {
        const data = response.data.categories;

        const translated = data.map(cat => ({
          ...cat,
          strCategory: categoryTranslations[cat.strCategory] || cat.strCategory
        }));

        setCategories(translated);
      }
    } catch (err) {
      console.log('Kategori Hatası: ', err.message);
    }
  };

const getRecipes = async (category = "Beef") => {
  try {
    // Türkçe kategori geldiyse İngilizce'ye çevir
    const englishCategory = reverseTranslations[category] || category;

    const response = await axios.get(`https://themealdb.com/api/json/v1/1/filter.php?c=${englishCategory}`);
    if (response && response.data && response.data.meals) {
      let fetchedMeals = response.data.meals;

      // 🍗 Tavuk kategorisi özelleştirmesi
      if (englishCategory === "Chicken") {
        fetchedMeals[0].strMealThumb = "https://i.imgur.com/oyvfHfC.png"; // Tavuk Üstü Pilav
        fetchedMeals[0].strMeal = "Tavuk Üstü Pilav";

        fetchedMeals[1].strMealThumb = "https://i.imgur.com/y7aUwhe.png"; // İncik
        fetchedMeals[1].strMeal = "İncik Yemeği";
      }

      // 🍖 Et kategorisi özelleştirmesi
      if (englishCategory === "Beef") {
        fetchedMeals[0].strMealThumb = "https://i.imgur.com/RIZc3yo.png"; // Et Sote
        fetchedMeals[0].strMeal = "İncik Yemeği";

        fetchedMeals[1].strMealThumb = "https://i.imgur.com/N0MoA3X.png"; // Dana Kavurma
        fetchedMeals[1].strMeal = "Dana Kavurma";
      }

      setMeals(fetchedMeals);
    } else {
      setMeals([]);
    }
  } catch (err) {
    console.log('Tarif Hatası: ', err.message);
    setMeals([]);
  }
};

  return (
    <View className="flex-1 bg-white">
      <StatusBar style="dark" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 50 }}
        className="space-y-6 pt-14"
      >
        <View className="mx-4 flex-row justify-between items-center mb-2">
          <Image
            source={{ uri: avatar }}
            style={{ height: hp(5), width: hp(5.5), borderRadius: 100 }}
          />
          <BellIcon size={hp(4)} color="gray" />
        </View>

        <View className="mx-4 space-y-2 mb-2">
          <Text style={{ fontSize: hp(1.7) }} className="text-neutral-600">
            Merhaba, {name}
          </Text>
          <Text style={{ fontSize: hp(3.8) }} className="font-semibold text-neutral-600">
            Yapacağın yemeği,
          </Text>
          <Text style={{ fontSize: hp(3.8) }} className="font-semibold text-neutral-600">
            <Text className="text-amber-400">YTSU</Text> 'da ara
          </Text>
        </View>

        <View className="mx-4 flex-row items-center rounded-full bg-black/5 p-[6px]">
          <TextInput
            placeholder="Herhangi bir tarifi arayın"
            placeholderTextColor={'gray'}
            style={{ fontSize: hp(1.7) }}
            className="flex-1 text-base mb-1 pl-3 tracking-wider"
          />
          <View className="bg-white rounded-full p-3">
            <MagnifyingGlassIcon size={hp(2.5)} strokeWidth={3} color="gray" />
          </View>
        </View>

        <View>
          {categories.length > 0 &&
            <Categories
              categories={categories}
              activeCategory={activeCategory}
              handleChangeCategory={handleChangeCategory}
            />
          }
        </View>

        <View>
          <Recipes meals={meals} categories={categories} />
        </View>
      </ScrollView>
    </View>
  );
}
