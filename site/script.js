"use strict";

const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#primary-nav");
const mobileViewport = window.matchMedia("(max-width: 760px)");

if (menuToggle && navigation) {
  function setMenuOpen(open) {
    menuToggle.setAttribute("aria-expanded", String(open));
    navigation.hidden = mobileViewport.matches && !open;
    menuToggle.querySelector(".menu-label").textContent = open ? "Close" : "Menu";
  }

  function syncNavigation() {
    menuToggle.hidden = !mobileViewport.matches;
    setMenuOpen(false);
  }

  menuToggle.addEventListener("click", () => {
    setMenuOpen(menuToggle.getAttribute("aria-expanded") !== "true");
  });

  navigation.addEventListener("click", (event) => {
    if (event.target.closest("a") && mobileViewport.matches) {
      setMenuOpen(false);
      menuToggle.focus({ preventScroll: true });
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
      setMenuOpen(false);
      menuToggle.focus();
    }
  });

  mobileViewport.addEventListener("change", syncNavigation);
  syncNavigation();
}

const year = document.querySelector("#year");
if (year) year.textContent = String(new Date().getFullYear());

const aboutSection = document.querySelector("#about");
const photoCarousel = document.querySelector(".photo-carousel");

if (aboutSection && photoCarousel) {
  const frame = photoCarousel.querySelector(".photo-carousel-frame");
  const controls = photoCarousel.querySelector(".photo-carousel-controls");
  const count = photoCarousel.querySelector(".photo-count");
  const photos = Array.from(frame.querySelectorAll("img"));
  let availablePhotos = [];
  let currentPhoto = 0;
  let touchStart = null;

  function showPhoto(index) {
    if (!availablePhotos.length) return;
    currentPhoto = (index + availablePhotos.length) % availablePhotos.length;
    availablePhotos.forEach((photo, position) => {
      photo.hidden = position !== currentPhoto;
    });
    count.textContent = `Photo ${currentPhoto + 1} of ${availablePhotos.length}`;
  }

  const photoLoads = photos.map((photo) => new Promise((resolve) => {
    photo.addEventListener("load", () => resolve(photo), { once: true });
    photo.addEventListener("error", () => resolve(null), { once: true });
    photo.src = photo.dataset.src;
  }));

  Promise.all(photoLoads).then((loadedPhotos) => {
    availablePhotos = loadedPhotos.filter((photo) => photo && photo.naturalWidth > 0);
    if (!availablePhotos.length) return;

    showPhoto(0);
    photoCarousel.hidden = false;
    controls.hidden = availablePhotos.length < 2;
  });

  photoCarousel.querySelector(".photo-previous").addEventListener("click", () => showPhoto(currentPhoto - 1));
  photoCarousel.querySelector(".photo-next").addEventListener("click", () => showPhoto(currentPhoto + 1));

  frame.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "touch") touchStart = { x: event.clientX, y: event.clientY };
  });
  frame.addEventListener("pointerup", (event) => {
    if (!touchStart || event.pointerType !== "touch") return;
    const dx = event.clientX - touchStart.x;
    const dy = event.clientY - touchStart.y;
    touchStart = null;
    if (Math.abs(dx) >= 50 && Math.abs(dx) > Math.abs(dy)) {
      showPhoto(currentPhoto + (dx < 0 ? 1 : -1));
    }
  });
  frame.addEventListener("pointercancel", () => { touchStart = null; });

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      if (!entries[0].isIntersecting) showPhoto(0);
    });
    observer.observe(aboutSection);
  }

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", () => showPhoto(0));
  });
}
