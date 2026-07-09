/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                // ===== THAY ĐỔI TỪ BLUE SANG ORANGE =====
                primary: {
                    50: '#fff7ed', // Orange 50
                    100: '#ffedd5', // Orange 100
                    200: '#fed7aa', // Orange 200
                    300: '#fdba74', // Orange 300
                    400: '#fb923c', // Orange 400
                    500: '#f97316', // Orange 500 (Main)
                    600: '#ea580c', // Orange 600
                    700: '#c2410c', // Orange 700
                    800: '#9a3412', // Orange 800
                    900: '#7c2d12', // Orange 900
                },
                // Hoặc giữ nguyên tên blue nhưng đổi giá trị
                blue: {
                    50: '#fff7ed',
                    100: '#ffedd5',
                    200: '#fed7aa',
                    300: '#fdba74',
                    400: '#fb923c',
                    500: '#f97316',
                    600: '#ea580c',
                    700: '#c2410c',
                    800: '#9a3412',
                    900: '#7c2d12',
                },
                // Thêm màu cam riêng
                orange: {
                    50: '#fff7ed',
                    100: '#ffedd5',
                    200: '#fed7aa',
                    300: '#fdba74',
                    400: '#fb923c',
                    500: '#f97316',
                    600: '#ea580c',
                    700: '#c2410c',
                    800: '#9a3412',
                    900: '#7c2d12',
                }
            },
        },
    },
    plugins: [],
}