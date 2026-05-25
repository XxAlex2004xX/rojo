/* ==========================================================================
   1. CONTROL DE EXPERIENCIA Y AUDIOS
   ========================================================================== */
function startExperience() {

    const intro =
    document.getElementById('intro');

    const audioIntro =
    document.getElementById('intro-emocional');

    // reproducir intro emocional
    audioIntro.volume = 0.8;

    audioIntro.play().catch(err =>
        console.log("Error audio intro")
    );

    // ocultar intro
    intro.style.opacity = '0';

    setTimeout(() => {

        intro.style.display = 'none';

    }, 800);
}


function activarMusicaGalaxia() {

    const musicaGalaxia =
    document.getElementById('musica-fondo');

    musicaGalaxia.volume = 0.7;

    musicaGalaxia.play().catch(err =>
        console.log("Error música galaxia")
    );
}

/* ==========================================================================
   2. CONFIGURACIÓN DE THREE.JS (ESCENA Y MOTOR)
   ========================================================================== */
const scene = new THREE.Scene();
const ORBIT_SYNC_SPEED = 0.003;

// Estrellas de fondo infinitas
function crearEstrellasFondo() {
    const starGeometry = new THREE.BufferGeometry();
    const starCount = 5000;
    const positions = new Float32Array(starCount * 3);

    for (let i = 0; i < starCount * 3; i++) {
        positions[i] = (Math.random() - 0.5) * 500;
    }

    starGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const starMaterial = new THREE.PointsMaterial({
        color: 0xffffff,
        size: 0.7,
        transparent: true
    });
    const stars = new THREE.Points(starGeometry, starMaterial);
    scene.add(stars);
}
crearEstrellasFondo();

/* ==========================================================================
   3. GENERACIÓN DE LA GALAXIA
   ========================================================================== */
let galaxy;
const parameters = {
    count: 80000,
    size: 0.01,
    radius: 6,
    branches: 4,
    spin: 1,
    randomness: 0.2,
    randomnessPower: 3,
    insideColor: "#ff1b6b",
    outsideColor: "#3000ff"
};

function generateGalaxy() {
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(parameters.count * 3);
    const colors = new Float32Array(parameters.count * 3);

    const colorInside = new THREE.Color(parameters.insideColor);
    const colorOutside = new THREE.Color(parameters.outsideColor);

    for (let i = 0; i < parameters.count; i++) {
        const i3 = i * 3;
        const radius = Math.random() * parameters.radius;
        const spinAngle = radius * parameters.spin;
        const branchAngle = ((i % parameters.branches) / parameters.branches) * Math.PI * 2;

        const randomX = (Math.random() - 0.5) * parameters.randomness * radius;
        const randomY = (Math.random() - 0.5) * parameters.randomness * radius;
        const randomZ = (Math.random() - 0.5) * parameters.randomness * radius;

        positions[i3]     = Math.cos(branchAngle + spinAngle) * radius + randomX;
        positions[i3 + 1] = randomY;
        positions[i3 + 2] = Math.sin(branchAngle + spinAngle) * radius + randomZ;

        const mixed = colorInside.clone().lerp(colorOutside, radius / parameters.radius);
        colors[i3]     = mixed.r;
        colors[i3 + 1] = mixed.g;
        colors[i3 + 2] = mixed.b;
    }

    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
        size: parameters.size,
        vertexColors: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false
    });

    galaxy = new THREE.Points(geometry, material);
    scene.add(galaxy);
}
generateGalaxy();

/* ==========================================================================
   4. ELEMENTOS 3D (CORAZONES, TEXTOS Y FOTOS)
   ========================================================================== */

