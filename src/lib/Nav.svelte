<script>
  import Menu from '#lib/Menu.svelte';
  import LangSwitch from '#lib/LangSwitch.svelte';
</script>

<header>
  <nav>
    <div class="menu"><Menu /></div>
    <LangSwitch />
  </nav>
</header>

<style>
  header {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    z-index: 100;
  }

  /* full width: the links at the left edge (wide screens only), the language at
     the right */
  nav {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 16px;
    padding: 12px;
  }

  .menu {
    display: none;
  }

  @media (min-width: 1024px) {
    nav {
      justify-content: space-between;
      padding: 20px clamp(16px, 3vw, 40px);
    }

    .menu {
      display: block;
    }
  }
</style>
