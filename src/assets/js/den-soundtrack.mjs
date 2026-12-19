const player = document.querySelector('[data-den-soundtrack]');

if (player && 'IntersectionObserver' in window) {
  player.hidden = false;
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting || entry.intersectionRatio <= 0.5) return;
    player.src = 'https://www.youtube-nocookie.com/embed/MZDaDG9LVzU?autoplay=1&playsinline=1';
    observer.disconnect();
  }, { threshold: 0.51 });
  observer.observe(player);
}