// Partículas de corazón central
const heartGeometry = new THREE.BufferGeometry();
const hPos = [], hCol = [];
for (let i = 0; i < 3500; i++) {
    const t = Math.random() * Math.PI * 2;
    const s = Math.random() * 0.6 + 0.4;
    let x = 17 * Math.pow(Math.sin(t), 3);
    let y = 13 * Math.cos(t) - 5 * Math.cos(2*t) - 2 * Math.cos(3*t) - Math.cos(4*t);
    let z = (Math.random() - 0.5) * 1;
    x *= s * 0.15; y *= s * 0.15; z *= s * 0.15;
    hPos.push(x, y + 2.2, z);
    let c = new THREE.Color();
    c.setHSL(0.95 + Math.random() * 0.05, 1, 0.65);
    hCol.push(c.r, c.g, c.b);
}
heartGeometry.setAttribute("position", new THREE.Float32BufferAttribute(hPos, 3));
heartGeometry.setAttribute("color", new THREE.Float32BufferAttribute(hCol, 3));
const heart = new THREE.Points(heartGeometry, new THREE.PointsMaterial({ size: 0.12, vertexColors: true }));
scene.add(heart);

// Carga de Modelo GLB (Corazón sólido)
let heartModel = null;
const gltfLoader = new THREE.GLTFLoader();
const matcapLoader = new THREE.TextureLoader();
gltfLoader.load('https://assets.codepen.io/74321/heart.glb', (gltf) => {
    heartModel = gltf.scene;
    heartModel.position.set(0, 3.2, 0);
    heartModel.scale.set(1.2, 1.2, 1.2);
    const matcap = matcapLoader.load('https://assets.codepen.io/74321/3.png');
    heartModel.traverse((child) => {
        if (child.isMesh) {
            child.material = new THREE.MeshMatcapMaterial({ matcap, color: new THREE.Color('#ff3366') });
        }
    });
    scene.add(heartModel);
});

// Frases Flotantes
const frases = ["Te amo 💖", "Palabras sobran💘", "Lapizin 🌸", "Mi tentación 🔥", "Mi niña 💋", "Princesa 🌹", "Nalgoncita 🤍"];
function crearTexto(msg, size=1.8) {
    const canvas = document.createElement("canvas");
    canvas.width = 512; canvas.height = 128;
    const ctx = canvas.getContext("2d");
    ctx.font = "bold 50px Arial"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillStyle = "#ff1493"; ctx.fillText(msg, 256, 64);
    const texture = new THREE.CanvasTexture(canvas);
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true }));
    sprite.scale.set(size * 4, size, 1);
    return sprite;
}

let textoSprites = [];
for (let i = 0; i < 80; i++) {
    let t = crearTexto(frases[Math.floor(Math.random() * frases.length)], 1 + Math.random());
    let x = (Math.random() - 0.5) * 40; let y = (Math.random() - 0.5) * 25; let z = (Math.random() - 0.5) * 40;
    if (Math.abs(x) < 5) x += 10;
    t.position.set(x, y, z);
    t.userData = { orbitRadius: Math.sqrt(x*x + z*z), orbitAngle: Math.atan2(z, x), orbitSpeed: ORBIT_SYNC_SPEED, baseY: y, floatAmp: Math.random() * 0.5, floatSpeed: Math.random() * 0.5, phase: Math.random() * Math.PI, baseSize: 1 + Math.random() };
    scene.add(t);
    textoSprites.push(t);
}

// Fotos Flotantes
const urls = ["https://i.postimg.cc/N01gCC2B/pin-1.jpg", "https://i.postimg.cc/5twxKKQf/pin-2.jpg", "https://i.postimg.cc/g0vYttL9/pin-3.jpg"];
let fotoSprites = [];
for (let i = 0; i < 25; i++) {
    const texture = new THREE.TextureLoader().load(urls[i % urls.length]);
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true }));
    const scale = 1.5 + Math.random();
    sprite.scale.set(scale, scale, 1);
    let x = (Math.random() - 0.5) * 35; let y = (Math.random() - 0.5) * 20; let z = (Math.random() - 0.5) * 35;
    sprite.position.set(x, y, z);
    sprite.userData = { orbitRadius: Math.sqrt(x*x + z*z), orbitAngle: Math.atan2(z, x), orbitSpeed: ORBIT_SYNC_SPEED, baseY: y, floatAmp: 0.4, floatSpeed: 0.6, phase: Math.random() * Math.PI, baseScale: scale };
    scene.add(sprite);
    fotoSprites.push(sprite);
}

