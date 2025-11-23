3// --- Base de Datos de Compuestos (Ampliada) ---
const allCompounds = [
    { formula: "Fe2O3", type: "Óxido Metálico", names: ["oxido de hierro (iii)", "trioxido de dihierro", "oxido ferrico"] },
    { formula: "FeO", type: "Óxido Metálico", names: ["oxido de hierro (ii)", "monoxido de hierro", "oxido ferroso"] },
    { formula: "SnO2", type: "Óxido Metálico", names: ["oxido de estaño (iv)", "dioxido de estaño", "oxido estanico"] },
    { formula: "Al2O3", type: "Óxido Metálico", names: ["oxido de aluminio", "trioxido de dialuminio"] },
    { formula: "CO2", type: "Óxido No Metálico", names: ["dioxido de carbono", "anhidrido carbonico"] },
    { formula: "SO3", type: "Óxido No Metálico", names: ["trioxido de azufre", "anhidrido sulfurico"] },
    { formula: "N2O5", type: "Óxido No Metálico", names: ["pentaoxido de dinitrogeno", "anhidrido nitrico"] },
    { formula: "H2O2", type: "Peróxido", names: ["peroxido de hidrogeno", "agua oxigenada"] },
    { formula: "Na2O2", type: "Peróxido", names: ["peroxido de sodio"] },
    { formula: "NaOH", type: "Base (Hidróxido)", names: ["hidroxido de sodio"] },
    { formula: "Ca(OH)2", type: "Base (Hidróxido)", names: ["hidroxido de calcio", "dihidroxido de calcio"] },
    { formula: "Fe(OH)3", type: "Base (Hidróxido)", names: ["hidroxido de hierro (iii)", "trihidroxido de hierro"] },
    { formula: "H2SO4", type: "Ácido (Oxácido)", names: ["acido sulfurico"] },
    { formula: "HNO3", type: "Ácido (Oxácido)", names: ["acido nitrico"] },
    { formula: "HCl", type: "Ácido (Hidrácido)", names: ["acido clorhidrico", "cloruro de hidrogeno"] },
    { formula: "NaH", type: "Hidruro Metálico", names: ["hidruro de sodio"] },
    { formula: "CaH2", type: "Hidruro Metálico", names: ["hidruro de calcio", "dihidruro de calcio"] },
    { formula: "NaCl", type: "Sal (Binaria)", names: ["cloruro de sodio", "sal comun"] },
    { formula: "KNO3", type: "Sal (Oxisal)", names: ["nitrato de potasio"] },
    { formula: "CaCO3", type: "Sal (Oxisal)", names: ["carbonato de calcio"] }
];
// Para mostrar fórmulas como Fe₂O₃, las formateamos con HTML
function formatFormulaHTML(formula) {
    return formula.replace(/(\d+)/g, '<sub>$1</sub>').replace(/\((.*?)\)(\d*)/g, '( $1 )<sub>$2</sub>');
}

// --- Constantes y Variables del Juego ---
const TOTAL_QUESTIONS = 10;
const TIME_LIMIT = 30;
let compounds = []; // Aquí guardaremos las 10 preguntas de esta ronda
let currentCompoundIndex = 0;
let score = 0;
let attempts = 0;
let timer;
let timeLeft = TIME_LIMIT;

// --- Referencias a Elementos del DOM ---
const formulaDisplayEl = document.getElementById('formula-display');
const compoundTypeEl = document.getElementById('compound-type');
const answerInputEl = document.getElementById('answer-input');
const checkBtn = document.getElementById('check-btn');
const nextBtn = document.getElementById('next-btn');
const feedbackTextEl = document.getElementById('feedback-text');
const feedbackContainer = document.getElementById('feedback-container');
const scoreEl = document.getElementById('score');
const attemptsEl = document.getElementById('attempts');
const timeLeftEl = document.getElementById('time-left');
const timerEl = document.getElementById('timer');

// --- Funciones del Juego ---

/** Normaliza un string: quita tildes y lo pone en minúsculas */
function normalizeString(str) {
    return str.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

/** Baraja un array (algoritmo Fisher-Yates) */
function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
}

