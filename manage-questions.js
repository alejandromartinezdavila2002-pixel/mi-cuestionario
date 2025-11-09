document.addEventListener('DOMContentLoaded', () => {
    const QUESTIONS_STORAGE_KEY = 'miCuestionarioPreguntas';

    const questionsListElement = document.getElementById('questions-list');
    const modal = document.getElementById('question-modal');
    const modalTitle = document.getElementById('modal-title');
    const questionForm = document.getElementById('question-form');
    const questionIdInput = document.getElementById('question-id');
    const questionTextInput = document.getElementById('question-text-input');
    const answerInputs = document.querySelectorAll('.answer-input');
    const correctRadioButtons = document.querySelectorAll('input[name="correct-answer"]');
    const formError = document.getElementById('form-error');

    let allQuestions = [];

    function loadQuestions() {
        const storedQuestions = localStorage.getItem(QUESTIONS_STORAGE_KEY);
        if (storedQuestions) {
            allQuestions = JSON.parse(storedQuestions);
        } else if (typeof questions !== 'undefined') {
            // Si no hay nada guardado, usa las de questions.js como base
            allQuestions = questions;
            saveQuestions();
        }
        renderQuestions();
    }

    function saveQuestions() {
        localStorage.setItem(QUESTIONS_STORAGE_KEY, JSON.stringify(allQuestions));
    }

    function renderQuestions() {
        questionsListElement.innerHTML = '';
        if (allQuestions.length === 0) {
            questionsListElement.innerHTML = '<p>No hay preguntas. ¡Añade una para empezar!</p>';
            return;
        }

        allQuestions.forEach((q, index) => {
            const item = document.createElement('div');
            item.className = 'question-item';
            
            const answersHtml = q.answers.map(a => 
                `<li class="${a.correct ? 'correct' : ''}">${a.text}</li>`
            ).join('');

            item.innerHTML = `
                <h3>${index + 1}. ${q.question}</h3>
                <ul class="answers">${answersHtml}</ul>
                <div class="question-item-actions">
                    <button class="action-btn edit" data-index="${index}">Editar</button>
                    <button class="action-btn delete" data-index="${index}">Eliminar</button>
                </div>
            `;
            questionsListElement.appendChild(item);
        });

        // Añadir event listeners a los nuevos botones
        document.querySelectorAll('.edit').forEach(btn => btn.addEventListener('click', handleEdit));
        document.querySelectorAll('.delete').forEach(btn => btn.addEventListener('click', handleDelete));
    }

    function showModal(mode = 'add', questionIndex = -1) {
        formError.textContent = '';
        questionForm.reset();
        
        if (mode === 'edit' && questionIndex !== -1) {
            modalTitle.textContent = 'Editar Pregunta';
            questionIdInput.value = questionIndex;
            
            const q = allQuestions[questionIndex];
            questionTextInput.value = q.question;
            q.answers.forEach((ans, i) => {
                answerInputs[i].value = ans.text;
                if (ans.correct) {
                    correctRadioButtons[i].checked = true;
                }
            });
        } else {
            modalTitle.textContent = 'Añadir Nueva Pregunta';
            questionIdInput.value = '-1';
        }
        modal.classList.add('show');
    }

    function hideModal() {
        modal.classList.remove('show');
    }

    function handleEdit(e) {
        const index = parseInt(e.target.dataset.index, 10);
        showModal('edit', index);
    }

    function handleDelete(e) {
        const index = parseInt(e.target.dataset.index, 10);
        if (confirm(`¿Estás seguro de que quieres eliminar la pregunta ${index + 1}?`)) {
            allQuestions.splice(index, 1);
            saveQuestions();
            renderQuestions();
        }
    }

    function handleFormSubmit(e) {
        e.preventDefault();
        formError.textContent = '';

        const questionText = questionTextInput.value.trim();
        const answers = Array.from(answerInputs).map(input => input.value.trim());
        const correctIndex = document.querySelector('input[name="correct-answer"]:checked');

        if (!questionText || answers.some(a => a === '') || !correctIndex) {
            formError.textContent = 'Todos los campos son obligatorios y debes seleccionar una respuesta correcta.';
            return;
        }

        const newQuestion = {
            question: questionText,
            answers: answers.map((text, i) => ({
                text: text,
                correct: i === parseInt(correctIndex.value, 10)
            }))
        };

        const questionId = parseInt(questionIdInput.value, 10);
        if (questionId !== -1) {
            // Editando
            allQuestions[questionId] = newQuestion;
        } else {
            // Añadiendo
            allQuestions.push(newQuestion);
        }

        saveQuestions();
        renderQuestions();
        hideModal();
    }

    // --- Event Listeners ---
    document.getElementById('add-new-question-btn').addEventListener('click', () => showModal('add'));
    document.getElementById('cancel-btn').addEventListener('click', hideModal);
    questionForm.addEventListener('submit', handleFormSubmit);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            hideModal();
        }
    });

    // Iniciar todo
    loadQuestions();
});