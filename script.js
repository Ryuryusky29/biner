const input = document.querySelector("#number-input");
const resultOutput = document.querySelector("#result-output");
const inputKind = document.querySelector("#input-kind");
const outputKind = document.querySelector("#output-kind");
const inputBase = document.querySelector("#input-base");
const outputBase = document.querySelector("#output-base");
const inputHelp = document.querySelector("#input-help");
const inputError = document.querySelector("#input-error");
const resultHelp = document.querySelector("#result-help");
const resultDetails = document.querySelector("#result-details");
const detailTitle = document.querySelector("#detail-title");
const bitCount = document.querySelector("#bit-count");
const bitDisplay = document.querySelector("#bit-display");
const copyButton = document.querySelector("#copy-button");
const clearButton = document.querySelector("#clear-button");
const swapButton = document.querySelector("#swap-button");
const decimalModeButton = document.querySelector("#decimal-mode");
const binaryModeButton = document.querySelector("#binary-mode");
const exampleButtons = document.querySelectorAll(".example-chip");
const examplesHint = document.querySelector("#examples-hint");

let direction = "decimal-to-binary";
let currentResult = "";

function renderBits(binary) {
    bitDisplay.replaceChildren();

    for (const bit of binary) {
        const chip = document.createElement("span");
        chip.className = `bit-chip${bit === "1" ? " is-one" : ""}`;
        chip.textContent = bit;
        bitDisplay.append(chip);
    }

    bitCount.textContent = `${binary.length} bit${binary.length === 1 ? "" : "s"}`;
}

function setError(message) {
    inputError.textContent = message;
    input.setAttribute("aria-invalid", message ? "true" : "false");
}

function convert() {
    const rawValue = input.value.trim();
    currentResult = "";
    copyButton.disabled = true;
    resultDetails.hidden = true;
    setError("");

    if (!rawValue) {
        resultOutput.textContent = "—";
        resultOutput.classList.add("is-empty");
        resultHelp.textContent = "Hasil konversi akan tampil di sini.";
        return;
    }

    const isDecimalInput = direction === "decimal-to-binary";
    const isValid = isDecimalInput ? /^\d+$/.test(rawValue) : /^[01]+$/.test(rawValue);

    if (!isValid) {
        resultOutput.textContent = "—";
        resultOutput.classList.add("is-empty");
        resultHelp.textContent = "Periksa kembali angka yang dimasukkan.";
        setError(isDecimalInput
            ? "Gunakan angka 0–9 saja, tanpa tanda koma atau minus."
            : "Bilangan biner hanya boleh berisi angka 0 dan 1.");
        return;
    }

    const value = isDecimalInput ? BigInt(rawValue) : BigInt(`0b${rawValue}`);
    currentResult = isDecimalInput ? value.toString(2) : value.toString(10);
    resultOutput.textContent = currentResult;
    resultOutput.classList.remove("is-empty");
    copyButton.disabled = false;
    resultHelp.textContent = isDecimalInput ? "Hasil dalam bilangan biner." : "Hasil dalam bilangan desimal.";
    resultDetails.hidden = false;

    const binary = isDecimalInput ? currentResult : value.toString(2);
    detailTitle.textContent = isDecimalInput ? "Representasi biner" : "Nilai bit biner";
    renderBits(binary);
}

function setDirection(nextDirection, preserveResult = false) {
    const nextInputValue = preserveResult && currentResult ? currentResult : "";
    direction = nextDirection;
    const isDecimalInput = direction === "decimal-to-binary";

    inputKind.textContent = isDecimalInput ? "ANGKA DESIMAL" : "ANGKA BINER";
    outputKind.textContent = isDecimalInput ? "ANGKA BINER" : "ANGKA DESIMAL";
    inputBase.textContent = isDecimalInput ? "BASIS 10" : "BASIS 2";
    outputBase.textContent = isDecimalInput ? "BASIS 2" : "BASIS 10";
    input.placeholder = isDecimalInput ? "Contoh: 42" : "Contoh: 101010";
    input.inputMode = isDecimalInput ? "numeric" : "text";
    inputHelp.textContent = isDecimalInput
        ? "Masukkan bilangan bulat positif atau nol."
        : "Masukkan angka 0 dan 1 saja.";
    examplesHint.textContent = isDecimalInput ? "contoh desimal" : "contoh biner";
    decimalModeButton.classList.toggle("is-active", isDecimalInput);
    binaryModeButton.classList.toggle("is-active", !isDecimalInput);
    decimalModeButton.setAttribute("aria-pressed", String(isDecimalInput));
    binaryModeButton.setAttribute("aria-pressed", String(!isDecimalInput));
    exampleButtons.forEach((button) => {
        const decimal = button.dataset.decimal;
        button.textContent = isDecimalInput ? decimal : BigInt(decimal).toString(2);
    });
    input.value = nextInputValue;
    convert();
}

input.addEventListener("input", convert);
clearButton.addEventListener("click", () => {
    input.value = "";
    convert();
    input.focus();
});
decimalModeButton.addEventListener("click", () => setDirection("decimal-to-binary"));
binaryModeButton.addEventListener("click", () => setDirection("binary-to-decimal"));
swapButton.addEventListener("click", () => {
    const nextDirection = direction === "decimal-to-binary" ? "binary-to-decimal" : "decimal-to-binary";
    setDirection(nextDirection, true);
    input.focus();
});

exampleButtons.forEach((button) => {
    button.addEventListener("click", () => {
        const decimal = button.dataset.decimal;
        input.value = direction === "decimal-to-binary" ? decimal : BigInt(decimal).toString(2);
        convert();
        input.focus();
    });
});

copyButton.addEventListener("click", async () => {
    if (!currentResult) return;

    try {
        await navigator.clipboard.writeText(currentResult);
        copyButton.classList.add("is-copied");
        copyButton.setAttribute("aria-label", "Hasil tersalin");
        copyButton.title = "Hasil tersalin";
        window.setTimeout(() => {
            copyButton.classList.remove("is-copied");
            copyButton.setAttribute("aria-label", "Salin hasil");
            copyButton.title = "Salin hasil";
        }, 1400);
    } catch (error) {
        setError("Tidak dapat menyalin hasil. Silakan salin secara manual.");
        console.error("Gagal menyalin hasil konversi:", error);
    }
});