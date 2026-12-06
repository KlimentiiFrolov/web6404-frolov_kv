const API_URL = "http://127.0.0.1:8000";

class Application {
    constructor(name, email, consent) {
        this.name = name;
        this.email = email;
        this.consent = consent;
    }

    print() {
        console.log(`Заявка DS Mentor:\nИмя: ${this.name}\nEmail: ${this.email}\nСогласие: ${this.consent ? "да" : "нет"}`);
    }
}

const form = document.getElementById("application-form");

if (form) {
    const nameInput = document.getElementById("student-name");
    const emailInput = document.getElementById("student-email");
    const consentInput = document.getElementById("consent");
    const nameHint = document.getElementById("name-hint");
    const emailHint = document.getElementById("email-hint");
    const consentHint = document.getElementById("consent-hint");
    const status = document.getElementById("form-status");
    const button = form.querySelector("button[type='submit']");

    function setHint(hint, valid, successText, errorText) {
        hint.textContent = valid ? successText : errorText;
        hint.classList.toggle("application-form__hint--success", valid);
        hint.classList.toggle("application-form__hint--error", !valid);
        return valid;
    }

    function validateName() {
        const valid = nameInput.value.trim().length >= 2;
        nameInput.classList.toggle("application-form__input--invalid", !valid);
        return setHint(nameHint, valid, "Имя указано верно.", "Введите не менее двух символов.");
    }

    function validateEmail() {
        const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailInput.value.trim());
        emailInput.classList.toggle("application-form__input--invalid", !valid);
        return setHint(emailHint, valid, "Email указан верно.", "Введите email в формате name@example.com.");
    }

    function validateConsent() {
        return setHint(consentHint, consentInput.checked, "Согласие подтверждено.", "Необходимо согласие на обработку данных.");
    }

    nameInput.addEventListener("input", validateName);
    emailInput.addEventListener("input", validateEmail);
    consentInput.addEventListener("change", validateConsent);

    form.addEventListener("submit", async function (event) {
        event.preventDefault();

        const validName = validateName();
        const validEmail = validateEmail();
        const validConsent = validateConsent();

        if (!validName || !validEmail || !validConsent) {
            status.textContent = "Исправьте ошибки в форме.";
            status.className = "application-form__status application-form__status--error";
            return;
        }

        const application = new Application(
            nameInput.value.trim(),
            emailInput.value.trim(),
            consentInput.checked
        );

        application.print();
        button.disabled = true;
        status.className = "application-form__status";
        status.textContent = "Отправка заявки...";

        try {
            const response = await fetch(form.action, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(application)
            });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            status.textContent = "POST-запрос успешно отправлен на учебный сервер.";
            status.className = "application-form__status application-form__status--success";
        } catch (error) {
            console.error("Ошибка POST:", error);
            status.textContent = "Ошибка отправки. Проверьте, запущен ли mock-json-server.";
            status.className = "application-form__status application-form__status--error";
        } finally {
            button.disabled = false;
        }
    });
}

const casesBody = document.getElementById("cases-body");

if (casesBody) {
    const status = document.getElementById("cases-status");

    async function loadCases() {
        try {
            const response = await fetch(`${API_URL}/cases`, { cache: "no-store" });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            const result = await response.json();

            if (!Array.isArray(result.data)) {
                throw new Error("Некорректный формат данных");
            }

            const fragment = document.createDocumentFragment();
            for (const item of result.data) {
                const row = document.createElement("tr");
                row.className = "data-table__row";

                for (const field of ["name", "company", "employment"]) {
                    const cell = document.createElement("td");
                    cell.className = `data-table__cell data-table__cell--${field}`;
                    cell.textContent = String(item[field] ?? "");
                    row.append(cell);
                }

                fragment.append(row);
            }

            casesBody.replaceChildren(fragment);
            status.textContent = `Данные обновлены в ${new Date().toLocaleTimeString("ru-RU")}.`;
            status.classList.remove("data-table__status--error");
        } catch (error) {
            console.error("Ошибка GET:", error);
            status.textContent = "Не удалось загрузить данные. Проверьте запуск mock-json-server.";
            status.classList.add("data-table__status--error");
        }
    }

    loadCases();
    setInterval(loadCases, 5 * 60 * 1000);
}
