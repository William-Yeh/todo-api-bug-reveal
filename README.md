# Todo API Bug Reveal UI

這是一個陽春前端，用於「AI 輔助 Debug」。它不是正式產品，也不是前端教學材料；用途是讓學員快速看見 Todo API 的 bug 現象，避免一直切換 curl / terminal。

## 使用方式

1. 啟動 Todo API。此資料夾已附一份可直接使用的陽春後端，位置在 `backend/`：

   ```bash
   cd backend && uv run run_api.py
   ```

   檢查後端是否啟動：

   ```bash
   curl http://localhost:8000/health
   ```

2. 啟動前端： ‵python3 -m http.server 8080`

3. 用瀏覽器開啟 `http://localhost:8080`

4. 確認 `API Base URL` 指向後端介面，預設是 `http://localhost:8000`。

5. 依照 Bug Card 按下按鈕。

6. 觀察 status code、response body、expected / actual。

7. 把 Debug Brief 貼給 AI，要求先提出假設，不要立刻修 code。

## Todo API 後端程式

本資料夾包含一份專用的 Todo API 後端：

```text
.
├─ index.html
├─ app.js
├─ styles.css
├─ README.md
└─ backend/
   ├─ main.py
   ├─ run_api.py
   ├─ pyproject.toml
   ├─ README.md
   └─ tests/
      ├─ conftest.py
      └─ test_unit7_bugs.py
```

`backend/main.py` 是故意保留 Bug A/B/C/D 的練習版後端。`tests/test_unit7_bugs.py` 則描述正確行為；在初始 buggy 版本中，部分測試會失敗，供學員練習 debug。

## 預設 API 假設

此 UI 假設 Todo API 有以下 endpoint：

- `POST /todos`
- `GET /todos?completed=true`
- `PATCH /todos/:id`
- `GET /todos?sort=priority`
- `GET /health`
- `POST /reset`

如果課程 repo 的 endpoint 或 port 不同，直接修改 `index.html` / `app.js` 即可。

## 四個 Bug Card

### Bug A：invalid priority 應回 400

Request:

```http
POST /todos
Content-Type: application/json

{
  "title": "Buy milk",
  "priority": "urgent"
}
```

Expected:

- HTTP 400
- response 說明 priority 錯誤

Buggy Actual:

- HTTP 201
- 錯誤資料被建立

### Bug B：completed=true filter 回傳錯誤資料

Request:

```http
GET /todos?completed=true
```

Expected:

- 只回傳 `completed = true` 的 todo

Buggy Actual:

- response 混入 `completed = false` 的 todo

### Bug C：PATCH priority 時不應清空 title

Request:

```http
PATCH /todos/:id
Content-Type: application/json

{
  "priority": "high"
}
```

Expected:

- 只更新 priority
- title 保持原值

Buggy Actual:

- title 被清成 null 或空字串

### Bug D：priority 排序不穩 / 順序錯

Request:

```http
GET /todos?sort=priority
```

Expected:

- 依 high → medium → low 排序
- 同 priority 若課程要求穩定排序，順序應固定

Buggy Actual:

- 使用字母順序排序
- high / medium / low 順序錯
- 同 priority 項目順序不穩

## 教學提醒

這個 UI 只負責 reveal bug，不負責教學員怎麼修。修正仍要走本單元所教的流程：

```text
Reproduce → Classify → Inspect → Hypothesize → Fix small → Verify → Record
```
