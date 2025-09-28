// --- ZOOM DEL PLANO ---
// ...existing code...
document.getElementById('login-form').addEventListener('submit', function(event) {
    event.preventDefault();
    document.getElementById('login-screen').classList.remove('active');
    document.getElementById('levels-screen').classList.add('active');
});

// --- 1. DEFINICIÓN DE OBJETOS CON TAMAÑO ---
const inventoryItems = {
    cubo: {
        name: "Cubo",
        description: "Cubo estándar. Ocupa 4 cuadraditos.",
        cost: 0,
        className: 'cubo',
        size: { width: 100, height: 100 } // 4 cuadraditos de 50x50
    }
};

// --- 2. VARIABLES GLOBALES DE JUEGO ---
const constructionTitleElement = document.getElementById('construction-title');
const objectInfoPanel = document.getElementById('object-info');
const isometricPlane = document.getElementById('isometric-plane');
const habitatArea = document.getElementById('habitat-area');

// Cursor visual
let cursorVisual = null;
function updateCursorVisual(mode) {
    if (cursorVisual) cursorVisual.remove();
    cursorVisual = document.createElement('div');
    if (mode === 'view') {
        cursorVisual.className = 'cursor-cube';
    } else if (mode === 'edit') {
        cursorVisual.className = 'cursor-square';
    } else {
        return;
    }
    isometricPlane.appendChild(cursorVisual);
}

let draggedObject = null;
let offset = { x: 0, y: 0 }; 
let isCameraDragging = false;

// Variables para el giro de cámara
let cameraRotation = 45; // Ángulo inicial
let cameraPitch = 55;   // Inclinación inicial, ahora variable
let lastMouseX = 0; // Almacena la última posición del ratón X para calcular el giro

// Inicializar la rotación del plano
isometricPlane.style.transform = `rotateX(${cameraPitch}deg) rotateZ(${cameraRotation}deg)`;


// --- 3. LÓGICA DE NAVEGACIÓN Y UI ---
// Botón único para agregar cubo
const addCubeBtn = document.getElementById('add-cube-btn');
if (addCubeBtn) {
    addCubeBtn.addEventListener('click', () => addObjectToHabitat('cubo'));
}

// Vista superior cuadrada (modo edición)
let mode = 'normal'; // 'normal', 'view', 'edit'
const viewModeBtn = document.getElementById('view-mode-btn');
const editModeBtn = document.getElementById('edit-mode-btn');

viewModeBtn.addEventListener('click', () => {
    mode = 'view';
    isometricPlane.style.transform = `rotateX(${cameraPitch}deg) rotateZ(${cameraRotation}deg)`;
    viewModeBtn.textContent = 'Vista (activo)';
    editModeBtn.textContent = 'Editar';
});

editModeBtn.addEventListener('click', () => {
    mode = 'edit';
    isometricPlane.style.transform = 'none';
    editModeBtn.textContent = 'Editar (activo)';
    viewModeBtn.textContent = 'Vista';
});

function goToConstruction(levelId) {
    let title = "";
    if (levelId === 'tierra-marte') {
        title = "Construcción en Simulación Inicial (Tierra-Marte)";
    } else if (levelId === 'marte-base') {
        title = "Construcción en Marte: Base Principal";
    } else if (levelId === 'espacio-central') {
        title = "Expansión en el Espacio Central";
    }
    
    constructionTitleElement.textContent = title;

    document.getElementById('levels-screen').classList.remove('active');
    document.getElementById('construction-screen').classList.add('active');
    
    // Eliminar todos los objetos del plano
    isometricPlane.innerHTML = '';
    const planeWidth = isometricPlane.offsetWidth;
    const planeHeight = isometricPlane.offsetHeight;
    const cellSize = 50;
    for (let y = 0; y < planeHeight; y += cellSize) {
        for (let x = 0; x < planeWidth; x += cellSize) {
            const cell = document.createElement('div');
            cell.className = 'grid-cell';
            cell.style.left = `${x}px`;
            cell.style.top = `${y}px`;
            cell.setAttribute('data-x', x);
            cell.setAttribute('data-y', y);
            // Dibujar 4 sub-cuadritos dentro de cada celda grande
            for (let sy = 0; sy < cellSize; sy += cellSize/2) {
                for (let sx = 0; sx < cellSize; sx += cellSize/2) {
                    const subCell = document.createElement('div');
                    subCell.className = 'sub-cell';
                    subCell.style.left = `${sx}px`;
                    subCell.style.top = `${sy}px`;
                    cell.appendChild(subCell);
                }
            }
            isometricPlane.appendChild(cell);
        }
    }
    objectInfoPanel.innerHTML = `<h3>Detalles del Objeto</h3><p>Selecciona un objeto del inventario para ver sus detalles.</p>`;
}

