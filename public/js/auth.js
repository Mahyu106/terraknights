/* ============================================================
   auth.js
   -------------------------------------------------------------
   Tidak memaksa login. Kalau belum login, tampilkan tombol
   LOGIN & DAFTAR di header. Kalau sudah login, tampilkan nama
   user + role + link AKUN SAYA + tombol LOGOUT, dan sembunyikan
   link admin dari yang bukan admin.
============================================================ */

async function initAuthHeader() {
  const header = document.querySelector('header');

  try {
    const res = await fetch('/api/session');
    const data = await res.json();

    if (!header) return data;

    if (data.loggedIn) {
      const userBox = document.createElement('div');
      userBox.className = 'user-box';
      userBox.innerHTML = `
        <span class="user-box-name">${data.username} <b>(${data.role === 'admin' ? 'ADMIN' : 'VIEWER'})</b></span>
        <a href="account.html" class="secondary-btn">AKUN SAYA</a>
        <button id="logoutBtn" class="secondary-btn">LOGOUT</button>
      `;
      header.appendChild(userBox);

      document.getElementById('logoutBtn').addEventListener('click', async () => {
        await fetch('/api/logout', { method: 'POST' });
        window.location.reload();
      });

      if (data.role !== 'admin') {
        document.querySelectorAll('a[href="admin.html"], #goAdminBtn').forEach(el => el.remove());
      }
    } else {
      document.querySelectorAll('a[href="admin.html"], #goAdminBtn').forEach(el => el.remove());

      const authBox = document.createElement('div');
      authBox.className = 'user-box';
      authBox.innerHTML = `
        <a href="login.html" class="secondary-btn">LOGIN</a>
        <a href="register.html" class="rhodes-btn">DAFTAR</a>
      `;
      header.appendChild(authBox);
    }

    return data;
  } catch (err) {
    console.error('Gagal cek sesi login:', err);
    return { loggedIn: false };
  }
}

/* Simpan tinggi header aktual ke CSS variable --header-h,
   supaya panel & elemen fixed lain tidak tertutup header yang bisa wrap. */
function initHeaderHeightVar() {
  const header = document.querySelector('header');
  if (!header) return;

  const update = () => {
    const h = Math.ceil(header.getBoundingClientRect().height);
    document.documentElement.style.setProperty('--header-h', h + 'px');
  };

  update();

  if (window.ResizeObserver) {
    new ResizeObserver(update).observe(header);
  } else {
    window.addEventListener('resize', update);
  }
  window.addEventListener('load', update);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(update).catch(() => {});
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initHeaderHeightVar);
} else {
  initHeaderHeightVar();
}