/* ==========================================================================
   5. RENDERER, CÁMARA Y EVENTOS
   ========================================================================== */
const container = document.querySelector('.galaxy-container');
const sizes = { width: container.clientWidth, height: container.clientHeight };
const camera = new THREE.PerspectiveCamera(75, sizes.width / sizes.height, 0.1, 600);
camera.position.set(0, 5, 15);

const renderer = new THREE.WebGLRenderer({ canvas: document.querySelector('.webgl'), antialias: true });
renderer.setSize(sizes.width, sizes.height);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

const controls = new THREE.OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

// Clic en el corazón
document.querySelector('.webgl').addEventListener('pointerdown', (event) => {
    if (!heartModel) return;
    const rect = container.getBoundingClientRect();
    mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObject(heartModel, true);

    if (intersects.length > 0) {
        document.getElementById('mensaje-romantico').textContent = " A veces pienso que nunca imaginaste cuánto significado guardé en cosas tan pequeñas… como esos momentos en los que mordías mi hombro jugando, o aquel Halloween donde llegaste vestida de tu anime favorito y, sin darte cuenta, hiciste que mis sábados y domingos en el trabajo se volvieran mis favoritos. Todavía recuerdo el pequeño bombón de chocolate que te hice, porque aunque parecía algo simple, llevaba dentro mucho de lo que nunca supe decirte. Siempre admiré tu sensibilidad, la forma en la que intentabas encontrar luz incluso en los días grises y esa calidez tan tuya que hacía especiales hasta los momentos más simples. Sé que algún día serás una gran enfermera quirúrgica, porque tienes algo que no se aprende: hacer sentir bien a los demás con tu sola presencia. ";
       
document.getElementById('modal-carta').classList.add('visible');
        activarMusicaGalaxia(); // Cambio de música aquí
    }
});

document.getElementById('cerrar-carta').onclick = () => document.getElementById('modal-carta').classList.remove('visible');

/* ==========================================================================
   6. BUCLE DE ANIMACIÓN (TICK)
   ========================================================================== */
const clock = new THREE.Clock();
function tick() {
    const elapsed = clock.getElapsedTime();

    galaxy.rotation.y += 0.001;
    heart.rotation.y += 0.005;

    if (heartModel) {
        heartModel.rotation.y += 0.01;
        heartModel.position.y = 3.2 + Math.sin(elapsed * 2) * 0.2;
    }

    textoSprites.forEach(t => {
        t.userData.orbitAngle += t.userData.orbitSpeed;
        t.position.x = Math.cos(t.userData.orbitAngle) * t.userData.orbitRadius;
        t.position.z = Math.sin(t.userData.orbitAngle) * t.userData.orbitRadius;
        t.position.y = t.userData.baseY + Math.sin(elapsed * t.userData.floatSpeed) * t.userData.floatAmp;
        t.lookAt(camera.position);
    });

    fotoSprites.forEach(s => {
        s.userData.orbitAngle += s.userData.orbitSpeed;
        s.position.x = Math.cos(s.userData.orbitAngle) * s.userData.orbitRadius;
        s.position.z = Math.sin(s.userData.orbitAngle) * s.userData.orbitRadius;
        s.lookAt(camera.position);
    });

    controls.update();
    renderer.render(scene, camera);
    requestAnimationFrame(tick);
}
tick();

window.addEventListener('resize', () => {
    sizes.width = container.clientWidth; sizes.height = container.clientHeight;
    camera.aspect = sizes.width / sizes.height; camera.updateProjectionMatrix();
    renderer.setSize(sizes.width, sizes.height);
});



const revealUniverseBtn =
document.getElementById("revealUniverseBtn");

const universeOverlay =
document.getElementById("universeOverlay");