/** Inicia el juego: baraja, selecciona 10 y carga la primera */
function setupGame() {
    shuffleArray(allCompounds);
    compounds = allCompounds.slice(0, TOTAL_QUESTIONS); // Seleccionamos 10
    currentCompoundIndex = 0;
    score = 0;
    attempts = 0;
    scoreEl.innerText = score;
    attemptsEl.innerText = attempts;
    loadCompound();
}

/** Inicia el temporizador para la pregunta actual */
function startTimer() {
    timeLeft = TIME_LIMIT;
    timeLeftEl.innerText = timeLeft;
    timerEl.className = ""; // Resetea el color de peligro
    
    timer = setInterval(() => {
        timeLeft--;
        timeLeftEl.innerText = timeLeft;

        if (timeLeft <= 5) {
            timerEl.className = "timer-danger"; // Añade clase de peligro
        }

        if (timeLeft <= 0) {
            handleTimeUp();
        }
    }, 1000);
}

/** Maneja el fin del tiempo */
function handleTimeUp() {
    clearInterval(timer);
    attempts++; // Cuenta como intento
    attemptsEl.innerText = attempts;
    feedbackContainer.className = "incorrect";
    feedbackTextEl.innerText = `¡Tiempo! La respuesta era: ${compounds[currentCompoundIndex].names[0]}`;
    disableInputAndShowNext();
}

/** Deshabilita el input y muestra el botón "Siguiente" */
function disableInputAndShowNext() {
    answerInputEl.disabled = true;
    checkBtn.style.display = 'none';
    nextBtn.style.display = 'block';
}

/** Carga el compuesto actual en la UI */
function loadCompound() {
    if (currentCompoundIndex >= TOTAL_QUESTIONS) {
        // Fin del juego
        clearInterval(timer); // Detiene el timer final
        formulaDisplayEl.innerHTML = "¡Juego Terminado!";
        compoundTypeEl.innerText = `Obtuviste ${score} aciertos de ${TOTAL_QUESTIONS} intentos.`;
        document.querySelector('.answer-section').style.display = 'none';
        nextBtn.style.display = 'none';
        timerEl.style.display = 'none'; // Oculta el timer
        return;
    }

    const compound = compounds[currentCompoundIndex];
    formulaDisplayEl.innerHTML = formatFormulaHTML(compound.formula); // Usamos la función de formato
    compoundTypeEl.innerText = `Tipo: ${compound.type}`;

    // Resetear estado
    feedbackTextEl.innerText = "";
    feedbackContainer.className = "";
    answerInputEl.value = "";
    answerInputEl.disabled = false;
    answerInputEl.focus(); // Pone el cursor en el input
    
    checkBtn.style.display = 'inline-block';
    nextBtn.style.display = 'none';

    startTimer(); // Inicia el timer para esta pregunta
}

/** Verifica la respuesta del usuario */
function checkAnswer() {
    clearInterval(timer); // Detiene el timer
    
    const userAnswer = normalizeString(answerInputEl.value.trim());
    if (userAnswer === "") {
        feedbackTextEl.innerText = "Respuesta vacía, no cuenta como intento.";
        feedbackContainer.className = "incorrect";
        disableInputAndShowNext();
        return;
    }

    const compound = compounds[currentCompoundIndex];
    const correctAnswers = compound.names.map(name => normalizeString(name));

    attempts++;
    attemptsEl.innerText = attempts;

    if (correctAnswers.includes(userAnswer)) {
        // Respuesta Correcta
        score++;
        scoreEl.innerText = score;
        feedbackContainer.className = "correct";
        feedbackTextEl.innerText = "¡Correcto! Buen trabajo.";
    } else {
        // Respuesta Incorrecta
        feedbackContainer.className = "incorrect";
        feedbackTextEl.innerText = `Incorrecto. La respuesta era: ${compound.names[0]}`;
    }

    disableInputAndShowNext();
}

/** Carga el siguiente compuesto */
function loadNextCompound() {
    currentCompoundIndex++;
    loadCompound();
}

// --- Iniciar el Juego ---
window.onload = setupGame;

// --- Event Listeners ---
checkBtn.addEventListener('click', checkAnswer);
nextBtn.addEventListener('click', loadNextCompound);

// Permitir presionar "Enter" para verificar
answerInputEl.addEventListener('keypress', function(e) {
    if (e.key === 'Enter' && !answerInputEl.disabled) {
        checkAnswer();
    }

});
