# Gathering Island

Gathering
Island（聚會島）是一個聚會揪團與活動報名系統，使用者可以建立聚會、搜尋感興趣的活動，依聚會類型、狀態及標籤篩選內容，並進行報名或取消報名。系統包含
NestJS 後端 REST API 與 Vue 3
管理後台，管理員可透過儀表板查看平台概況，並管理聚會、使用者及標籤。

![NestJS](https://img.shields.io/badge/NestJS-E0234E?logo=nestjs&logoColor=white)
![Vue](https://img.shields.io/badge/Vue-3.5-4FC08D?logo=vue.js)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![MikroORM](https://img.shields.io/badge/ORM-MikroORM-blue)
![SQLite](https://img.shields.io/badge/Database-SQLite-003B57?logo=sqlite)
![JWT](https://img.shields.io/badge/Auth-JWT-000000)
![API](https://img.shields.io/badge/API-v1.0-blue)

## 專案連結

- [管理後台 Demo](https://inagakiromi.github.io/gathering-island-admin/)
- [Swagger API 文件](https://gathering-island.onrender.com/api)

## 測試帳號

| 角色       | 帳號             | 密碼 |
| ---------- | ---------------- | ---- |
| 系統管理員 | <admin@test.com> | 123  |
| 一般會員   | <romi@test.com>  | 123  |

## 主要功能

| 功能         | 說明                                                       |
| ------------ | ---------------------------------------------------------- |
| 會員驗證     | 會員註冊、登入、登出及 Access Token、Refresh Token 更新。  |
| 會員管理     | 修改個人資料，管理員可查詢使用者清單及會員資料。           |
| 聚會管理     | 建立、編輯、查詢及封存聚會；管理員可管理聚會狀態。         |
| 聚會搜尋     | 依關鍵字搜尋，支援分頁、排序及條件篩選。                   |
| 活動分類     | 依聚會類型、活動狀態及自訂標籤篩選聚會。                   |
| 聚會報名     | 報名聚會、取消報名及查詢聚會參加者。                       |
| 個人報名紀錄 | 查詢自己已報名的聚會。                                     |
| 標籤管理     | 建立或取得標籤，管理員可查看標籤使用次數及刪除未使用標籤。 |
| 管理員儀表板 | 查看聚會、使用者及標籤統計，並透過圖表掌握活動分布。       |
| 系統健康檢查 | 提供健康檢查 API，回傳服務狀態及各項檢查結果。             |

## 開發技術

| 類型           | 技術與套件                                           |
| -------------- | ---------------------------------------------------- |
| 後端開發       | Node.js、TypeScript、NestJS                          |
| 前端開發       | Vue 3、TypeScript、Vue Router、Pinia、Vite           |
| 身分驗證與權限 | JWT、Access Token、Refresh Token、角色權限管理       |
| ORM 與資料庫   | MikroORM、SQLite                                     |
| API 設計與文件 | RESTful API、OpenAPI、Swagger UI                     |
| 資料驗證       | class-validator、class-transformer、VeeValidate、Zod |
| UI 介面        | Tailwind CSS、Reka UI、自訂元件                      |
| 伺服器狀態管理 | TanStack Vue Query                                   |
| 表格           | TanStack Vue Table                                   |
| 圖表           | Chart.js、vue-chartjs                                |
| 日期處理       | Day.js                                               |
| 圖示套件       | Lucide Vue、Font Awesome                             |
| API SDK 產生   | Hey API OpenAPI TypeScript                           |
| 系統健康檢查   | NestJS Terminus                                      |

## 系統架構

| 系統部分   | 技術                     | 負責內容                                                    |
| ---------- | ------------------------ | ----------------------------------------------------------- |
| 後端 API   | NestJS、MikroORM、SQLite | 會員驗證、聚會與報名資料、標籤管理、權限驗證及健康檢查。    |
| 管理後台   | Vue 3、TypeScript、Vite  | 管理員登入、儀表板、聚會管理、使用者管理及標籤管理。        |
| 前後端通訊 | RESTful API、JWT         | 透過 HTTP API 傳遞資料，使用 JWT 驗證使用者身分及操作權限。 |

## 專案後台畫面

<img width="800" align="top" src="https://github.com/user-attachments/assets/e85a77c3-7110-4094-8a79-afa87f763fc9" /><br><br>
<img width="800" align="top"  src="https://github.com/user-attachments/assets/711beb45-63c0-449b-89a5-5caf10841146" /><br><br>
<img width="800" align="top"  src="https://github.com/user-attachments/assets/cd1b452a-cc90-4fa6-8f30-bd9806cd9743" />