revealUniverseBtn.addEventListener("click", () => {

    universeOverlay.classList.add("hidden");

    // vibración móvil-------------------------------------------------------------------------
if ("vibrate" in navigator) {

    navigator.vibrate([120, 60, 180]);
   }

    // detener intro emocional
    const introEmocional =
    document.getElementById("intro-emocional");

    introEmocional.pause();

    introEmocional.currentTime = 0;

    // iniciar música galaxia
    activarMusicaGalaxia();

    // mostrar botón de pausa
    const musicToggle =
    document.getElementById("musicToggle");

    musicToggle.classList.add("show");

});


// 1. Definimos múltiples frases por categoría
const bancoDeFrases = {
    'sola': [
        "Aunque el universo sea inmenso, mi pensamiento siempre habita en el mismo lugar: contigo.",
        "Si te sientes sola, mira las estrellas; en cada una puse un pensamiento positivo para ti.",
        " No estás sola, Victoria; aquí estoy yo para escucharte y sostenerte siempre.",
         "Tal vez ya no ocupe un lugar en tu vida… pero eso nunca cambió la forma en la que me preocupo por ti.",
          "No importa cuánto tiempo pase… hay personas que uno sigue cuidando en silencio.",
          "Aunque el mundo se sienta vacío, todavía existen personas que desean verte bien.",
               "Incluso en las noches más silenciosas, tu luz sigue estando ahí.",
                "Nunca olvides que tu presencia me hizo especiales muchos momentos.",
                 "Ojalá cuando te sientas sola recuerdes que eres alguien imposible de olvidar.",
                  
        "Mi apoyo para ti es como la gravedad: invisible, pero siempre te mantendrá firme."
    ],


    'triste': [
       "Si hoy el día es gris, recuerda que tú eres la estrella más brillante de esta galaxia.",
     "No pude quedarme en tu vida… pero todavía me duele imaginarte triste.",
        "Si algún día el mundo pesa demasiado sobre ti, espero que recuerdes lo valiosa que eres.",
         "No dejes que un momento difícil te haga olvidar lo valiosa que eres.",
          "",
           "Incluso triste, sigues teniendo algo bonito que transmitir.",
        "Permítete sentir, pero no olvides que después de la noche más oscura, siempre sale el sol.",
        "Incluso las nubes más negras pasan, pero tu luz interior es permanente.",
        "Si necesitas llorar, hazlo; las flores necesitan lluvia para volver a brillar."
    ],


    'dudas': [
        "Eres capaz, eres fuerte y eres la mujer más increíble que he conocido.",
        "No dejes que un momento de duda opaque toda la luz y el talento que llevas dentro.",
        "Tu potencial es infinito, como el código que no tiene fin. Confía en lo que eres.",
        "Nunca dudes de la mujer que eres; tienes una sensibilidad tan bonita que incluso en silencio logras transmitir paz.",
        "Confía más en la chica soñadora que ama los museos, la música y las pequeñas cosas simples, porque ahí también vive una persona increíblemente fuerte.",
        "A veces las personas más especiales son las que más dudan de sí mismas, sin darse cuenta de todo lo que valen",
        "A veces olvidamos lo valiosos que somos, pero yo estoy aquí para recordártelo siempre."
        

    ],


    'felicidad': [
        "Tu risa es la mejor melodía de este universo. Quédate con este sentimiento.",
        "Disfruta tu paz y recuerda que te mereces cada segundo de alegría que tienes hoy.",
        "Verte feliz es el mejor resultado que este proyecto podría haber tenido.",
        "Tu sonrisa tiene algo difícil de explicar; quizá porque se siente sincera, cálida y llena de vida, como las personas que todavía conservan un corazón noble.",
        "Hay personas hermosas por fuera, pero tú también tienes una de las personalidades más bonitas y alegres que alguien podría encontrar.",
        "Ojalá nunca pierdas esa esencia tan auténtica y libre que te hace tan especial, como si fueras una mezcla entre ternura, arte y música.",
        "Que esta alegría se quede grabada en tu código personal para siempre."
    ]
};

