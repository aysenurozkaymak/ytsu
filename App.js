import React, { useEffect } from 'react';
import AppNavigation from './src/navigation';
import db from './src/screens/db';
import PaylasDb from './src/screens/PaylasDb'; // geçici ekran

export default function App() {

  useEffect(() => {
    // Tabloları oluştur
    const createTables = () => {
      db.transaction(tx => {
        // Kullanıcı tablosu
        tx.executeSql(
          `CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT,
            email TEXT UNIQUE,
            password TEXT,
            avatar TEXT
          );`
        );

        // Yorum tablosu
        tx.executeSql(
          `CREATE TABLE IF NOT EXISTS comments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            mealId TEXT,
            userName TEXT,
            comment TEXT,
            rating INTEGER
          );`
        );
      });
    };

    createTables();
  }, []);
return <AppNavigation />;
}
