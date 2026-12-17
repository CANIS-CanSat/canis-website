<script>
  import '../app.css';
  import { onMount } from 'svelte';

  let canvas;
  let ctx;
  const stars = [];
  const starCount = 150;

  function random(min, max) {
    return Math.random() * (max - min) + min;
  }

  function createStar() {
    return {
      x: random(0, canvas.width),
      y: random(0, canvas.height),
      radius: random(1, 2),
      opacity: random(0.3, 1),
      speed: random(0.1, 0.15),
      twinkleDirection: random(-0.002, 0.002),
    };
  }

  function drawStar(star) {
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2, false);
    ctx.fillStyle = `rgba(255, 255, 255, ${star.opacity})`;
    ctx.fill();
  }

  function animateStars() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    stars.forEach((star) => {
      star.opacity += star.twinkleDirection;
      if (star.opacity <= 0.3 || star.opacity >= 1) {
        star.twinkleDirection *= -1;
      }

      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;
      let dx = star.x - centerX;
      let dy = star.y - centerY;
      let dist = Math.sqrt(dx * dx + dy * dy);
      star.x += (dx / dist) * star.speed;
      star.y += (dy / dist) * star.speed;

      if (
        canvas.width < star.x ||
        star.x < 0 ||
        canvas.height < star.y ||
        star.y < 0
      ) {
        const angle = random(0, 2 * Math.PI);
        const distance = random(10, Math.min(centerX, centerY));
        star.x = centerX + Math.cos(angle) * distance;
        star.y = centerY + Math.sin(angle) * distance;
      }

      drawStar(star);
    });

    requestAnimationFrame(animateStars);
  }

  onMount(() => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    ctx = canvas.getContext('2d');

    for (let i = 0; i < starCount; i++) {
      stars.push(createStar());
    }

    animateStars();

    window.addEventListener('resize', () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      stars.length = 0;
      for (let i = 0; i < starCount; i++) {
        stars.push(createStar());
      }
    });
  });
</script>

<canvas bind:this={canvas} class="absolute top-0 left-0 z-[0]" />
