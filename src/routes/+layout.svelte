<script>
  import { page } from '$app/stores';
</script>

<div class="app">
  <aside class="sidebar">
    <h2>Mental Health</h2>

    <nav>
      <a href="/" class:active={$page.url.pathname === '/'}>
        📊 Dashboard
      </a>

      <a href="/model" class:active={$page.url.pathname.startsWith('/model')}>
        🤖 Model
      </a>
    </nav>
  </aside>

  <main class="content">
    <slot />
  </main>
</div>

<style>
  .app {
    display: flex;
    min-height: 100vh;
  }

  .sidebar {
    width: 220px;
    background: #0f172a;
    color: white;
    padding: 20px;
  }

  .sidebar h2 {
    margin-bottom: 24px;
    font-size: 18px;
  }

  nav {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  nav a {
    color: #cbd5f5;
    text-decoration: none;
    padding: 10px 12px;
    border-radius: 8px;
    transition: 0.2s;
  }

  nav a:hover {
    background: #1e293b;
    color: white;
  }

  nav a.active {
    background: #2563eb;
    color: white;
    font-weight: 600;
  }

  .content {
    flex: 1;
    padding: 24px;
    background: #f8fafc;
  }
</style>
