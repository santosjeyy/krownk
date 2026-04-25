import React from "react";

function normalizeColor(color) {
    if (!color) return null;

    const c = color.toLowerCase().trim();

    const map = {
        preto: "#000000",
        black: "#000000",

        branco: "#ffffff",
        white: "#ffffff",

        "off-white": "#f8f5e6",
        offwhite: "#f8f5e6",
        creme: "#f8f5e6",

        bege: "#d8c9a3",
        beige: "#d8c9a3",

        cinza: "#777777",
        gray: "#777777",
        grey: "#777777",

        vermelho: "#ff0000",
        red: "#ff0000",

        azul: "#0066ff",
        blue: "#0066ff",

        verde: "#00ff66",
        green: "#00ff66"
    };

    // se já for código hexadecimal tipo #fff ou #ffffff
    if (c.startsWith("#")) return c;

    return map[c] || null;
}

export default function ColorOption({ color, selected, onClick }) {
    const hex = normalizeColor(color);

    return (
        <button
            onClick={onClick}
            style={{
                border: selected ? "2px solid red" : "1px solid #333",
                background: "#111",
                borderRadius: 12,
                padding: "8px 12px",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: 10,
                color: "#fff",
                fontSize: 13
            }}
        >
            <div
                style={{
                    width: 18,
                    height: 18,
                    borderRadius: "50%",
                    background: hex ? hex : "#222",
                    border: hex === "#ffffff" ? "1px solid #999" : "1px solid #000"
                }}
            />

            <span style={{ textTransform: "capitalize" }}>
                {color}
            </span>
        </button>
    );
}