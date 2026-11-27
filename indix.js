
/* ==========================================
   SMART CALC PRO
   SCIENTIFIC - POLYNOMIAL - MATRIX
========================================== */

const $ = id => document.getElementById(id);

let currentMode = "scientific";
let expression = "";
let angleMode = "DEG";
let matrixRows = 2;
let matrixCols = 2;
let matrixBRows = 2;
let matrixBCols = 2;
let matrixResult = null;
let polynomialDegree = 2;

/* ==========================================
   1. CHANGEMENT DE MODE
========================================== */

document.querySelectorAll(".mode-btn").forEach(button => {
    button.addEventListener("click", () => {
        currentMode = button.dataset.mode;

        document.querySelectorAll(".mode-btn").forEach(b =>
            b.classList.remove("active")
        );

        button.classList.add("active");

        expression = "";
        $("expression").textContent = "0";
        $("result").textContent = "0";
        $("status").textContent = "";

        renderMode();
    });
});

function renderMode() {
    $("workspace").innerHTML = "";
    $("keypad").innerHTML = "";

    if (currentMode === "scientific") {
        $("modeLabel").textContent = "SCIENTIFIC MODE";
        $("angleLabel").textContent = angleMode;

        renderScientific();
    }

    if (currentMode === "polynomial") {
        $("modeLabel").textContent = "POLYNOMIAL MODE";
        $("angleLabel").textContent = "ROOTS";

        renderPolynomial();
    }

    if (currentMode === "matrix") {
        $("modeLabel").textContent = "MATRIX MODE";
        $("angleLabel").textContent = "LINEAR ALGEBRA";

        renderMatrix();
    }
}

/* ==========================================
   2. THEME
========================================== */

$("themeBtn").addEventListener("click", () => {
    document.body.classList.toggle("dark");

    $("themeBtn").textContent =
        document.body.classList.contains("dark") ? "☀" : "☾";
});

/* ==========================================
   3. CLAVIER SCIENTIFIQUE
========================================== */

function renderScientific() {
    $("workspace").innerHTML = `
        <div class="field-row">
            <button class="small-btn secondary-btn" id="angleToggle">
                DEG / RAD
            </button>
            <span style="font-size:12px;color:var(--muted)">
                Angle : ${angleMode}
            </span>
        </div>
    `;

    const buttons = [
        ["sin(", "function"], ["cos(", "function"],
        ["tan(", "function"], ["sqrt(", "function"],
        ["log(", "function"], ["ln(", "function"],
        ["abs(", "function"], ["exp(", "function"],
        ["π", "function"], ["e", "function"],
        ["^", "function"], ["!", "function"],
        ["(", "function"], [")", "function"],
        ["%", "function"], ["AC", "danger"],
        ["7", ""], ["8", ""], ["9", ""], ["÷", "operator"],
        ["4", ""], ["5", ""], ["6", ""], ["×", "operator"],
        ["1", ""], ["2", ""], ["3", ""], ["−", "operator"],
        ["0", ""], [".", ""], ["DEL", "danger"], ["+", "operator"],
        ["Fraction", "function"], ["±", "function"],
        ["=", "equal wide"]
    ];

    buttons.forEach(([label, type]) => {
        createKey(label, type);
    });

    $("angleToggle").addEventListener("click", () => {
        angleMode = angleMode === "DEG" ? "RAD" : "DEG";
        renderMode();
    });
}

function createKey(label, type = "") {
    const button = document.createElement("button");
    button.className = "key " + type;
    button.textContent = label;

    button.addEventListener("click", () => {
        scientificAction(label);
    });

    $("keypad").appendChild(button);
}

function scientificAction(key) {
    if (key === "AC") {
        expression = "";
        updateScientific();
        return;
    }

    if (key === "DEL") {
        expression = expression.slice(0, -1);
        updateScientific();
        return;
    }

    if (key === "=") {
        try {
            const value = calculateExpression(expression);
            addHistory(expression, value);
            $("result").textContent = formatNumber(value);
            $("status").textContent = "Calculation completed";
        } catch (error) {
            $("result").textContent = "Error";
            $("status").textContent = error.message;
        }
        return;
    }

    if (key === "Fraction") {
        try {
            const value = calculateExpression(expression);
            const fraction = decimalToFraction(value);
            $("result").textContent = fraction;
            $("status").textContent = "Fraction simplifiée";
        } catch (error) {
            $("status").textContent = error.message;
        }
        return;
    }

    if (key === "±") {
        expression = expression.startsWith("-")
            ? expression.slice(1)
            : "-" + expression;
        updateScientific();
        return;
    }

    const symbols = {
        "×": "*",
        "÷": "/",
        "−": "-"
    };

    expression += symbols[key] || key;
    updateScientific();
}

