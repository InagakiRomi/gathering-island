# Gathering Island Admin

聚會島管理後台，提供管理員管理聚會活動、使用者與標籤，並透過儀表板查看平台營運概況。前端使用
Vue 3 與 TypeScript 開發，透過 RESTful API 與後端服務溝通。

![Vue](https://img.shields.io/badge/Vue-3.5-4FC08D?logo=vue.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript)
![Vite](https://img.shields.io/badge/Vite-7.3-646CFF?logo=vite)
![Tailwind
CSS](https://img.shields.io/badge/Tailwind_CSS-4.2-06B6D4?logo=tailwindcss)
![Version](https://img.shields.io/badge/Version-v1.0.0-blue)

[點此進入管理後台](https://inagakiromi.github.io/gathering-island/)

## 頁面與功能

| 頁面       | 路由              | 功能說明                                   |
| ---------- | ----------------- | ------------------------------------------ |
| 管理員登入 | `/login`          | 管理員登入與身分驗證                       |
| 權限提示   | `/forbidden`      | 已登入但不具備管理員權限時顯示提示         |
| 儀表板     | `/dashboard`      | 查看聚會、使用者與標籤統計及圖表           |
| 聚會列表   | `/gatherings`     | 聚會資料列表、篩選與分頁                   |
| 聚會詳細   | `/gatherings/:id` | 查看聚會資訊、建立者及參加者資料，管理聚會 |
| 使用者列表 | `/users`          | 查看使用者資料                             |
| 使用者詳細 | `/users/:id`      | 查看單一使用者資料                         |
| 標籤管理   | `/tags`           | 查看標籤、使用次數，新增及刪除標籤         |

## 開發技術與套件

| 類型         | 技術與套件                     |
| ------------ | ------------------------------ |
| 開發語言     | TypeScript 5.9                 |
| 前端框架     | Vue 3                          |
| 頁面路由     | Vue Router 5                   |
| 狀態管理     | Pinia 3                        |
| UI 元件      | Reka UI、自訂 UI 元件          |
| 樣式框架     | Tailwind CSS 4、tw-animate-css |
| HTTP 請求    | Axios                          |
| 伺服器狀態   | TanStack Vue Query             |
| 表格         | TanStack Vue Table             |
| 表單驗證     | VeeValidate、Zod               |
| 圖表         | Chart.js、vue-chartjs          |
| 日期處理     | Day.js                         |
| 圖示套件     | Lucide Vue、Font Awesome       |
| API SDK 產生 | Hey API OpenAPI TypeScript     |
| 程式碼檢查   | ESLint、Oxlint                 |
| 程式碼格式化 | Prettier                       |
| 單元測試     | Vitest、Vue Test Utils         |
| 專案建置     | Vite 7                         |

## 系統設計

- RESTful API 串接，使用 Hey API 產生 TypeScript API SDK。
- JWT 身分驗證與 Pinia 登入狀態管理。
- 路由守衛檢查登入狀態及管理員權限。
- 路由元件延遲載入，依頁面需求載入元件。
- TanStack Vue Query 管理伺服器資料與快取。
- TanStack Vue Table 處理表格資料與分頁。
- VeeValidate 與 Zod 處理表單及資料驗證。
- Chart.js 呈現儀表板統計圖表。
- 共用 UI 元件與 Tailwind CSS 樣式管理。

## 專案啟動

環境需求：

- Node.js 20.19.0 以上，或 22.12.0 以上版本
- npm

安裝套件：

```bash
npm install
```

啟動開發環境：

```bash
npm run dev
```

建置專案：

```bash
npm run build
```

預覽建置結果：

```bash
npm run preview
```

型別檢查：

```bash
npm run type-check
```

重新產生 API SDK：

```bash
npm run api:generate
```

## API 文件

- API SDK：透過 `npm run api:generate` 依據 OpenAPI 規格產生。
- API 文件：實際請求參數、回傳格式及錯誤資訊請參考後端 Swagger UI。
