# ExpenseIQ AI — Supabase Auth setup (do this once)

Project ref: `kkamxkbozembtharqdkc`  
Dashboard: https://supabase.com/dashboard/project/kkamxkbozembtharqdkc/auth/url-configuration

Live web app: https://expenseiq-ai-three.vercel.app  
Local web app: http://localhost:3000

---

## 1) Site URL + Redirect URLs

1. Open Supabase → **Authentication** → **URL Configuration**
2. Set **Site URL** to:

```
https://expenseiq-ai-three.vercel.app
```

3. Under **Redirect URLs**, add ALL of these (one per line):

```
https://expenseiq-ai-three.vercel.app/auth/callback
http://localhost:3000/auth/callback
http://127.0.0.1:3000/auth/callback
```

Also keep **Site URL** as the live app. Password reset emails use `/auth/callback?next=/update-password`.

4. Click **Save**

---

## 2) Email provider + Confirm email

1. Supabase → **Authentication** → **Providers** → **Email**
2. Enable **Email** (required for login/signup)
3. Still under **Authentication** → **Providers**, open **User Signups**
4. Turn **OFF** “Confirm email” (recommended for demo — free SMTP often fails)
5. Save

---

## 3) Quick test

| Step | Local | Live |
|------|-------|------|
| Open | http://localhost:3000/signup | https://expenseiq-ai-three.vercel.app/signup |
| Create account | use a real email + password | same |
| Login | /login | /login |
| Forgot password | /forgot-password | /forgot-password |
| Expect | land on `/dashboard` | land on `/dashboard` |

If login fails with “Email not confirmed”, Confirm email is still ON — turn it OFF under **Providers → User Signups**.

---

## 4) Why this matters

Without the Vercel redirect URL, production signup/login callbacks fail.  
Without localhost redirect, local email links fail.  
Site URL should be the production domain for live demos.
