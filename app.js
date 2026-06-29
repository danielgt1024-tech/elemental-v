const elementList = document.getElementById('element-list');
const canvas = document.getElementById('canvas');
let activeElement = null;
let offsetX = 0, offsetY = 0;

// Update mouse positions during drag action events
document.addEventListener('mousemove', (e) => {
    if (!activeElement) return;
    const rect = canvas.getBoundingClientRect();
    let x = e.clientX - rect.left - offsetX;
    let y = e.clientY - rect.top - offsetY;
    activeElement.style.left = `${Math.max(0, Math.min(x, rect.width - activeElement.offsetWidth))}px`;
    activeElement.style.top = `${Math.max(0, Math.min(y, rect.height - activeElement.offsetHeight))}px`;
});

// Detect collision when an element is dropped
document.addEventListener('mouseup', () => {
    if (!activeElement) return;
    checkCollisions(activeElement);
    activeElement = null;
});

// Drag and copy items out of the sidebar inventory panel
elementList.addEventListener('mousedown', (e) => {
    const item = e.target.closest('.element');
    if (!item) return;
    const clone = item.cloneNode(true);
    clone.className = 'canvas-element';
    const rect = canvas.getBoundingClientRect();
    clone.style.left = `${e.clientX - rect.left - 40}px`;
    clone.style.top = `${e.clientY - rect.top - 15}px`;
    clone.dataset.id = item.dataset.id;
    clone.dataset.name = item.textContent;
    canvas.appendChild(clone);
    startDrag(clone, e);
});

// Move already spawned canvas objects around
canvas.addEventListener('mousedown', (e) => {
    const item = e.target.closest('.canvas-element');
    if (item) startDrag(item, e);
});

function startDrag(el, e) {
    activeElement = el;
    const rect = el.getBoundingClientRect();
    offsetX = e.clientX - rect.left;
    offsetY = e.clientY - rect.top;
}

function checkCollisions(moved) {
    const targets = canvas.getElementsByClassName('canvas-element');
    const r1 = moved.getBoundingClientRect();
    for (let target of targets) {
        if (target === moved) continue;
        const r2 = target.getBoundingClientRect();
        const col = !(r1.right < r2.left || r1.left > r2.right || r1.bottom < r2.top || r1.top > r2.bottom);
        if (col) {
            alert(`Combining ${moved.dataset.name} + ${target.dataset.name}`);
            moved.remove();
            target.remove();
            break;
        }
    }
}

// Automatically populate structural core items immediately
const base = ['Air', 'Earth', 'Fire', 'Water'];
base.forEach((name, i) => {
    const div = document.createElement('div');
    div.className = 'element';
    div.textContent = name;
    div.dataset.id = i + 1;
    div.dataset.name = name;
    elementList.appendChild(div);
});
