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

// Shared photo gallery: photos are saved in Vercel Blob storage,
// so everyone who opens the website sees them.
const photoInput = document.getElementById('photoInput');
const photoGrid = document.getElementById('photoGrid');
const photoStatus = document.getElementById('photoStatus');
const uploadLabel = document.querySelector('.photo-upload');
const MAX_CHOSEN_SIZE = 25 * 1024 * 1024;  // biggest file a visitor may pick
const MAX_UPLOAD_SIZE = 4 * 1024 * 1024;   // biggest file the server accepts
const MAX_PHOTO_SIDE = 2000;               // photos are shrunk to this size before upload
const ALLOWED_PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];

function showPhotoStatus(text, isError = false) {
  photoStatus.textContent = text;
  photoStatus.classList.toggle('is-error', isError);
}

function renderPhotos(photos) {
  photoGrid.querySelectorAll('.photo-tile').forEach(tile => tile.remove());
  photos.forEach((src, index) => {
    const tile = document.createElement('div');
    tile.className = 'photo-tile';
    const img = document.createElement('img');
    img.src = src;
    img.alt = `Memory ${index + 1}`;
    img.loading = 'lazy';
    tile.append(img);
    photoGrid.appendChild(tile);
  });
  photoGrid.classList.toggle('has-photos', photos.length > 0);
}

async function loadPhotos() {
  try {
    const res = await fetch('/api/photos', { cache: 'no-store' });
    if (!res.ok) throw new Error();
    const data = await res.json();
    renderPhotos(data.photos);
  } catch {
    showPhotoStatus('The photos could not be loaded right now. Please refresh the page.', true);
  }
}

// Shrink a photo into a JPEG of at most MAX_PHOTO_SIDE pixels.
// GIFs are kept as they are so animations still move.
async function preparePhoto(file) {
  if (file.type === 'image/gif') {
    if (file.size > MAX_UPLOAD_SIZE) throw new Error(`${file.name} is a GIF larger than 4 MB.`);
    return file;
  }
  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error(`${file.name} could not be read as a photo.`);
  }
  const scale = Math.min(1, MAX_PHOTO_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff'; // see-through parts of PNGs become white
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  for (const quality of [0.85, 0.7, 0.55]) {
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', quality));
    if (blob && blob.size <= MAX_UPLOAD_SIZE) return blob;
  }
  throw new Error(`${file.name} is too large, even after shrinking.`);
}

async function uploadPhoto(blob) {
  const res = await fetch('/api/photos', {
    method: 'POST',
    headers: { 'Content-Type': blob.type },
    body: blob
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'The upload did not work. Please try again.');
  return data.photos;
}

photoInput.addEventListener('change', async event => {
  const chosen = Array.from(event.target.files || []);
  photoInput.value = '';
  if (chosen.length === 0) return;

  const files = chosen.filter(file => ALLOWED_PHOTO_TYPES.includes(file.type) && file.size <= MAX_CHOSEN_SIZE);
  const problems = [];
  if (files.length < chosen.length) {
    problems.push(`${chosen.length - files.length} file(s) skipped: only JPG, PNG, GIF or WEBP photos up to 25 MB.`);
  }

  uploadLabel.classList.add('is-busy');
  let added = 0;
  for (const [index, file] of files.entries()) {
    showPhotoStatus(files.length === 1 ? 'Adding your photo…' : `Adding photo ${index + 1} of ${files.length}…`);
    try {
      const prepared = await preparePhoto(file);
      renderPhotos(await uploadPhoto(prepared));
      added++;
    } catch (error) {
      problems.push(error.message);
      if (/gallery is full/i.test(error.message)) break;
    }
  }
  uploadLabel.classList.remove('is-busy');

  if (added && !problems.length) {
    showPhotoStatus(added === 1 ? 'Added! Everyone who visits can see it now ♡' : `Added ${added} photos! Everyone who visits can see them now ♡`);
  } else if (added) {
    showPhotoStatus(`Added ${added} photo(s). ${problems.join(' ')}`, true);
  } else {
    showPhotoStatus(problems.join(' ') || 'Nothing was added.', true);
  }
});

loadPhotos();
