document.addEventListener('DOMContentLoaded', () => {
  const etapes = document.querySelectorAll('.etape');
  if (!etapes.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        } else if (entry.boundingClientRect.top > 0) {
          entry.target.classList.remove('visible');
        }
      });
    },
    {
      threshold: 0.25,
      rootMargin: '0px 0px -60px 0px'
    }
  );

  etapes.forEach((etape) => observer.observe(etape));
});

document.addEventListener('DOMContentLoaded', () => {
  const elementsAnimes = document.querySelectorAll('.etape, .galerie-carte');
  if (!elementsAnimes.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        } else if (entry.boundingClientRect.top > 0) {
          entry.target.classList.remove('visible');
        }
      });
    },
    {
      threshold: 0.25,
      rootMargin: '0px 0px -60px 0px'
    }
  );

  elementsAnimes.forEach((el) => observer.observe(el));
});