// 2. Creamos una "copia" para llevar el control de qué se ha mostrado
let frasesDisponibles = JSON.parse(JSON.stringify(bancoDeFrases));

function revelarNota(tipo) {
    const contenedor = document.getElementById('nota-contenedor');
    contenedor.innerHTML = '';

    // Si se acabaron las frases de esa categoría, las reiniciamos
    if (frasesDisponibles[tipo].length === 0) {
        frasesDisponibles[tipo] = [...bancoDeFrases[tipo]];
    }

    // Elegimos un índice aleatorio
    const indiceAleatorio = Math.floor(Math.random() * frasesDisponibles[tipo].length);
    
    // Extraemos la frase (esto la quita del arreglo para que no se repita)
    const fraseElegida = frasesDisponibles[tipo].splice(indiceAleatorio, 1)[0];

    // --- Construcción de la nota (Igual que antes) ---
    const notaDiv = document.createElement('div');
    notaDiv.className = 'nota-mensaje';
    
    const btnCerrar = document.createElement('button');
    btnCerrar.className = 'btn-cerrar-nota';
    btnCerrar.innerHTML = '×';
    btnCerrar.onclick = () => {
        notaDiv.style.opacity = '0';
        setTimeout(() => contenedor.innerHTML = '', 300);
    };
    
    const texto = document.createElement('p');
    texto.textContent = fraseElegida;
    
    notaDiv.appendChild(btnCerrar);
    notaDiv.appendChild(texto);
    contenedor.appendChild(notaDiv);
}


const musicToggle =
document.getElementById("musicToggle");

const musicaFondo =
document.getElementById("musica-fondo");

musicToggle.addEventListener("click", () => {

    if (musicaFondo.paused) {

        musicaFondo.play();

        musicToggle.innerHTML = "❚❚";

    } else {

        musicaFondo.pause();

        musicToggle.innerHTML = "▶";
    }

});

// --- ---------------------------------ROMPE----------------------------------------------------------------- --


let currentIndex = 0, ROWS = 3, COLS = 3, customMode = false, img = new Image();

const recuerdos = [
    { imagen:"img/img1.jpg", mensaje:"A veces un momento pequeño significa todo. ✨" },
    { imagen:"img/img2.jpg", mensaje:"Contigo los días simples son especiales. ♡" },
    { imagen:"img/img3.jpg", mensaje:"Ojalá nunca olvides tu sonrisa. ☾" },
    { imagen:"img/img4.jpg", mensaje:"Hay recuerdos que el tiempo no borra. ☆" },
    { imagen:"img/img5.jpg", mensaje:"Gracias por ser parte de mi historia. ❀" }
];

// Configuración del Slider
const slider = document.getElementById('diff-slider');
if(slider) {
    slider.oninput = function() {
        const diffText = document.getElementById('diff-text');
        const diffSize = document.getElementById('diff-size');
        if (this.value == "1") { diffText.innerText = "Fácil"; diffSize.innerText = "3 X 3 • 9 PIEZAS"; ROWS=3; COLS=3; }
        else if (this.value == "2") { diffText.innerText = "Normal"; diffSize.innerText = "5 X 5 • 25 PIEZAS"; ROWS=5; COLS=5; }
        else if (this.value == "3") { diffText.innerText = "Difícil"; diffSize.innerText = "7 X 7 • 49 PIEZAS"; ROWS=7; COLS=7; }
        else { diffText.innerText = "Imposible ☾"; diffSize.innerText = "9 X 9 • 81 PIEZAS"; ROWS=9; COLS=9; }
        if("vibrate" in navigator) navigator.vibrate(8);
    };
}

// Control del Menú
function openMenu() {
    const restartBtn = document.getElementById('btn-restart-app');
    restartBtn.style.display = (currentIndex > 0 || customMode) ? 'block' : 'none';
    document.getElementById('side-menu').classList.add('open');
    document.getElementById('menu-overlay').style.display = 'block';
    setTimeout(() => document.getElementById('menu-overlay').style.opacity = '1', 10);
}

