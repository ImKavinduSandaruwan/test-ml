# Simple Full Project: React + Express + Flask ML

This project now has 3 layers:

- `AIML-Backend` (Flask): ML model prediction service (`/predict`)
- `backend` (Express): proxy API (`/api/predict`) that calls Flask
- `frontend` (React + Vite): simple UI to enter `level` and show prediction

## Flow

`frontend` -> `backend` -> `AIML-Backend`

## 1) Run Flask AIML backend

From workspace root:

```bash
cd AIML-Backend
pip install -r requirements.txt
python app.py
```

Runs on `http://localhost:5000`.

## 2) Run Express backend

In a new terminal:

```bash
cd backend
npm install
copy .env.example .env
npm run dev
```

Runs on `http://localhost:5001`.

### MySQL settings for backend

The backend now stores each prediction in MySQL table `data` with:

- `created_at` (time)
- `entered_value` (level entered by user)
- `predicted_value` (model output)

It will auto-create the `data` table if it does not exist.

Configure in `backend/.env`:

```env
MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_USER=root
MYSQL_PASSWORD=
MYSQL_DATABASE=simple-app
```

You already created the database, so no manual table creation is needed.

## 3) Run React frontend

In another terminal:

```bash
cd frontend
npm install
copy .env.example .env
npm run dev
```

Open the URL shown by Vite (usually `http://localhost:5173`).

## API contracts

Express endpoint:

- `POST /api/predict`
- Request body:

```json
{
  "level": 6.5
}
```

- Response:

```json
{
  "prediction": 123.45,
  "saved": true
}
```
