# Todo API Backend

這是一個給「AI 輔助 Debug」教學單元使用的陽春 Todo API 後端。它刻意保留 Bug A/B/C/D，讓 `../index.html` 的 Bug Reveal UI 可以快速 reveal 問題。

這不是正式後端架構範例，也不是 FastAPI 完整教學。它只是本教學單元的 debug 練習材料。

## 啟動方式

請先安裝 `uv`。

在課程資料夾根目錄執行：

```bash
cd backend
uv run run_api.py
```

啟動後可檢查：

```bash
curl http://localhost:8000/health
```

然後回到上一層，用瀏覽器開啟：

```text
index.html
```

API Base URL 預設為：

```text
http://localhost:8000
```

## 測試方式

```bash
uv run pytest -q
```

這些測試描述的是修正後應達成的正確行為。初始後端是故意 buggy 版本，因此測試失敗是預期結果。

## 內建 endpoint

- `GET /health`
- `POST /todos`
- `GET /todos`
- `GET /todos?completed=true`
- `GET /todos?sort=priority`
- `PATCH /todos/{todo_id}`
- `POST /reset`

## Bug Card 對應

| Bug | 前端操作 | 後端故意 bug | 正確行為 |
|---|---|---|---|
| Bug A | `POST /todos` with `priority=urgent` | 沒驗證 priority，回 201 | 應回 400，錯誤訊息提到 priority |
| Bug B | `GET /todos?completed=true` | 忽略 completed filter | 只回 completed=true |
| Bug C | `PATCH /todos/:id` only priority | missing title 被清成空字串 | title 應保持原值 |
| Bug D | `GET /todos?sort=priority` | 用字母排序 | 應依 high → medium → low |

## 提醒

這份後端的目標是讓學員練習：

```text
Reproduce → Classify → Inspect → Hypothesize → Fix comparison → Fix small → Verify → Debug Report → Reflection → Memory Update Proposal
```

請不要把它當成正式 API 架構或 FastAPI 範例。