function closeMenu() {
    document.getElementById('side-menu').classList.remove('open');
    document.getElementById('menu-overlay').style.opacity = '0';
    setTimeout(() => document.getElementById('menu-overlay').style.display = 'none', 500);
}

function resetLevel() {
    closeMenu();
    document.getElementById('container').style.display = 'none';
    document.getElementById('final-screen').style.display = 'none';
    document.getElementById('swipe-hint').style.display = 'none';
    document.getElementById('difficulty-screen').style.display = 'flex';
}

function restartToBeginning() { currentIndex = 0; customMode = false; resetLevel(); }

// Efecto de Sonido
function playSparkle(){
    try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = ctx.createOscillator(); const g = ctx.createGain();
        osc.type = 'sine'; osc.frequency.setValueAtTime(1000, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(2200, ctx.currentTime + 0.1);
        g.gain.setValueAtTime(0.05, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
        osc.connect(g); g.connect(ctx.destination);
        osc.start(); osc.stop(ctx.currentTime + 0.3);
    } catch(e){}
}

// Inicialización de Konva
const stage = new Konva.Stage({ container:"container", width:380, height:550 });
const layer = new Konva.Layer();
stage.add(layer);

function start() {
    document.getElementById('difficulty-screen').style.display = 'none';
    document.getElementById('container').style.display = 'block';
    document.getElementById('swipe-hint').style.display = 'block';
    if (customMode) initPuzzle(); else load();
}

function load() {
    img = new Image(); img.crossOrigin = "anonymous";
    img.src = recuerdos[currentIndex].imagen;
    img.onload = () => initPuzzle();
}


function initPuzzle() {
    layer.destroyChildren();
    const wrapper = document.getElementById('container-wrapper');
    const stageW = wrapper.clientWidth;
    const stageH = wrapper.clientHeight;
    stage.width(stageW); 
    stage.height(stageH);
    
    let B_SIZE = stageW * 0.9, P_SIZE = B_SIZE / ROWS;
    let OX = (stageW - B_SIZE) / 2, OY = 30;

    // 1. Fondo del tablero optimizado
    // Añadimos listening: false para que el rectángulo no interfiera con los clics de las piezas
    const boardBg = new Konva.Rect({ 
        x: OX, 
        y: OY, 
        width: B_SIZE, 
        height: B_SIZE, 
        fill: "#050505", 
        stroke: "rgba(212,163,115,0.2)", 
        strokeWidth: 0.5,
        listening: false 
    });
    layer.add(boardBg);

    for(let r=0; r<ROWS; r++) {
        for(let c=0; c<COLS; c++) {
            // 2. Guías de posición (Fantasmas de las piezas)
            layer.add(new Konva.Path({
                x: OX + c * P_SIZE, y: OY + r * P_SIZE,
                data: createPath(P_SIZE, r, c),
                stroke: "rgba(212,163,115,0.12)", 
                strokeWidth: 1,
                listening: false
            }));

            const group = new Konva.Group({
                x: Math.random() * (stageW - P_SIZE),
                y: B_SIZE + 80 + (Math.random() * (stageH - B_SIZE - P_SIZE - 100)),
                draggable: true
            });
            group.targetX = OX + c * P_SIZE; 
            group.targetY = OY + r * P_SIZE;

            group.add(new Konva.Path({
                data: createPath(P_SIZE, r, c),
                fillPatternImage: img,
                fillPatternOffset: { x: c * (img.width/COLS), y: r * (img.height/ROWS) },
                fillPatternScale: { x: B_SIZE/img.width, y: B_SIZE/img.height },
                stroke: "rgba(212,163,115,0.6)", 
                strokeWidth: 0.8
            }));

            // --- EVENTOS ACTUALIZADOS ---

            // 3. Al empezar a arrastrar: Mover la pieza al frente de todo
            group.on('dragstart', () => {
                group.moveToTop();
                layer.batchDraw();
            });

            group.on('dragend', () => {
                const d = Math.sqrt(Math.pow(group.x() - group.targetX, 2) + Math.pow(group.y() - group.targetY, 2));
                
                // Si la pieza está cerca de su lugar (margen de error del 40%)
                if(d < P_SIZE * 0.4) {
                    group.position({ x: group.targetX, y: group.targetY }).draggable(false);
                    
                    // 4. Al encajar: Mandar al fondo pero justo encima del tablero negro
                    group.moveToBottom(); 
                    group.moveUp(); 
                    
                    playSparkle();
                    if("vibrate" in navigator) navigator.vibrate(40);
                    checkWin();
                }
                layer.batchDraw();
            });

            layer.add(group);
        }
    }
    layer.draw();
}


function createPath(s, r, c) {
    const t = s * 0.2;
    const top = r === 0 ? 0 : (r % 2 === 0 ? 1 : -1);
    const right = c === COLS - 1 ? 0 : (c % 2 === 0 ? 1 : -1);
    const bottom = r === ROWS - 1 ? 0 : (r % 2 === 0 ? -1 : 1);
    const left = c === 0 ? 0 : (c % 2 === 0 ? -1 : 1);
    let p = `M 0 0 `;
    if(top !== 0) p += `L ${s*0.35} 0 C ${s*0.35} ${-t*top}, ${s*0.65} ${-t*top}, ${s*0.65} 0 `;
    p += `L ${s} 0 `;
    if(right !== 0) p += `L ${s} ${s*0.35} C ${s+t*right} ${s*0.35}, ${s+t*right} ${s*0.65}, ${s} ${s*0.65} `;
    p += `L ${s} ${s} `;
    if(bottom !== 0) p += `L ${s*0.65} ${s} C ${s*0.65} ${s-t*bottom}, ${s*0.35} ${s-t*bottom}, ${s*0.35} ${s} `;
    p += `L 0 ${s} `;
    if(left !== 0) p += `L 0 ${s*0.65} C ${t*left} ${s*0.65}, ${t*left} ${s*0.35}, 0 ${s*0.35} `;
    return p + " Z";
}

function checkWin() {
    if(layer.find(g => g instanceof Konva.Group && g.draggable()).length === 0) {
        setTimeout(() => {
            if("vibrate" in navigator) navigator.vibrate([100, 50, 100]);
            document.getElementById('container').style.display = 'none';
            document.getElementById('swipe-hint').style.display = 'none';
            const f = document.getElementById('final-screen'); 
            f.style.display = 'flex';
            document.getElementById('final-image').src = img.src; 
            document.getElementById('congrats-text').innerText = customMode ? "¡Perfecto! ✨" : recuerdos[currentIndex].mensaje;
            document.getElementById('btn-next').style.display = customMode ? 'none' : 'flex';
            document.getElementById('btn-upload').style.display = customMode ? 'flex' : 'none';
            setTimeout(() => f.style.opacity = '1', 50);
        }, 600);
    }
}

document.getElementById('btn-next').onclick = () => {
    if (currentIndex < recuerdos.length - 1) {
        currentIndex++;
        document.getElementById('final-screen').style.display = 'none';
        document.getElementById('difficulty-screen').style.display = 'flex';
    } else {
        customMode = true;
        document.getElementById('congrats-text').innerHTML = "AHORA TE TOCA A TI<br>Vivir tus momentos";
        document.getElementById('final-image').style.display = 'none';
        document.getElementById('btn-next').style.display = 'none';
        document.getElementById('btn-upload').style.display = 'flex';
    }
};

document.getElementById('file-input').onchange = (e) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
        img = new Image(); img.src = ev.target.result;
        img.onload = () => { document.getElementById('final-screen').style.display = 'none'; document.getElementById('difficulty-screen').style.display = 'flex'; };
    };
    reader.readAsDataURL(e.target.files[0]);
};

// Gesto de deslizamiento (Swipe)
let touchStartX = 0;
document.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, {passive: true});
document.addEventListener('touchmove', e => {
    let diff = e.touches[0].clientX - touchStartX;
    if (touchStartX < 50 && diff > 60) openMenu();
}, {passive: true});




















































