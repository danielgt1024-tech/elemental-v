const elementList = document.getElementById('element-list');
const canvas = document.getElementById('canvas');

// Tracking variables for dragging
let activeElement = null;
let offsetX = 0;
let offsetY = 0;

// Listen for mouse movement across the screen window configuration
document.addEventListener('mousemove', onMouseMove);
document.addEventListener('mouseup', onMouseUp);

// 1. Listen for clicks inside the sidebar to spawn elements onto the canvas
elementList.addEventListener('mousedown', (e) => {
    const clickedItem = e.target.closest('.element');
    if (!clickedItem) return;

    // Create a new clone to put onto the board workspace canvas
    const clone = clickedItem.cloneNode(true);
    clone.classList.add('canvas-element');
    
    // Position it exactly where your mouse clicked
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left - 40; 
    const y = e.clientY - rect.top - 15;
    
    clone.style.left = `${x}px`;
    clone.style.top = `${y}px`;
    
    // Store metadata attributes on the DOM element wrapper
    clone.dataset.id = clickedItem.dataset.id;
    clone.dataset.name = clickedItem.textContent;

    canvas.appendChild(clone);
    startDragging(clone, e);
});

// 2. Listen for clicks directly on the canvas to move existing elements
canvas.addEventListener('mousedown', (e) => {
    const clickedItem = e.target.closest('.canvas-element');
    if (!clickedItem) return;
    startDragging(clickedItem, e);
});

function startDragging(element, event) {
    activeElement = element;
    const rect = element.getBoundingClientRect();
    offsetX = event.clientX - rect.left;
    offsetY = event.clientY - rect.top;
    element.style.cursor = 'grabbing';
}

function onMouseMove(event) {
    if (!activeElement) return;

    const rect = canvas.getBoundingClientRect();
    let x = event.clientX - rect.left - offsetX;
    let y = event.clientY - rect.top - offsetY;

    // Constrain elements within screen margins boundaries safely
    x = Math.max(0, Math.min(x, rect.width - activeElement.offsetWidth));
    y = Math.max(0, Math.min(y, rect.height - activeElement.offsetHeight));

    activeElement.style.left = `${x}px`;
    activeElement.style.top = `${y}px`;
}

function onMouseUp() {
    if (!activeElement) return;
    activeElement.style.cursor = 'move';
    
    // Check if it collided with another element to combine them
    checkCollisions(activeElement);
    activeElement = null;
}

function checkCollisions(movedElement) {
    const targets = canvas.getElementsByClassName('canvas-element');
    const r1 = movedElement.getBoundingClientRect();

    for (let target of targets) {
        if (target === movedElement) continue;

        const r2 = target.getBoundingClientRect();
        
        // Basic rectangle collision overlap logic bounding box bounds
        const isColliding = !(r1.right < r2.left || 
                             r1.left > r2.right || 
                             r1.bottom < r2.top || 
                             r1.top > r2.bottom);

        if (isColliding) {
            console.log(`Merged: ${movedElement.dataset.name} + ${target.dataset.name}`);
            
            // Clean up old canvas instances out of workspace view context 
            movedElement.remove();
            target.remove();
            
            // TODO: Call backend combination route handler function right here!
            break;
        }
    }
}

