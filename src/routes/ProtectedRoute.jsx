import { Navigate, useLocation } from "react-router-dom";

/**
 * ProtectedRoute
 * ----------------
 * Melindungi halaman yang butuh autentikasi.
 *
 * Strategy:
 * - Cek token di localStorage
 * - Jika tidak ada → redirect ke /login
 * - Simpan lokasi asal agar bisa redirect balik
 *
 * Future-ready:
 * - Bisa ditambah validasi role
 * - Bisa ditambah refresh-token logic
 */
/**
 * ProtectedRoute (DISABLED)
 * -------------------------
 * Saat ini autentikasi DIMATIKAN.
 * Semua route akan selalu diizinkan.
 *
 * Catatan:
 * - File ini sengaja dipertahankan
 * - Logic auth bisa diaktifkan kembali kapan saja
 */
export default function ProtectedRoute({ children }) {
  return children;
}