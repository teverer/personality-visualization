/** @type {import('tailwindcss').Config} */
export default {
  // 告诉Tailwind要扫描的文件（你的HTML、JS都在这里）
  content: [
    "./index.html",       // 扫描页面入口HTML
    "./src/**/*.{js,jsx}" // 扫描src目录下所有JS/JSX文件
  ],
  theme: {
    extend: {}, // 后续可在这里自定义主题（比如颜色、字体）
  },
  plugins: []  // 后续可添加Tailwind插件（比如动画插件）
}