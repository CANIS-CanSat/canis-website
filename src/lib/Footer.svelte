<script>
  import { t } from '#lib/i18n.svelte.js';
</script>

<footer class="footer">
  <p>
    <span>&copy; {new Date().getFullYear()} CANIS Team</span>
    <a class="faint" href="https://miszori.dev/privacy">
      {t('footerPrivacy')}
    </a>
    <a class="faint" href="https://miszori.dev/security/">
      {t('footerSecurity')}
    </a>
  </p>
</footer>

<style>
  .footer {
    position: relative;
    z-index: 1;
    padding: clamp(72px, 12vh, 140px) 20px 32px;
    text-align: center;
    font-size: 14px;
  }

  p {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    align-items: baseline;
    gap: 4px 18px;
    margin: 0;
  }

  /* dimmer than the text, still 4.5:1 against the background */
  .faint {
    font-size: 12px;
    opacity: 0.78;
    transition: opacity 0.3s;
    /* a 44px tall tap area around the small text, without moving it */
    display: inline-block;
    padding: 12px 6px;
    margin: -12px -6px;
  }

  .faint:hover,
  .faint:focus-visible {
    opacity: 1;
  }
</style>
