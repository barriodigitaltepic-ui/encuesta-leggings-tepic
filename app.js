
/* ========================================
   ENCUESTA LEGGINGS TEPIC
   Guardado en Supabase y envío por WhatsApp
======================================== */

// CONEXIÓN SUPABASE

const SUPABASE_URL = "https://qfkzzxqbwxrqqaowwoun.supabase.co";

const SUPABASE_KEY = "sb_publishable_SYW70jwZBCS9niLC39FqAQ_Rf4L0rRC";

const SUPABASE_TABLE = "encuesta_leggings";

// WHATSAPP DE DESTINO

const WHATSAPP_NUMBER = "523111120532";

// ELEMENTOS

const surveyForm = document.getElementById("surveyForm");
const submitButton = document.getElementById("submitButton");
const formMessage = document.getElementById("formMessage");
const progressBar = document.getElementById("progressBar");
const progressText = document.getElementById("progressText");


// ACTUALIZAR PROGRESO

function updateProgress() {

    let answered = 0;

    for (let i = 1; i <= 8; i++) {

        const selected = surveyForm.querySelector(
            `input[name="q${i}"]:checked`
        );

        if (selected) {
            answered++;
        }
    }

    const percentage = (answered / 8) * 100;

    progressBar.style.width = `${percentage}%`;

    progressText.textContent = `${answered} de 8 preguntas`;

}


// ESCUCHAR CAMBIOS EN LAS RESPUESTAS

surveyForm.addEventListener("change", updateProgress);


// OBTENER RESPUESTAS

function getSurveyAnswers() {

    const answers = {};

    const questions = [
        "¿Qué te molesta más hoy?",
        "Si un legging te diera todo, ¿qué sería lo más importante para ti?",
        "¿Qué talla usas normalmente?",
        "¿Cuánto pagarías por un legging así, que sí te ayude y te dure?",
        "¿Cómo te gustaría que te lo entreguemos en Tepic?",
        "¿Qué color comprarías primero?",
        "¿Cómo te gustaría usar tu legging?",
        "¿Qué es lo que menos te gusta de las medias de compresión tradicionales?"
    ];

    for (let i = 1; i <= 8; i++) {

        const selected = surveyForm.querySelector(
            `input[name="q${i}"]:checked`
        );

        answers[`pregunta_${i}`] = {
            pregunta: questions[i - 1],
            respuesta: selected ? selected.value : ""
        };
    }

    return answers;
}


// CREAR MENSAJE DE WHATSAPP

function createWhatsAppMessage(answers, contact) {

    let message = "¡Hola! Quiero compartir mis respuestas sobre los leggings en Tepic.\n\n";

    for (let i = 1; i <= 8; i++) {

        const answer = answers[`pregunta_${i}`];

        message += `${i}. ${answer.pregunta}\n`;
        message += `${answer.respuesta}\n\n`;
    }

    message += "9. ¿Me gustaría recibir aviso del lanzamiento?\n";

    if (contact.trim()) {
        message += `Mi contacto: ${contact.trim()}\n\n`;
    } else {
        message += "No proporcioné contacto.\n\n";
    }

    message += "Enviado desde la encuesta digital de leggings.";

    return message;
}


// GUARDAR RESPUESTAS EN SUPABASE

async function saveSurvey(answers, contact) {

    const response = await fetch(
        `${SUPABASE_URL}/rest/v1/${SUPABASE_TABLE}`,
        {
            method: "POST",

            headers: {
                "apikey": SUPABASE_KEY,
                "Authorization": `Bearer ${SUPABASE_KEY}`,
                "Content-Type": "application/json",
                "Prefer": "return=minimal"
            },

            body: JSON.stringify({
                respuestas: answers,
                contacto: contact.trim() || null
            })
        }
    );

    if (!response.ok) {

        const errorText = await response.text();

        throw new Error(
            `No se pudieron guardar las respuestas: ${errorText}`
        );
    }

    return true;
}


// ENVÍO DEL FORMULARIO

surveyForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    // VALIDAR PREGUNTAS OBLIGATORIAS

    if (!surveyForm.reportValidity()) {
        return;
    }

    const answers = getSurveyAnswers();

    const contact = document.getElementById("contact").value;

    const whatsappMessage = createWhatsAppMessage(
        answers,
        contact
    );

    // PREPARAR BOTÓN

    submitButton.disabled = true;

    submitButton.textContent = "Generando tus respuestas...";

    formMessage.textContent = "Estamos guardando tus respuestas. Un momento, por favor.";

    try {

        // PRIMERO GUARDAMOS EN SUPABASE

        await saveSurvey(answers, contact);

        formMessage.textContent = "¡Respuestas guardadas! Abriendo WhatsApp...";

        // DESPUÉS ABRIMOS WHATSAPP

        const whatsappURL =
            `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(whatsappMessage)}`;

        window.location.href = whatsappURL;

    } catch (error) {

        console.error("Error al guardar la encuesta:", error);

        formMessage.textContent =
            "No pudimos guardar tus respuestas. Revisa tu conexión e inténtalo nuevamente.";

        submitButton.disabled = false;

        submitButton.textContent = "Intentar nuevamente";

    }

});