function updateScientific() {
    $("expression").textContent = expression || "0";

    try {
        $("result").textContent = expression
            ? formatNumber(calculateExpression(expression))
            : "0";

        $("status").textContent = "Preview";
    } catch {
        $("result").textContent = "...";
        $("status").textContent = "";
    }
}

/* Analyseur mathématique sans eval() */

function calculateExpression(input) {
    if (!input.trim()) throw new Error("Expression vide");

    const tokens = input
        .replace(/π/g, "pi")
        .match(/(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?|[a-zA-Z]+|[+\-*/^()%!]/gi);

    if (!tokens || tokens.join("").toLowerCase() !== input.toLowerCase()) {
        throw new Error("Expression invalide");
    }

    let p = 0;

    function peek() {
        return tokens[p];
    }

    function parseExpression() {
        let x = parseTerm();

        while (peek() === "+" || peek() === "-") {
            const op = tokens[p++];
            const y = parseTerm();
            x = op === "+" ? x + y : x - y;
        }

        return x;
    }

    function parseTerm() {
        let x = parseUnary();

        while (peek() === "*" || peek() === "/") {
            const op = tokens[p++];
            const y = parseUnary();

            if (op === "/" && y === 0) {
                throw new Error("Division par zéro");
            }

            x = op === "*" ? x * y : x / y;
        }

        return x;
    }

    function parseUnary() {
        if (peek() === "+") {
            p++;
            return parseUnary();
        }

        if (peek() === "-") {
            p++;
            return -parseUnary();
        }

        return parsePower();
    }

    function parsePower() {
        let x = parsePrimary();

        if (peek() === "^") {
            p++;
            x = Math.pow(x, parseUnary());
        }

        return x;
    }

    function parsePrimary() {
        let x;

        if (peek() === "(") {
            p++;
            x = parseExpression();

            if (peek() !== ")") throw new Error("Parenthèse manquante");
            p++;

        } else if (/^(?:\d|\.)/.test(peek() || "")) {
            x = Number(tokens[p++]);

        } else if (/^[a-zA-Z]+$/.test(peek() || "")) {
            const name = tokens[p++].toLowerCase();

            if (name === "pi") x = Math.PI;
            else if (name === "e") x = Math.E;
            else {
                if (peek() !== "(") throw new Error("Fonction invalide");
                p++;

                const v = parseExpression();

                if (peek() !== ")") throw new Error("Parenthèse manquante");
                p++;

                const angle = angleMode === "DEG" ? v * Math.PI / 180 : v;

                switch (name) {
                    case "sin": x = Math.sin(angle); break;
                    case "cos": x = Math.cos(angle); break;
                    case "tan":
                        if (Math.abs(Math.cos(angle)) < 1e-12)
                            throw new Error("Tan non définie");
                        x = Math.tan(angle);
                        break;
                    case "sqrt":
                        if (v < 0) throw new Error("Racine impossible");
                        x = Math.sqrt(v);
                        break;
                    case "log":
                        if (v <= 0) throw new Error("Log invalide");
                        x = Math.log10(v);
                        break;
                    case "ln":
                        if (v <= 0) throw new Error("Ln invalide");
                        x = Math.log(v);
                        break;
                    case "abs": x = Math.abs(v); break;
                    case "exp": x = Math.exp(v); break;
                    default: throw new Error("Fonction inconnue");
                }
            }

        } else {
            throw new Error("Expression invalide");
        }

        while (peek() === "%") {
            p++;
            x /= 100;
        }

        while (peek() === "!") {
            p++;
            x = factorial(x);
        }

        return x;
    }

    const answer = parseExpression();

    if (p !== tokens.length || !Number.isFinite(answer)) {
        throw new Error("Expression invalide");
    }

    return answer;
}

function factorial(n) {
    if (!Number.isInteger(n) || n < 0 || n > 170) {
        throw new Error("Factorielle impossible");
    }

    let r = 1;
    for (let i = 2; i <= n; i++) r *= i;
    return r;
}

function formatNumber(x) {
    if (Math.abs(x) < 1e-12) return "0";
    return Number(x.toPrecision(11)).toString();
}

function decimalToFraction(x) {
    const sign = x < 0 ? -1 : 1;
    x = Math.abs(x);

    let a = Math.floor(x);
    let h1 = 1, h2 = 0, k1 = 0, k2 = 1;
    let value = x;

    for (let i = 0; i < 30; i++) {
        a = Math.floor(value);

        const h = a * h1 + h2;
        const k = a * k1 + k2;

        if (k > 1000000) break;

        h2 = h1;
        h1 = h;
        k2 = k1;
        k1 = k;

        if (Math.abs(x - h / k) < 1e-10) break;

        const remainder = value - a;
        if (remainder < 1e-12) break;

        value = 1 / remainder;
    }

    const gcd = (a, b) => b ? gcd(b, a % b) : a;
    const d = gcd(Math.abs(h1), k1);

    return `${sign * h1 / d}/${k1 / d}`;
}


/* ==========================================
   4. MODE POLYNOMES
========================================== */

function renderPolynomial() {
    $("workspace").innerHTML = `
        <div class="workspace-card">
            <div class="workspace-title">PARAMÈTRES DU POLYNÔME</div>

            <div class="field-row">
                <div class="field">
                    <label>Degré du polynôme</label>
                    <select id="polyDegree">
                        ${Array.from({length: 8}, (_, i) =>
                            `<option value="${i + 1}" ${i + 1 === polynomialDegree ? "selected" : ""}>
                                Degré ${i + 1}
                            </option>`
                        ).join("")}
                    </select>
                </div>

                <button class="small-btn" id="generatePoly">
                    Générer
                </button>
            </div>

            <div id="coefficients" class="field-row" style="margin-top:15px"></div>

            <div class="function-preview" id="polyPreview">
                f(x) = 0
            </div>

            <div class="workspace-action">
                <button class="small-btn" id="showPoly">
                    Afficher f(x)
                </button>
                <button class="small-btn secondary-btn" id="calculateRoots">
                    Calculer les racines
                </button>
            </div>
        </div>
    `;

    generateCoefficients();
    renderPolynomialKeys();

    $("polyDegree").addEventListener("change", () => {
        polynomialDegree = Number($("polyDegree").value);
        generateCoefficients();
    });

    $("generatePoly").addEventListener("click", generateCoefficients);
    $("showPoly").addEventListener("click", showPolynomial);
    $("calculateRoots").addEventListener("click", solvePolynomial);
}

function generateCoefficients() {
    polynomialDegree = Number($("polyDegree").value);

    const container = $("coefficients");
    container.innerHTML = "";

    for (let i = polynomialDegree; i >= 0; i--) {
        const field = document.createElement("div");
        field.className = "field";

        const variable = i === 0 ? "" : i === 1 ? "x" : `x${i}`;

        field.innerHTML = `
            <label>Coefficient de ${variable || "constante"}</label>
            <input type="number" step="any" id="coef${i}" value="${i === polynomialDegree ? 1 : 0}">
        `;

        container.appendChild(field);
    }

    updatePolyPreview();

    container.querySelectorAll("input").forEach(input => {
        input.addEventListener("input", updatePolyPreview);
    });
}

function getCoefficients() {
    const values = [];

    for (let i = polynomialDegree; i >= 0; i--) {
        const input = $("coef" + i);

        if (!input || input.value.trim() === "") {
            throw new Error("Complète tous les coefficients.");
        }

        const value = Number(input.value);

        if (!Number.isFinite(value)) {
            throw new Error("Coefficient invalide.");
        }

        values.push(value);
    }

    return values;
}

function polynomialString(coefficients) {
    const degree = coefficients.length - 1;
    let result = "f(x) = ";

    coefficients.forEach((coefficient, index) => {
        const power = degree - index;

        if (coefficient === 0) return;

        const negative = coefficient < 0;
        const absolute = Math.abs(coefficient);

        const term = power === 0
            ? formatNumber(absolute)
            : (absolute === 1 ? "" : formatNumber(absolute)) +
              (power === 1 ? "x" : `x^${power}`);

        if (!result.endsWith(" ")) {
            result += negative ? " - " : " + ";
        } else if (negative) {
            result += "-";
        }

        result += term;
    });

    if (result === "f(x) = ") return "f(x) = 0";

    return result;
}

function updatePolyPreview() {
    try {
        $("polyPreview").textContent =
            polynomialString(getCoefficients());
    } catch {
        $("polyPreview").textContent = "f(x) = ...";
    }
}

function showPolynomial() {
    const coefficients = getCoefficients();
    const text = polynomialString(coefficients);

    $("expression").textContent = text;
    $("result").textContent = "f(x)";
    $("status").textContent = "Fonction affichée";
}

function renderPolynomialKeys() {
    const buttons = [
        ["1", ""], ["2", ""], ["3", ""], ["DEL", "danger"],
        ["4", ""], ["5", ""], ["6", ""], ["−", "operator"],
        ["7", ""], ["8", ""], ["9", ""], ["+", "operator"],
        ["0", ""], [".", ""], ["AC", "danger"], ["ROOTS", "equal"]
    ];

    buttons.forEach(([label, type]) => {
        const button = document.createElement("button");
        button.className = "key " + type;
        button.textContent = label;

        button.addEventListener("click", () => {
            const active = document.activeElement;

            if (label === "ROOTS") {
                solvePolynomial();
                return;
            }

            if (label === "AC") {
                if (active && active.id.startsWith("coef")) {
                    active.value = "";
                    updatePolyPreview();
                }
                return;
            }

            if (label === "DEL") {
                if (active && active.id.startsWith("coef")) {
                    active.value = active.value.slice(0, -1);
                    updatePolyPreview();
                }
                return;
            }

            if (active && active.id.startsWith("coef")) {
                active.value += label === "−" ? "-" : label;
                updatePolyPreview();
            } else {
                $("status").textContent =
                    "Sélectionne un coefficient pour le modifier.";
            }
        });

        $("keypad").appendChild(button);
    });
}

/* Racines numériques par Durand-Kerner */

function complex(re, im = 0) {
    return {re, im};
}

function cAdd(a, b) {
    return complex(a.re + b.re, a.im + b.im);
}

function cSub(a, b) {
    return complex(a.re - b.re, a.im - b.im);
}

function cMul(a, b) {
    return complex(
        a.re * b.re - a.im * b.im,
        a.re * b.im + a.im * b.re
    );
}

function cDiv(a, b) {
    const d = b.re * b.re + b.im * b.im;

    if (d < 1e-24) return complex(0, 0);

    return complex(
        (a.re * b.re + a.im * b.im) / d,
        (a.im * b.re - a.re * b.im) / d
    );
}

function polynomialValue(coefficients, z) {
    let value = complex(coefficients[0]);

    for (let i = 1; i < coefficients.length; i++) {
        value = cAdd(
            cMul(value, z),
            complex(coefficients[i])
        );
    }

    return value;
}

function solvePolynomial() {
    try {
        let coefficients = getCoefficients();

        while (coefficients.length > 1 && coefficients[0] === 0) {
            coefficients.shift();
        }

        const degree = coefficients.length - 1;

        if (degree === 0) {
            throw new Error(coefficients[0] === 0
                ? "Tous les nombres sont solutions."
                : "Aucune racine.");
        }

        if (degree > 1 && coefficients[0] === 0) {
            throw new Error("Degré invalide.");
        }

        const leading = coefficients[0];
        coefficients = coefficients.map(x => x / leading);

        if (degree === 1) {
            const root = -coefficients[1];

            $("expression").textContent = polynomialString(getCoefficients());
            $("result").textContent = "x = " + formatNumber(root);
            $("status").textContent = "1 racine réelle";
            return;
        }

        const radius = 1 + Math.max(
            ...coefficients.slice(1).map(Math.abs)
        );

        let roots = Array.from({length: degree}, (_, i) => {
            const angle = 2 * Math.PI * (i + 0.25) / degree;
            return complex(
                radius * Math.cos(angle),
                radius * Math.sin(angle)
            );
        });

        let converged = false;

        for (let iteration = 0; iteration < 1500; iteration++) {
            let maxChange = 0;

            for (let i = 0; i < degree; i++) {
                let denominator = complex(1);

                for (let j = 0; j < degree; j++) {
                    if (i !== j) {
                        denominator = cMul(
                            denominator,
                            cSub(roots[i], roots[j])
                        );
                    }
                }

                const correction = cDiv(
                    polynomialValue(coefficients, roots[i]),
                    denominator
                );

                roots[i] = cSub(roots[i], correction);

                maxChange = Math.max(
                    maxChange,
                    Math.hypot(correction.re, correction.im)
                );
            }

            if (maxChange < 1e-11) {
                converged = true;
                break;
            }
        }

        if (!converged || roots.some(z =>
            !Number.isFinite(z.re) || !Number.isFinite(z.im)
        )) {
            throw new Error("Convergence impossible. Essaie un autre polynôme.");
        }

        const output = roots.map((root, index) => {
            const re = Math.abs(root.re) < 1e-8 ? 0 : root.re;
            const im = Math.abs(root.im) < 1e-8 ? 0 : root.im;

            const value = Math.abs(im) < 1e-8
                ? formatNumber(re)
                : `${formatNumber(re)} ${im < 0 ? "-" : "+"} ${formatNumber(Math.abs(im))}i`;

            return `x${index + 1} = ${value}`;
        });

        $("expression").textContent = polynomialString(getCoefficients());
        $("result").textContent = output[0];
        $("status").textContent = output.join(" | ");

        addHistory(polynomialString(getCoefficients()), output.join(", "));

    } catch (error) {
        $("result").textContent = "Erreur";
        $("status").textContent = error.message;
    }
}


/* ==========================================
   5. MODE MATRICES
========================================== */

function renderMatrix() {
    $("workspace").innerHTML = `
        <div class="workspace-card">

            <div class="workspace-title">DIMENSIONS DES MATRICES</div>

            <div class="field-row">
                <div class="field">
                    <label>Lignes de A</label>
                    <select id="rowsA">
                        ${[1,2,3,4,5].map(n =>
                            `<option value="${n}" ${n === matrixRows ? "selected" : ""}>${n}</option>`
                        ).join("")}
                    </select>
                </div>

                <div class="field">
                    <label>Colonnes de A</label>
                    <select id="colsA">
                        ${[1,2,3,4,5].map(n =>
                            `<option value="${n}" ${n === matrixCols ? "selected" : ""}>${n}</option>`
                        ).join("")}
                    </select>
                </div>

                <div class="field">
                    <label>Dimensions B</label>
                    <select id="sameDimensions">
                        <option value="same" selected>Identiques à A</option>
                        <option value="custom">Personnalisées</option>
                    </select>
                </div>
            </div>

            <div id="customB" class="field-row" style="display:none;margin-top:12px">
                <div class="field">
                    <label>Lignes de B</label>
                    <select id="rowsB">
                        ${[1,2,3,4,5].map(n =>
                            `<option value="${n}" ${n === matrixBRows ? "selected" : ""}>${n}</option>`
                        ).join("")}
                    </select>
                </div>
                <div class="field">
                    <label>Colonnes de B</label>
                    <select id="colsB">
                        ${[1,2,3,4,5].map(n =>
                            `<option value="${n}" ${n === matrixBCols ? "selected" : ""}>${n}</option>`
                        ).join("")}
                    </select>
                </div>
            </div>

            <div class="workspace-action">
                <button class="small-btn" id="createMatrix">Créer les matrices</button>
            </div>

            <div id="matrixInputs" style="margin-top:20px"></div>

            <div class="function-preview" id="matrixPreview">
                Sélectionne une opération dans le clavier.
            </div>
        </div>
    `;

    $("sameDimensions").addEventListener("change", () => {
        $("customB").style.display =
            $("sameDimensions").value === "custom" ? "flex" : "none";
    });

    $("createMatrix").addEventListener("click", createMatrices);

    createMatrices();
    renderMatrixKeys();
}

function createMatrices() {
    matrixRows = Number($("rowsA").value);
    matrixCols = Number($("colsA").value);

    const custom = $("sameDimensions").value === "custom";

    matrixBRows = custom ? Number($("rowsB").value) : matrixRows;
    matrixBCols = custom ? Number($("colsB").value) : matrixCols;

    const container = $("matrixInputs");
    container.innerHTML = "";

    createMatrixGrid(container, "A", matrixRows, matrixCols);
    createMatrixGrid(container, "B", matrixBRows, matrixBCols);

    $("matrixPreview").textContent = "Matrices créées. Saisis les valeurs.";
    $("expression").textContent = `${matrixRows} × ${matrixCols}`;
    $("result").textContent = "A et B";
    $("status").textContent = "Prêtes à être utilisées";
}

function createMatrixGrid(container, name, rows, cols) {
    const group = document.createElement("div");
    group.className = "matrix-group";

    const title = document.createElement("h4");
    title.textContent = `MATRICE ${name} (${rows} × ${cols})`;
    group.appendChild(title);

    const grid = document.createElement("div");
    grid.className = "matrix-grid";
    grid.style.gridTemplateColumns = `repeat(${cols}, minmax(0, 1fr))`;

    for (let i = 0; i < rows; i++) {
        for (let j = 0; j < cols; j++) {
            const input = document.createElement("input");
            input.type = "number";
            input.step = "any";
            input.value = "0";
            input.id = `${name}_${i}_${j}`;
            input.setAttribute("aria-label", `${name}, ligne ${i+1}, colonne ${j+1}`);

            grid.appendChild(input);
        }
    }

    group.appendChild(grid);
    container.appendChild(group);
}

function readMatrix(name, rows, cols) {
    const matrix = [];

    for (let i = 0; i < rows; i++) {
        const row = [];

        for (let j = 0; j < cols; j++) {
            const input = $(`${name}_${i}_${j}`);

            if (!input || input.value.trim() === "") {
                throw new Error(`Remplis toutes les cases de ${name}.`);
            }

            row.push(Number(input.value));
        }

        matrix.push(row);
    }

    return matrix;
}

function addMatrices(A, B) {
    if (A.length !== B.length || A[0].length !== B[0].length) {
        throw new Error("Dimensions incompatibles pour l'addition.");
    }

    return A.map((row, i) =>
        row.map((x, j) => x + B[i][j])
    );
}

function subtractMatrices(A, B) {
    if (A.length !== B.length || A[0].length !== B[0].length) {
        throw new Error("Dimensions incompatibles pour la soustraction.");
    }

    return A.map((row, i) =>
        row.map((x, j) => x - B[i][j])
    );
}

function multiplyMatrices(A, B) {
    if (A[0].length !== B.length) {
        throw new Error("Le nombre de colonnes de A doit être égal au nombre de lignes de B.");
    }

    const result = Array.from(
        {length: A.length},
        () => Array(B[0].length).fill(0)
    );

    for (let i = 0; i < A.length; i++) {
        for (let j = 0; j < B[0].length; j++) {
            for (let k = 0; k < B.length; k++) {
                result[i][j] += A[i][k] * B[k][j];
            }
        }
    }

    return result;
}

function transposeMatrix(A) {
    return A[0].map((_, j) => A.map(row => row[j]));
}

function determinant(A) {
    if (A.length !== A[0].length) {
        throw new Error("Le déterminant exige une matrice carrée.");
    }

    const M = A.map(row => [...row]);
    let det = 1;

    for (let i = 0; i < M.length; i++) {
        let pivot = i;

        for (let j = i + 1; j < M.length; j++) {
            if (Math.abs(M[j][i]) > Math.abs(M[pivot][i])) {
                pivot = j;
            }
        }

        if (Math.abs(M[pivot][i]) < 1e-12) return 0;

        if (pivot !== i) {
            [M[pivot], M[i]] = [M[i], M[pivot]];
            det *= -1;
        }

        const p = M[i][i];
        det *= p;

        for (let j = i + 1; j < M.length; j++) {
            const factor = M[j][i] / p;

            for (let k = i + 1; k < M.length; k++) {
                M[j][k] -= factor * M[i][k];
            }
        }
    }

    return det;
}

function traceMatrix(A) {
    if (A.length !== A[0].length) {
        throw new Error("La trace exige une matrice carrée.");
    }

    return A.reduce((sum, row, i) => sum + row[i], 0);
}

function inverseMatrix(A) {
    if (A.length !== A[0].length) {
        throw new Error("L'inverse exige une matrice carrée.");
    }

    const n = A.length;

    const M = A.map((row, i) => [
        ...row,
        ...Array.from({length: n}, (_, j) => i === j ? 1 : 0)
    ]);

    for (let i = 0; i < n; i++) {
        let pivot = i;

        for (let j = i + 1; j < n; j++) {
            if (Math.abs(M[j][i]) > Math.abs(M[pivot][i])) {
                pivot = j;
            }
        }

        if (Math.abs(M[pivot][i]) < 1e-12) {
            throw new Error("Matrice non inversible.");
        }

        [M[i], M[pivot]] = [M[pivot], M[i]];

        const divisor = M[i][i];

        for (let j = 0; j < 2 * n; j++) {
            M[i][j] /= divisor;
        }

        for (let k = 0; k < n; k++) {
            if (k === i) continue;

            const factor = M[k][i];

            for (let j = 0; j < 2 * n; j++) {
                M[k][j] -= factor * M[i][j];
            }
        }
    }

    return M.map(row => row.slice(n));
}

function scalarMultiply(A, scalar) {
    return A.map(row => row.map(x => x * scalar));
}

function displayMatrixResult(M) {
    matrixResult = M;

    $("result").textContent = "Matrice calculée";
    $("status").textContent = `${M.length} × ${M[0].length}`;

    const container = document.createElement("div");
    container.className = "matrix-result-grid";
    container.style.gridTemplateColumns =
        `repeat(${M[0].length}, minmax(43px, auto))`;

    M.forEach(row => {
        row.forEach(value => {
            const span = document.createElement("span");
            span.textContent = formatNumber(value);
            container.appendChild(span);
        });
    });

    $("matrixPreview").innerHTML = "";
    $("matrixPreview").appendChild(container);
}

function matrixOperation(operation) {
    try {
        const A = readMatrix("A", matrixRows, matrixCols);
        let B;
        let result;

        switch (operation) {
            case "add":
                B = readMatrix("B", matrixBRows, matrixBCols);
                result = addMatrices(A, B);
                displayMatrixResult(result);
                break;

            case "subtract":
                B = readMatrix("B", matrixBRows, matrixBCols);
                result = subtractMatrices(A, B);
                displayMatrixResult(result);
                break;

            case "multiply":
                B = readMatrix("B", matrixBRows, matrixBCols);
                result = multiplyMatrices(A, B);
                displayMatrixResult(result);
                break;

            case "transpose":
                displayMatrixResult(transposeMatrix(A));
                break;

            case "determinant":
                displayScalar(determinant(A));
                break;

            case "trace":
                displayScalar(traceMatrix(A));
                break;

            case "inverse":
                displayMatrixResult(inverseMatrix(A));
                break;

            case "scalar":
                const scalar = Number(prompt("Entre le nombre multiplicateur :"));
                if (!Number.isFinite(scalar)) {
                    throw new Error("Nombre invalide.");
                }
                displayMatrixResult(scalarMultiply(A, scalar));
                break;
        }

        $("expression").textContent = "Opération : " + operation.toUpperCase();

    } catch (error) {
        $("result").textContent = "Erreur";
        $("status").textContent = error.message;
    }
}

function displayScalar(value) {
    $("result").textContent = formatNumber(value);
    $("status").textContent = "Résultat scalaire";
    $("matrixPreview").textContent = formatNumber(value);
}

function renderMatrixKeys() {
    const operations = [
        ["A + B", "add"],
        ["A − B", "subtract"],
        ["A × B", "multiply"],
        ["Aᵀ", "transpose"],
        ["det(A)", "determinant"],
        ["Tr(A)", "trace"],
        ["A⁻¹", "inverse"],
        ["k × A", "scalar"]
    ];

    operations.forEach(([label, operation]) => {
        const button = document.createElement("button");

        button.className = "key operation";
        button.textContent = label;

        button.addEventListener("click", () => {
            matrixOperation(operation);
        });

        $("keypad").appendChild(button);
    });
}


/* ==========================================
   6. HISTORIQUE
========================================== */

function addHistory(operation, value) {
    const item = document.createElement("div");
    item.className = "history-item";

    const left = document.createElement("span");
    left.textContent = operation;

    const right = document.createElement("span");
    right.textContent = value;

    item.append(left, right);
    $("historyList").prepend(item);
}

$("clearHistory").addEventListener("click", () => {
    $("historyList").innerHTML = "";
});


/* ==========================================
   7. CLAVIER PHYSIQUE
========================================== */

document.addEventListener("keydown", event => {
    if (currentMode !== "scientific") return;

    if (event.target.matches("input, select")) return;

    if (/^[0-9.]$/.test(event.key)) {
        scientificAction(event.key);
    } else if (["+", "-", "*", "/", "(", ")", "%", "^"].includes(event.key)) {
        scientificAction(event.key);
    } else if (event.key === "Enter") {
        scientificAction("=");
    } else if (event.key === "Backspace") {
        scientificAction("DEL");
    } else if (event.key === "Escape") {
        scientificAction("AC");
    }
});


/* ==========================================
   8. INITIALISATION
========================================== */

renderMode();

