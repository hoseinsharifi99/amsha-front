# Running Persian Site for Development

This guide explains how to run the application in Persian (Farsi) mode for local development.

## Quick Start

### Step 1: Start the Backend

The same backend handles both Persian and English. In the `control-plane` directory, run:

```bash
cd control-plane
make run
```

Or directly:

```bash
cd control-plane
uv run python manage.py runserver
```

This will start the Django backend on **port 8000** (same for both languages).

### Step 2: Start the Frontend

In the `front-end` directory, run:

```bash
cd front-end
npm run dev
```

This will start the Vite dev server on **port 5173**.

### Step 3: Enable Persian Mode in Browser

The frontend automatically defaults to Persian mode on localhost. If you need to explicitly set it:

1. Open your browser's Developer Console (F12)
2. Run this command:
   ```javascript
   localStorage.setItem("domain", "replio.ir");
   ```
3. Refresh the page

The frontend will now:

- Use RTL (right-to-left) layout
- Connect to the backend on port 8000
- Send `X-Domain: replio.ir` header to the backend
- Backend will automatically respond in Persian language

## How It Works

### Backend (Django)

- The **same backend instance** handles both Persian and English
- The `DomainLanguageMiddleware` detects the language from:
  1. The `X-Domain` header sent by the frontend (for API requests)
  2. The hostname (for direct browser access)
  3. The `FORCE_PERSIAN_MODE` setting (optional, for testing)
- When `X-Domain: replio.ir` is received, the backend activates Persian language (`fa`)
- When `X-Domain: socialconverse.com` is received, the backend activates English (`en`)
- All responses are returned in the appropriate language

### Frontend (React)

- The API client checks `localStorage.getItem('domain')` or hostname to determine domain
- Defaults to `'replio.ir'` (Persian) for localhost development
- The `App.jsx` component sets RTL direction for Ant Design components when Persian
- All API requests include the `X-Domain` header (either `replio.ir` or `socialconverse.com`)
- The backend automatically responds in the correct language based on this header

## Switching Between English and Persian

### To Switch to Persian:

1. Set in browser console: `localStorage.setItem('domain', 'replio.ir')`
2. Refresh the page
3. The backend will automatically respond in Persian

### To Switch to English:

1. Set in browser console: `localStorage.setItem('domain', 'socialconverse.com')`
2. Refresh the page
3. The backend will automatically respond in English

**Note**: Only one backend instance is needed - it handles both languages automatically!

## Access Points

- **Frontend**: http://localhost:5173
- **Backend**: http://localhost:8000 (handles both Persian and English)
- **API Base**: http://localhost:8000/api/v1

## Troubleshooting

### Frontend not showing Persian?

1. Check that `localStorage.getItem('domain')` returns `'replio.ir'`
2. Verify the `X-Domain` header is being sent (check Network tab in browser DevTools)
3. Check backend logs to see which language is being activated
4. Refresh the page after changing the domain setting

### RTL not working?

1. Make sure `localStorage.getItem('domain')` is set to `'replio.ir'`
2. Check that Ant Design ConfigProvider has `direction="rtl"`
3. Verify the page has been refreshed after changing the domain

### Backend not responding in Persian?

1. Verify the `X-Domain: replio.ir` header is being sent in API requests
2. Check backend logs - you should see language activation messages
3. Verify the middleware is processing the header correctly
4. Check that Persian translations exist in the `locale/fa/` directory

## Environment Variables

You can also use environment variables to configure the API URL:

```bash
# In front-end directory, create .env file
VITE_API_BASE_URL=http://localhost:8001/api/v1
```

This will override the automatic port detection.
