/**
 * Global Support - Main JavaScript
 * Handles hero slider interactions and interactive UI enhancements.
 */

document.addEventListener('DOMContentLoaded', () => {
  // Hero Slider
  const heroSlider = document.querySelector('.hero__slider');
  const heroTrack = document.querySelector('.hero__track');
  const heroButtons = document.querySelectorAll('.hero__dots button');

  if (heroSlider && heroTrack && heroButtons.length > 0) {
    heroButtons.forEach((button) => {
      button.addEventListener('click', () => {
        const slideIndex = Number(button.dataset.slide);

        heroSlider.classList.add('is-manual');
        heroTrack.style.transform = `translateX(-${slideIndex * 33.3333}%)`;

        heroButtons.forEach((item) => item.classList.remove('is-active'));
        button.classList.add('is-active');
      });
    });
  }
});
