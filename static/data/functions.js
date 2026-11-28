document.addEventListener('DOMContentLoaded', () => {
    const trigger = document.getElementById('keeps-trigger');
    const panel = document.getElementById('keeps-side-panel');
    const overlay = document.getElementById('side-panel-overlay');
    const closeBtn = document.getElementById('side-panel-close');

    function openPanel() {
        panel.classList.add('active');
        overlay.classList.add('active');
        document.body.classList.add('panel-open');
    }

    function closePanel() {
        panel.classList.remove('active');
        overlay.classList.remove('active');
        document.body.classList.remove('panel-open');
    }

    trigger.addEventListener('click', openPanel);
    closeBtn.addEventListener('click', closePanel);
    overlay.addEventListener('click', closePanel);

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && panel.classList.contains('active')) {
            closePanel();
        }
    });

    panel.querySelectorAll('.side-panel-link').forEach(link => {
        link.addEventListener('click', closePanel);
    });
});

const modal = document.getElementById('image-modal');
const modalImg = document.getElementById('modal-img');

function openModal(src) {
    if (!modal || !modalImg) return;
    modalImg.src = src;
    modal.showModal();
}

function closeModal() {
    if (!modal) return;
    modal.close();
    setTimeout(() => { modalImg.src = ''; }, 300);
}

modal.addEventListener('click', (e) => {
    const rect = modal.getBoundingClientRect();
    if (e.clientX < rect.left || e.clientX > rect.right ||
        e.clientY < rect.top || e.clientY > rect.bottom) {
        closeModal();
    }
});

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.open) {
        closeModal();
    }
});

const infoModal = document.getElementById('info-modal');
const infoImg = document.getElementById('info-modal-img');
const infoTitle = document.getElementById('info-modal-title');
const infoDesc = document.getElementById('info-modal-desc');
const infoPrev = infoModal ? infoModal.querySelector('.modal-prev') : null;
const infoNext = infoModal ? infoModal.querySelector('.modal-next') : null;

let infoGroups = {};
let infoGroupKeys = [];
let currentGroup = '';
let infoIndex = 0;

function collectInfoGroups() {
    infoGroups = {};
    document.querySelectorAll('.champion-card[onclick*="openInfoModal"]').forEach(card => {
        const m = (card.getAttribute('onclick') || '').match(
            /openInfoModal\(\s*'([^']*)'\s*,\s*'([^']*)'\s*,\s*'([^']*)'\s*\)/
        );
        if (!m) return;
        const group = card.closest('.lane-block')?.id || 'default';
        (infoGroups[group] ||= []).push({ img: m[1], title: m[2], desc: m[3], el: card });
    });
    infoGroupKeys = Object.keys(infoGroups);
}

function resolveDescription(desc) {
    return (window.jsonTexts && window.jsonTexts[desc]) ? window.jsonTexts[desc] : desc;
}

function renderInfo() {
    const list = infoGroups[currentGroup] || [];
    const item = list[infoIndex];
    if (!item) return;

    infoImg.src = item.img;
    infoTitle.textContent = item.title;
    infoDesc.innerHTML = resolveDescription(item.desc);

    const onlyOne = list.length <= 1;
    if (infoPrev) infoPrev.disabled = onlyOne;
    if (infoNext) infoNext.disabled = onlyOne;
}

function openInfoModal(imgSrc, title, description) {
    if (!infoModal) return;

    collectInfoGroups();

    let groupKey = '';
    let idx = -1;
    for (const key of infoGroupKeys) {
        const found = infoGroups[key].findIndex(it =>
            it.img === imgSrc && it.title === title && it.desc === description
        );
        if (found !== -1) { groupKey = key; idx = found; break; }
    }

    if (groupKey === '') {
        groupKey = '_manual';
        if (!infoGroups[groupKey]) {
            infoGroups[groupKey] = [];
            infoGroupKeys.push(groupKey);
        }
        infoGroups[groupKey].push({ img: imgSrc, title, desc: description, el: null });
        idx = infoGroups[groupKey].length - 1;
    }

    currentGroup = groupKey;
    infoIndex = idx;
    renderInfo();
    infoModal.showModal();
}

function navigateInfo(delta) {
    const list = infoGroups[currentGroup] || [];
    if (list.length <= 1) return;
    infoIndex = (infoIndex + delta + list.length) % list.length;
    renderInfo();
}

function closeInfoModal() {
    if (!infoModal) return;
    infoModal.close();
    setTimeout(() => {
        infoImg.src = '';
        infoTitle.textContent = '';
        infoDesc.innerHTML = '';
    }, 300);
}

if (infoModal) {
    infoModal.addEventListener('click', (e) => {
        const rect = infoModal.getBoundingClientRect();
        const isInDialog = (rect.top <= e.clientY && e.clientY <= rect.top + rect.height &&
                            rect.left <= e.clientX && e.clientX <= rect.left + rect.width);
        if (!isInDialog) closeInfoModal();
    });

    document.addEventListener('keydown', (e) => {
        if (!infoModal.open) return;
        if (e.key === 'ArrowLeft') navigateInfo(-1);
        if (e.key === 'ArrowRight') navigateInfo(1);
    });

    let touchStartX = 0;
    infoModal.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });
    infoModal.addEventListener('touchend', (e) => {
        const dx = e.changedTouches[0].screenX - touchStartX;
        if (Math.abs(dx) < 50) return;
        navigateInfo(dx > 0 ? -1 : 1);
    }, { passive: true });
}