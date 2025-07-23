import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import React from 'react';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { CachedImage } from '../helpers/image';

// Türkçe kategori çevirileri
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
  "Miscellaneous": "Karışık",
  "Pasta": "Makarna",
  "Seafood": "Deniz Ürünleri"
};

export default function Categories({ categories, activeCategory, handleChangeCategory }) {
  return (
    <Animated.View entering={FadeInDown.duration(500).springify()}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        className="space-x-4"
        contentContainerStyle={{ paddingHorizontal: 15 }}
      >
        {
          categories.map((cat, index) => {
            const cleanName = cat.strCategory.trim(); // boşlukları temizle
            const isActive = cleanName === activeCategory;
            const activeButtonClass = isActive ? ' bg-amber-400' : ' bg-black/10';
            return (
              <TouchableOpacity
                key={index}
                onPress={() => handleChangeCategory(cleanName)}
                className="flex items-center space-y-1"
              >
                <View className={"rounded-full p-[6px]" + activeButtonClass}>
                  <CachedImage
                    uri={cat.strCategoryThumb}
                    style={{ width: hp(6), height: hp(6) }}
                    className="rounded-full"
                  />
                </View>
                <Text className="text-neutral-600" style={{ fontSize: hp(1.6) }}>
                  {categoryTranslations[cleanName] || cleanName}
                </Text>
              </TouchableOpacity>
            );
          })
        }
      </ScrollView>
    </Animated.View>
  );
}
