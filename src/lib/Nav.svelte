<script>
  import Menu from '$lib/Menu.svelte';
  import LangSwitch from '$lib/LangSwitch.svelte';
</script>

<header>
  <nav class="shell">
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

  nav {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 16px;
    padding-block: 20px;
  }

  .menu {
    display: none;
  }

  @media (min-width: 1024px) {
    nav {
      justify-content: space-between;
    }

    .menu {
      display: block;
    }
  }
</style>
