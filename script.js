const messages = {
  miss: { title: "When you miss me ♡", text: `I wish I could make the distance disappear for a little while. Until we get that moment together, I hope this reminds you that you are thought of, appreciated, and cared for. Sending you the warmest hug I can from here.` },
  tired: { title: "When you're tired ☾", text: `Please give yourself permission to rest, Mmy. You do not have to finish everything today, and you do not have to be strong every minute. Get some water, take a breath, and be kind to yourself. You deserve that.` },
  sad: { title: "When it's a hard day ✿", text: `I'm sorry today feels heavy. You do not need to pretend that everything is okay. Take things one step at a time. I hope tomorrow feels a little lighter, and I hope you never forget that you deserve patience and gentleness.` },
  smile: { title: 'A reason to smile ☀', text: `Here's your reminder that you are lovely just as you are. I hope something small makes you smile today—a favorite song, a good meal, a little sunshine, or this tiny corner of the internet made just for you.` },
  surprise: { title: 'A little sunflower for you 🌻', text: `If I could send a little sunshine through the screen, I would send all of it your way. Thank you for being you, Mmy. Keep this little flower as a reminder that someone is quietly cheering you on. 💜` }
};

const modal = document.getElementById('messageModal');
const modalTitle = document.getElementById('modalTitle');
const modalMessage = document.getElementById('modalMessage');
function openMessage(key) {
  const item = messages[key];
  if (!item) return;
  modalTitle.textContent = item.title;
  modalMessage.textContent = item.text;
  modal.classList.add('is-open');
  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}
function closeModal(element) {
  element.classList.remove('is-open');
  element.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

document.querySelectorAll('.open-card').forEach(button => {
  button.addEventListener('click', () => openMessage(button.dataset.letter));
});
document.getElementById('surpriseButton').addEventListener('click', () => openMessage('surprise'));
document.querySelectorAll('[data-close]').forEach(button => {
  button.addEventListener('click', () => closeModal(button.closest('.modal')));
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') document.querySelectorAll('.modal.is-open').forEach(closeModal);
});

document.getElementById('editLetter').addEventListener('click', () => {
  const editModal = document.getElementById('letterEditModal');
  editModal.classList.add('is-open');
  editModal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
});

const menuToggle = document.getElementById('menuToggle');
const siteNav = document.getElementById('siteNav');
menuToggle.addEventListener('click', () => {
  const isOpen = siteNav.classList.toggle('is-open');
  menuToggle.setAttribute('aria-expanded', String(isOpen));
});
siteNav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  siteNav.classList.remove('is-open');
  menuToggle.setAttribute('aria-expanded', 'false');
}));

// Photo uploads are previewed and kept in this browser using localStorage.
const photoInput = document.getElementById('photoInput');
const photoGrid = document.getElementById('photoGrid');
const STORAGE_KEY = 'mmy-sunflower-photos-v1';
let savedPhotos = [];
try { savedPhotos = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); } catch { savedPhotos = []; }
function renderPhotos() {
  photoGrid.querySelectorAll('.photo-tile').forEach(tile => tile.remove());
  savedPhotos.forEach((src, index) => {
    const tile = document.createElement('div');
    tile.className = 'photo-tile';
    const img = document.createElement('img');
    img.src = src;
    img.alt = `Memory ${index + 1}`;
    const remove = document.createElement('button');
    remove.className = 'remove-photo';
    remove.type = 'button';
    remove.textContent = '×';
    remove.setAttribute('aria-label', `Remove photo ${index + 1}`);
    remove.addEventListener('click', () => {
      savedPhotos.splice(index, 1);
      persistPhotos();
      renderPhotos();
    });
    tile.append(img, remove);
    photoGrid.appendChild(tile);
  });
}
function persistPhotos() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(savedPhotos)); }
  catch { alert('Your browser storage is full. Try adding fewer or smaller photos.'); }
}
photoInput.addEventListener('change', event => {
  const files = Array.from(event.target.files || []).filter(file => file.type.startsWith('image/'));
  files.forEach(file => {
    if (file.size > 2 * 1024 * 1024) {
      alert(`${file.name} is larger than 2 MB. Please choose a smaller photo.`);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      savedPhotos.push(reader.result);
      persistPhotos();
      renderPhotos();
    };
    reader.readAsDataURL(file);
  });
  photoInput.value = '';
});
renderPhotos();