function goToLevels() {
    document.getElementById('construction-screen').classList.remove('active');
    document.getElementById('levels-screen').classList.add('active');
}

document.querySelectorAll('.inventory-item-button').forEach(button => {
    const objectId = button.dataset.objectId;
    const itemData = inventoryItems[objectId];

    button.addEventListener('mouseenter', () => displayObjectInfo(itemData));
    button.addEventListener('mouseleave', () => displayObjectInfo(null));
    
    button.addEventListener('click', () => addObjectToHabitat(objectId));
});

function displayObjectInfo(item) {
    if (item) {
        objectInfoPanel.innerHTML = `
            <h3>${item.name}</h3>
            <p>${item.description}</p>
            <p class="cost">Costo: ${item.cost} créditos | Tamaño: ${item.size.width}x${item.size.height}px</p>
        `;
    } else {
        objectInfoPanel.innerHTML = `
            <h3>Detalles del Objeto</h3>
            <p>Selecciona un objeto del inventario para ver sus detalles.</p>
        `;
    }
}


// --- 4. AÑADIR OBJETO Y Detección de Colisión ---

function addObjectToHabitat(objectId) {
    const itemData = inventoryItems[objectId];
    if (!itemData) return;

    // Contador para nombre único
    if (!window.cubeCount) window.cubeCount = 1;
    const cubeName = `Cubo${window.cubeCount++}`;

    // Crear cubo visual según modo
    const cube = document.createElement('div');
    cube.classList.add('habitat-object', itemData.className);
    cube.dataset.objectId = objectId;
    cube.style.width = `${itemData.size.width}px`;
    cube.style.height = `${itemData.size.height}px`;

    if (mode === 'edit') {
        // 2D: solo cuadrado y nombre
        const cube = document.createElement('div');
        cube.className = 'habitat-cube';
        cube.style.left = `${x * cellSize}px`;
        cube.style.top = `${y * cellSize}px`;
        cube.dataset.x = x;
        cube.dataset.y = y;
        cube.dataset.size = 2;
        cube.style.fontSize = '18px';
        cube.style.background = '#fff';
        cube.style.border = '1px solid #ccc';
    } else {
        // 3D: cubo con caras y nombre en la cara frontal
        cube.classList.add('habitat-cube');
        const faces = ['front', 'back', 'right', 'left', 'bottom', 'top'];
        faces.forEach(face => {
            const faceDiv = document.createElement('div');
            faceDiv.className = `cube-face cube-face-${face}`;
            if (face === 'front') faceDiv.textContent = cubeName;
            cube.appendChild(faceDiv);
        });
    }

    const planeWidth = isometricPlane.offsetWidth;
    const planeHeight = isometricPlane.offsetHeight;
    // Tamaño de celda de la cuadrícula (igual que el CSS)
    const cellSize = 50;
    // Colocar el cubo en la base del plano, buscando la primera posición libre en la fila más baja
    let found = false;
    let gridX = 0;
    const gridY = planeHeight - itemData.size.height; // Fila más baja
    const minSpace = cellSize / 2;
    for (let x = 0; x <= planeWidth - itemData.size.width; x += cellSize) {
        // Verificar si hay colisión o están demasiado cerca
        let collision = false;
        const objects = isometricPlane.querySelectorAll('.habitat-object');
        objects.forEach(obj => {
            const ox = parseInt(obj.style.left || 0);
            const oy = parseInt(obj.style.top || 0);
            const ow = obj.offsetWidth;
            const oh = obj.offsetHeight;
            // Si están pegados o superpuestos, no permitir
            if (x < ox + ow + minSpace && x + itemData.size.width + minSpace > ox && gridY < oy + oh + minSpace && gridY + itemData.size.height + minSpace > oy) {
                collision = true;
            }
        });
        if (!collision) {
            gridX = x;
            found = true;
            break;
        }
    }
    cube.style.left = `${gridX}px`;
    // Ajuste: eleva el cubo para que la base esté justo sobre el plano
    const baseOffset = itemData.size.height / 4;
    cube.style.top = `${gridY - baseOffset}px`;

    isometricPlane.appendChild(cube);
    makeDraggable(cube);
    checkCollisions(cube);

    // Al mover el objeto, encajarlo en la cuadrícula
    cube.addEventListener('mouseup', () => {
        let left = parseInt(cube.style.left);
        let top = parseInt(cube.style.top);
        let snapX = Math.round(left / cellSize) * cellSize;
        let snapY = Math.round(top / cellSize) * cellSize;
        // Limitar dentro del plano
        const planeRect = isometricPlane.getBoundingClientRect();
        snapX = Math.max(0, Math.min(snapX, planeRect.width - cube.offsetWidth));
        snapY = Math.max(0, Math.min(snapY, planeRect.height - cube.offsetHeight));
        cube.style.left = `${snapX}px`;
        cube.style.top = `${snapY}px`;
        checkCollisions(cube);
    });
}

