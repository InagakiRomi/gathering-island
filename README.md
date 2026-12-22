# Gathering Island — Backend

聚會揪團與活動報名系統，讓使用者建立聚會、搜尋感興趣的活動、報名或取消報名，並透過活動分類與自訂標籤管理聚會資訊。後端以 REST API提供前端整合使用。

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![NestJS](https://img.shields.io/badge/Framework-NestJS-E0234E?logo=nestjs)
![MikroORM](https://img.shields.io/badge/ORM-MikroORM-blue)
![SQLite](https://img.shields.io/badge/Database-SQLite-003B57?logo=sqlite)
![JWT](https://img.shields.io/badge/Auth-JWT-000000)
![API](https://img.shields.io/badge/API-v1.0-blue)

## 專案連結

- [Swagger API文件](https://gathering-island.onrender.com/api)

## 測試帳號

| 角色       | 帳號           | 密碼 |
| ---------- | -------------- | ---- |
| 系統管理員 | admin@test.com | 123  |
| 一般成員   | romi@test.com  | 123  |

## 專案功能

| 功能         | 說明                                             |
| ------------ | ------------------------------------------------ |
| 會員驗證     | 會員註冊、登入、登出與 Token 更新                |
| 會員管理     | 個人資料修改、指定會員查詢與管理員會員清單查詢   |
| 聚會管理     | 聚會新增、修改、查詢與封存（軟刪除）             |
| 聚會搜尋     | 關鍵字搜尋、分頁、排序與條件篩選                 |
| 活動分類     | 依聚會類型、活動狀態與標籤篩選                   |
| 聚會報名     | 報名聚會、取消報名與查詢報名使用者清單           |
| 個人報名紀錄 | 查詢自己已報名的聚會                             |
| 標籤管理     | 批次取得既有標籤或新增標籤，管理員查詢與刪除標籤 |
| 系統健康檢查 | 提供健康檢查API，回傳系統健康狀態與檢查結果      |

## 開發技術與套件

| 類型           | 技術與套件                         |
| -------------- | ---------------------------------- |
| 開發語言       | TypeScript                         |
| 執行環境       | Node.js                            |
| 後端框架       | NestJS                             |
| 身分驗證       | JWT、Access Token、Refresh Token   |
| 資料存取       | MikroORM                           |
| 資料庫         | SQLite                             |
| 資料驗證與轉換 | class-validator、class-transformer |
| API 文件       | OpenAPI 3.0、Swagger UI            |
| 健康檢查       | NestJS Terminus                    |

## 系統設計

- RESTful API
- NestJS 模組化架構
- JWT 身分驗證與 Token 更新機制
- 角色與權限管理
- ORM 資料存取
- DTO 請求資料驗證與轉換
- 分頁、排序、關鍵字搜尋與條件篩選
- 聚會封存（Soft Delete）
- 批次標籤查詢與新增
- 系統健康檢查（Health Check）

## 使用者角色

| 角色       | 說明                                         |
| ---------- | -------------------------------------------- |
| 系統管理員 | 管理員專用的會員清單、標籤清單查詢及標籤刪除 |
| 一般會員   | 個人資料修改、聚會管理、活動搜尋及聚會報名   |

## API 一覽

### 會員驗證（Auth）

| Method | Endpoint         | 說明      |
| ------ | ---------------- | --------- |
| POST   | `/auth/register` | 註冊      |
| POST   | `/auth/login`    | 登入      |
| POST   | `/auth/refresh`  | 更新Token |
| POST   | `/auth/logout`   | 登出      |

### 會員管理（Users）

| Method | Endpoint        | 說明                     |
| ------ | --------------- | ------------------------ |
| GET    | `/users`        | 取得使用者清單（管理員） |
| GET    | `/users/detail` | 查詢指定使用者資料       |
| PATCH  | `/users/me`     | 修改個人資料             |

### 聚會管理（Gatherings）

| Method | Endpoint           | 說明               |
| ------ | ------------------ | ------------------ |
| GET    | `/gatherings`      | 取得聚會清單       |
| POST   | `/gatherings`      | 新增聚會           |
| GET    | `/gatherings/{id}` | 依ID取得聚會資料   |
| PATCH  | `/gatherings/{id}` | 修改聚會           |
| DELETE | `/gatherings/{id}` | 封存聚會（軟刪除） |

### 聚會報名（Gatherings Participants）

| Method | Endpoint                              | 說明                     |
| ------ | ------------------------------------- | ------------------------ |
| GET    | `/gatherings-participants`            | 取得自己已報名的聚會清單 |
| GET    | `/gatherings-participants/{id}`       | 取得聚會報名使用者清單   |
| POST   | `/gatherings-participants/{id}/join`  | 報名聚會                 |
| DELETE | `/gatherings-participants/{id}/leave` | 取消報名聚會             |

### 標籤管理（Tags）

| Method | Endpoint     | 說明                       |
| ------ | ------------ | -------------------------- |
| GET    | `/tags`      | 取得標籤清單（管理員）     |
| POST   | `/tags`      | 批次取得既有標籤或新增標籤 |
| DELETE | `/tags/{id}` | 刪除標籤（管理員）         |

### 系統健康檢查（Health）

| Method | Endpoint  | 說明                       |
| ------ | --------- | -------------------------- |
| GET    | `/health` | 取得系統健康狀態（免驗證） |

健康檢查不需JWT，回傳JSON格式的整體狀態（`status`）及各項檢查結果（`details`），可供部署平台或監控服務使用。

| HTTP Status | status                   | 說明           |
| ----------- | ------------------------ | -------------- |
| 200         | `ok`、`degraded`         | 健康檢查成功   |
| 503         | `error`、`shutting_down` | 健康檢查未成功 |

## 聚會查詢條件

聚會清單與個人報名清單均支援以下查詢參數：

| 參數         | 說明                         |
| ------------ | ---------------------------- |
| `page`       | 頁碼，預設為 1               |
| `limit`      | 每頁筆數，預設為 20          |
| `sortBy`     | 排序欄位，預設為 `id`        |
| `sortOrder`  | 排序方向，支援 `ASC`、`DESC` |
| `search`     | 關鍵字搜尋                   |
| `userId`     | 依使用者 ID 篩選             |
| `status`     | 依聚會狀態篩選               |
| `type`       | 依聚會類型篩選               |
| `isArchived` | 依封存狀態篩選               |
| `tag`        | 依標籤篩選                   |

## 專案啟動

環境需求：

- Node.js
- SQLite

啟動前請依專案設定完成資料庫及JWT相關環境變數設定，並依 `package.json` 中的 scripts 安裝相依套件及啟動服務。

## API 文件

- API Version：v1.0
- API 數量：20
- API 規格：OpenAPI 3.0
- 身分驗證：JWT Bearer Token（公開API不需驗證）

詳細請求參數、回傳格式及API測試請參考專案的Swagger UI。
