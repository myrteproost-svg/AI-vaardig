const progressKey = "ot-ai-workshop-progress-v1";
const agreementKey = "ot-ai-workshop-agreement-v1";
const readProgress = () => {
  try { return JSON.parse(localStorage.getItem(progressKey) || "[]"); } catch { return []; }
};
const writeProgress = (items) => {
  try { localStorage.setItem(progressKey, JSON.stringify(items)); } catch {}
};

function renderProgress() {
  const done = readProgress();
  document.querySelectorAll(".module").forEach((module) => {
    const complete = done.includes(Number(module.dataset.module));
    module.classList.toggle("is-complete", complete);
    module.querySelector(".complete-label").textContent = complete ? "Afgerond" : "Afronden";
    module.querySelector(".complete-button").setAttribute("aria-pressed", String(complete));
  });
  const label = document.getElementById("progress-label");
  const fill = document.getElementById("progress-fill");
  const bar = document.querySelector('[role="progressbar"]');
  label.textContent = `${done.length} van 4 afgerond`;
  fill.style.width = `${done.length * 25}%`;
  bar.setAttribute("aria-valuenow", String(done.length));
}

document.querySelectorAll(".module-toggle").forEach((button) => {
  button.addEventListener("click", () => {
    const module = button.closest(".module");
    const open = module.classList.toggle("is-open");
    button.setAttribute("aria-expanded", String(open));
    button.querySelector("span:first-child").textContent = open ? "Sluit deze module" : "Open deze module";
  });
});

document.querySelectorAll(".complete-button").forEach((button) => {
  button.addEventListener("click", () => {
    const module = button.closest(".module");
    const number = Number(module.dataset.module);
    const done = readProgress();
    writeProgress(done.includes(number) ? done.filter((n) => n !== number) : [...done, number].sort());
    renderProgress();
  });
});

document.getElementById("reset-progress").addEventListener("click", () => {
  writeProgress([]);
  renderProgress();
});

document.getElementById("build-prompt").addEventListener("click", () => {
  const task = document.getElementById("task-input").value.trim();
  const context = document.getElementById("context-input").value.trim();
  const format = document.getElementById("format-select").value;
  const output = document.getElementById("prompt-output");
  const copy = document.getElementById("copy-prompt");
  if (!task) {
    document.getElementById("task-input").focus();
    document.getElementById("task-input").setCustomValidity("Vul eerst in wat je wilt laten doen.");
    document.getElementById("task-input").reportValidity();
    document.getElementById("task-input").setCustomValidity("");
    return;
  }
  output.textContent = `Je bent een behulpzame assistent. Help mij met deze taak: ${task}.\n\nVeilige context: ${context || "Gebruik alleen algemene informatie en stel een vraag als belangrijke context ontbreekt."}\n\nGeef je antwoord ${format.toLowerCase()}. Benoem aannames en onzekerheden. Verzín geen feiten of bronnen. Geef aan wat ik zelf moet controleren. Gebruik geen persoonsgegevens.`;
  copy.disabled = false;
});

document.getElementById("copy-prompt").addEventListener("click", async () => {
  const text = document.getElementById("prompt-output").textContent;
  const button = document.getElementById("copy-prompt");
  try {
    await navigator.clipboard.writeText(text);
    button.textContent = "Gekopieerd";
  } catch {
    button.textContent = "Selecteer en kopieer de tekst";
    const range = document.createRange();
    range.selectNodeContents(document.getElementById("prompt-output"));
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
  }
});

document.querySelectorAll(".quiz-option").forEach((button) => {
  button.addEventListener("click", () => {
    const options = [...button.closest(".quiz").querySelectorAll(".quiz-option")];
    options.forEach((option) => option.classList.remove("correct", "incorrect"));
    const correct = button.dataset.correct === "true";
    button.classList.add(correct ? "correct" : "incorrect");
    button.closest(".exercise").querySelector(".quiz-feedback").textContent = correct
      ? "Goed gekozen. Een naam verwijderen maakt een verslag niet automatisch anoniem, en een chatbotbelofte vervangt de afspraken van je opleiding of stageplek niet."
      : "Denk nog eens na: kan de persoon ook via details herkenbaar zijn, en weet je zeker dat deze tool en taak zijn toegestaan?";
  });
});

function loadAgreement() {
  try {
    const data = JSON.parse(localStorage.getItem(agreementKey) || "null");
    if (!data) return;
    document.getElementById("goal-input").value = data.goal || "";
    document.getElementById("check-input").value = data.check || "";
    document.getElementById("pledge-check").checked = Boolean(data.pledge);
    document.getElementById("save-message").textContent = "Je afspraak is op dit apparaat bewaard. Pas hem aan wanneer je aanpak verandert.";
  } catch {}
}
document.getElementById("save-agreement").addEventListener("click", () => {
  const goal = document.getElementById("goal-input").value.trim();
  const check = document.getElementById("check-input").value.trim();
  const pledged = document.getElementById("pledge-check").checked;
  const message = document.getElementById("save-message");
  if (!goal || !check || !pledged) {
    message.textContent = "Vul beide velden in en bevestig je privacyafspraak voordat je bewaart.";
    return;
  }
  try {
    localStorage.setItem(agreementKey, JSON.stringify({ goal, check, pledge: pledged }));
    message.textContent = "Je afspraak is lokaal op dit apparaat bewaard. Vul geen cliëntinformatie in.";
  } catch {
    message.textContent = "Opslaan lukte niet. Je kunt je afspraak wel zelf noteren.";
  }
});
renderProgress();
loadAgreement();
