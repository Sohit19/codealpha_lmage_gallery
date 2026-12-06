const gallery = document.getElementById("gallery");
const categories = document.getElementById("categories");
const prevBtn = document.getElementById("prev-btn");
const nextBtn = document.getElementById("next-btn");
const pageNum = document.getElementById("page-num");

const lightbox = document.getElementById("lightbox");
const lbImg = document.getElementById("lb-img");
const lbAuthor = document.getElementById("lb-author");
const lbCount = document.getElementById("lb-count");
const closeBtn = document.getElementById("close-btn");
const lbPrev = document.getElementById("lb-prev");
const lbNext = document.getElementById("lb-next");

const LIMIT = 10;
const pageOffset = {
  all: 0,
  nature: 10,
  architecture: 20,
  urban: 30,
  minimal: 40,
};

let page = 1;
let category = "all";
let images = [];
let currentIndex = 0;

async function fetchImages() {
  const apiPage = (pageOffset[category] || 0) + page;
  gallery.innerHTML = '<p class="message">Loading images...</p>';
  pageNum.textContent = `Page ${page}`;
  prevBtn.disabled = page === 1;

  try {
    const res = await fetch(`https://picsum.photos/v2/list?page=${apiPage}&limit=${LIMIT}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    images = await res.json();
    showImages();
  } catch (err) {
    console.error(err);
    images = [];
    gallery.innerHTML = `
      <div class="message">
        <p>Could not load images (${err.message}).</p>
        <button id="retry-btn" class="page-btn retry-btn">Try Again</button>
      </div>
    `;
    document.getElementById("retry-btn").addEventListener("click", fetchImages);
    nextBtn.disabled = true;
  }
}

function showImages() {
  gallery.innerHTML = "";

  if (images.length === 0) {
    gallery.innerHTML = '<p class="message">No images found.</p>';
    nextBtn.disabled = true;
    return;
  }

  images.forEach((item, index) => {
    const card = document.createElement("div");
    card.className = "card";

    const imgBox = document.createElement("div");
    imgBox.className = "img-box";

    const img = document.createElement("img");
    img.src = `https://picsum.photos/id/${item.id}/600/400`;
    img.alt = item.author;
    img.loading = "lazy";
    img.onerror = () => {
      img.onerror = null;
      img.src = item.download_url;
    };

    const info = document.createElement("div");
    info.className = "card-info";

    const author = document.createElement("p");
    author.className = "author";
    author.textContent = item.author;

    const num = document.createElement("span");
    num.className = "img-num";
    num.textContent = `${index + 1}/${images.length}`;

    imgBox.appendChild(img);
    info.append(author, num);
    card.append(imgBox, info);

    card.addEventListener("click", () => openLightbox(index));
    gallery.appendChild(card);
  });

  nextBtn.disabled = images.length < LIMIT;
}

function openLightbox(index) {
  currentIndex = index;
  updateLightbox();
  lightbox.classList.add("open");
}

function closeLightbox() {
  lightbox.classList.remove("open");
}

function updateLightbox() {
  const item = images[currentIndex];
  if (!item) return;

  lbImg.src = item.download_url;
  lbImg.alt = item.author;
  lbAuthor.textContent = item.author;
  lbCount.textContent = `${currentIndex + 1} / ${images.length}`;
}

function nextImage() {
  currentIndex = (currentIndex + 1) % images.length;
  updateLightbox();
}

function prevImage() {
  currentIndex = (currentIndex - 1 + images.length) % images.length;
  updateLightbox();
}

categories.addEventListener("click", (e) => {
  if (!e.target.classList.contains("cat-btn")) return;

  const activeBtn = document.querySelector(".cat-btn.active");
  if (activeBtn) activeBtn.classList.remove("active");
  e.target.classList.add("active");

  category = e.target.dataset.category;
  page = 1;
  fetchImages();
});

prevBtn.addEventListener("click", () => {
  if (page > 1) {
    page--;
    fetchImages();
  }
});

nextBtn.addEventListener("click", () => {
  page++;
  fetchImages();
});

closeBtn.addEventListener("click", closeLightbox);
lbNext.addEventListener("click", nextImage);
lbPrev.addEventListener("click", prevImage);

lightbox.addEventListener("click", (e) => {
  if (e.target === lightbox) closeLightbox();
});

document.addEventListener("keydown", (e) => {
  if (!lightbox.classList.contains("open")) return;
  if (e.key === "Escape") closeLightbox();
  if (e.key === "ArrowRight") nextImage();
  if (e.key === "ArrowLeft") prevImage();
});

fetchImages();
