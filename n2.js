const result = document.getElementById("result");
const history = document.getElementById("history");

let isDegree = true;

function append(value) {
    if (result.value === "0") {
        result.value = value;
    } else {
        result.value += value;
    }
}

function clearAll() {
    result.value = "0";
    history.innerText = "";
}

function deleteLast() {
    result.value = result.value.slice(0, -1) || "0";
}

function toggleMode() {
    isDegree = !isDegree;

    document.getElementById("mode").innerText =
        isDegree ? "DEG" : "RAD";
}

function factorial(n) {
    if (!Number.isInteger(n) || n < 0 || n > 170) {
        throw Error("Invalid factorial");
    }

    let answer = 1;

    for (let i = 2; i <= n; i++) {
        answer *= i;
    }

    return answer;
}

function calculate() {
    try {
        let expression = result.value;

        // Convert symbols
        expression = expression.replace(/π/g, "Math.PI");
        expression = expression.replace(/\be\b/g, "Math.E");
        expression = expression.replace(/\^/g, "**");

        // Trigonometry
        expression = expression.replace(
            /\b(sin|cos|tan)\(/g,
            (match, fn) => {
                return isDegree
                    ? `Math.${fn}(Math.PI/180*(`
                    : `Math.${fn}(`;
            }
        );

        // Inverse trigonometry
        expression = expression.replace(
            /\b(asin|acos|atan)\(/g,
            (match, fn) => {
                return isDegree
                    ? `(180/Math.PI*Math.${fn}(`
                    : `Math.${fn}(`;
            }
        );

        expression = expression.replace(
            /\bsqrt\(/g, "Math.sqrt("
        );

        expression = expression.replace(
            /\blog\(/g, "Math.log10("
        );

        expression = expression.replace(
            /\bln\(/g, "Math.log("
        );

        expression = expression.replace(
            /(\d+)!/g, "factorial($1)"
        );

        expression = expression.replace(
            /(\d+(?:\.\d+)?)%/g, "($1/100)"
        );

        // Safe character validation
        if (!/^[0-9+\-*/().\sA-Za-z]*$/.test(expression)) {
            throw Error("Invalid expression");
        }

        const allowed = [
            "Math.PI", "Math.E", "Math.sin",
            "Math.cos", "Math.tan", "Math.asin",
            "Math.acos", "Math.atan", "Math.sqrt",
            "Math.log10", "Math.log", "factorial"
        ];

        const words = expression.match(/[A-Za-z.]+/g) || [];

        for (const word of words) {
            if (!allowed.some(item => item === word)) {
                throw Error("Invalid input");
            }
        }

        const answer = Function(
            "Math", "factorial",
            `"use strict"; return (${expression})`
        )(Math, factorial);

        if (!Number.isFinite(answer)) {
            throw Error("Math Error");
        }

        history.innerText = result.value + " =";

        result.value = Number(answer.toPrecision(12)).toString();

    } catch (error) {
        result.value = "Error";
    }
}