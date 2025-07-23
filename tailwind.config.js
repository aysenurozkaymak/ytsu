/**@type {import('tailwindcss').Config} */
module.exports = { 
  content: ["./App.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"], //Sadece bu dosyaların içindeki class isimlerine göre stilleri üret
  theme: {
    extend: {},
  },
  plugins: [],
}

