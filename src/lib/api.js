import axios from "axios";

/*
|--------------------------------------------------------------------------
| Axios Instance
|--------------------------------------------------------------------------
| - Auth menggunakan COOKIE (httpOnly)
| - Tidak pakai Authorization header
| - Tidak pakai localStorage token
| - Cookie dikirim otomatis oleh browser
|--------------------------------------------------------------------------
*/

const api = axios.create({
  baseURL: "http://localhost:3001/api",
  withCredentials: true, // ⬅️ WAJIB agar cookie ikut terkirim
});

export default api;
