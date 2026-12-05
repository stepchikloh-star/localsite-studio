if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.remove('pending');
        observer.unobserve(entry.target);
      }
    }
  }, { threshold: 0.12 });

  for (const section of document.querySelectorAll('.reveal')) {
    if (section.getBoundingClientRect().top >= innerHeight) {
      section.classList.add('pending');
      observer.observe(section);
    }
  }
}