// Función principal de detección de colisiones (Algoritmo AABB 2D)
function checkCollisions(currentObject) {
    const objects = isometricPlane.querySelectorAll('.habitat-object');
    let isColliding = false;

    const planeRect = isometricPlane.getBoundingClientRect();
    const objLeft = parseInt(currentObject.style.left);
    const objTop = parseInt(currentObject.style.top);
    const objWidth = currentObject.offsetWidth;
    const objHeight = currentObject.offsetHeight;

    // Colisión con los límites del plano
    if (objLeft < 0 || 
        objTop < 0 || 
        objLeft + objWidth > planeRect.width || 
        objTop + objHeight > planeRect.height) {
        isColliding = true; 
    }

    // Colisión entre objetos
    objects.forEach(otherObject => {
        if (otherObject === currentObject) return;

        const otherLeft = parseInt(otherObject.style.left);
        const otherTop = parseInt(otherObject.style.top);
        const otherWidth = otherObject.offsetWidth;
        const otherHeight = otherObject.offsetHeight;

        // Detección de Colisión 2D
        if (objLeft < otherLeft + otherWidth &&
            objLeft + objWidth > otherLeft &&
            objTop < otherTop + otherHeight &&
            objTop + objHeight > otherTop) {
            isColliding = true;
        }
    });

    // Aplicar la clase de colisión
    if (isColliding) {
        currentObject.classList.add('colliding');
    } else {
        currentObject.classList.remove('colliding');
    }
    
    return isColliding; 
}


// --- 5. Lógica de Movimiento (Objetos y Cámara) CORREGIDA ---

// Arrastre de Objeto
function makeDraggable(element) {
    element.addEventListener('mousedown', (e) => {
        if (e.button !== 0) return;

        draggedObject = element;
        draggedObject.classList.add('dragging');

        // Calcular el offset relativo al plano, no al objeto
        const planeRect = isometricPlane.getBoundingClientRect();
        offset = {
            x: e.clientX - planeRect.left - parseInt(element.style.left || 0),
            y: e.clientY - planeRect.top - parseInt(element.style.top || 0)
        };

        e.stopPropagation();
    });
}

// Arrastre de Cámara (Habitat Area)
habitatArea.addEventListener('mousedown', (e) => {
    if (e.button !== 0 || draggedObject) return;

    if (mode === 'view') {
        // Permitir giro desde cualquier parte
        isCameraDragging = true;
        habitatArea.classList.add('active');
        lastMouseX = e.clientX;
        e.preventDefault();
        return;
    }
    // En modo edición no se gira el plano
    // En modo normal, solo permitir giro si el clic ocurre fuera del plano
    if (mode === 'normal') {
        const planeRect = isometricPlane.getBoundingClientRect();
        if (
            e.clientX >= planeRect.left &&
            e.clientX <= planeRect.right &&
            e.clientY >= planeRect.top &&
            e.clientY <= planeRect.bottom
        ) {
            // El clic está dentro del plano, NO girar cámara
            return;
        }
        isCameraDragging = true;
        habitatArea.classList.add('active');
        lastMouseX = e.clientX;
        e.preventDefault();
    }
});


document.addEventListener('mousemove', (e) => {
    // 5A: MOVER OBJETO (solo en modo Editar)
    if (draggedObject && mode === 'edit') {
        const planeRect = isometricPlane.getBoundingClientRect();
        let mouseX = e.clientX - planeRect.left;
        let mouseY = e.clientY - planeRect.top;
        let newLeft = Math.max(0, Math.min(mouseX - offset.x, planeRect.width - draggedObject.offsetWidth));
        let newTop = Math.max(0, Math.min(mouseY - offset.y, planeRect.height - draggedObject.offsetHeight));
        draggedObject.style.left = `${newLeft}px`;
        draggedObject.style.top = `${newTop}px`;
        checkCollisions(draggedObject);

        // Resaltar cuadraditos debajo del objeto
        const cellSize = 50;
        // Limpiar resaltado anterior
        document.querySelectorAll('.grid-cell.highlight').forEach(cell => cell.classList.remove('highlight'));
        // Calcular las celdas cubiertas por el objeto
        const objLeft = Math.round(newLeft / cellSize) * cellSize;
        const objTop = Math.round(newTop / cellSize) * cellSize;
        const objWidth = draggedObject.offsetWidth;
        const objHeight = draggedObject.offsetHeight;
        for (let y = objTop; y < objTop + objHeight; y += cellSize) {
            for (let x = objLeft; x < objLeft + objWidth; x += cellSize) {
                // Buscar la celda en esa posición
                const cell = document.querySelector(`.grid-cell[data-x='${x}'][data-y='${y}']`);
                if (cell) cell.classList.add('highlight');
            }
        }

    // 5B: MOVER CÁMARA (Giro 360° en modo Vista)
    } else if (isCameraDragging && mode === 'view') {
        const deltaX = e.clientX - lastMouseX;
        const deltaY = e.movementY || 0;
        cameraRotation -= deltaX * 0.5;
        // Permitir rotación vertical completa
        let verticalAngle = cameraPitch - deltaY * 0.5;
        // Limitar verticalAngle entre -180 y 180 grados para giro total
        if (verticalAngle > 180) verticalAngle = 180;
        if (verticalAngle < -180) verticalAngle = -180;
        cameraPitch = verticalAngle;
        isometricPlane.style.transform = `rotateX(${cameraPitch}deg) rotateZ(${cameraRotation}deg)`;
        lastMouseX = e.clientX;
    }
});

document.addEventListener('mouseup', () => {
    // Soltar Objeto
    if (draggedObject) {
        // Si está colisionando, no permitir soltar
        if (draggedObject.classList.contains('colliding')) {
            draggedObject.classList.add('shake');
            setTimeout(() => draggedObject.classList.remove('shake'), 400);
            return;
        }
        // Encajar en la cuadrícula al soltar
        const cellSize = 50;
        let left = parseInt(draggedObject.style.left);
        let top = parseInt(draggedObject.style.top);
        let snapX = Math.round(left / cellSize) * cellSize;
        let snapY = Math.round(top / cellSize) * cellSize;
        // Limitar dentro del plano
        const planeRect = isometricPlane.getBoundingClientRect();
        snapX = Math.max(0, Math.min(snapX, planeRect.width - draggedObject.offsetWidth));
        snapY = Math.max(0, Math.min(snapY, planeRect.height - draggedObject.offsetHeight));
        draggedObject.style.left = `${snapX}px`;
        draggedObject.style.top = `${snapY}px`;
        checkCollisions(draggedObject);
        draggedObject.classList.remove('dragging');
        draggedObject = null;
    }

    // Soltar Cámara
    isCameraDragging = false;
    habitatArea.classList.remove('active');
});