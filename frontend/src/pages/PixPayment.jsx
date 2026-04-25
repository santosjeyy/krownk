import React, { useState } from "react";
import { asaasApi } from "../services/asaasApi";

export default function PixPayment() {
    const [form, setForm] = useState({
        name: "",
        cpfCnpj: "",
        email: "",
        phone: "",
        value: 0,
        description: "Pedido KRØWNK",
    });

    const [loading, setLoading] = useState(false);
    const [payment, setPayment] = useState(null);
    const [qrcode, setQrcode] = useState(null);

    function handleChange(e) {
        setForm({ ...form, [e.target.name]: e.target.value });
    }

    async function handleCreatePix() {
        try {
            setLoading(true);

            // cria cobrança PIX
            const res = await asaasApi.post("/pix", {
                ...form,
                value: Number(form.value),
            });

            setPayment(res.data);

            // pega qrcode
            const qrRes = await asaasApi.get(`/pix/qrcode/${res.data.id}`);
            setQrcode(qrRes.data);

        } catch (err) {
            console.error(err);
            alert("Erro ao criar cobrança PIX no ASAAS");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div style={{ paddingTop: 120, minHeight: "80vh", paddingBottom: 80 }}>
            <div className="container" style={{ maxWidth: 720 }}>
                <h1 style={{ fontFamily: "var(--font-display)", fontSize: "2.2rem", fontWeight: 900 }}>
                    Pagamento PIX
                </h1>

                <p style={{ color: "var(--white-dim)", marginTop: 10 }}>
                    Preencha seus dados para gerar o QR Code de pagamento.
                </p>

                <div style={{ marginTop: 40, display: "grid", gap: 14 }}>
                    <input className="input" name="name" placeholder="Nome completo" value={form.name} onChange={handleChange} />
                    <input className="input" name="cpfCnpj" placeholder="CPF/CNPJ" value={form.cpfCnpj} onChange={handleChange} />
                    <input className="input" name="email" placeholder="E-mail" value={form.email} onChange={handleChange} />
                    <input className="input" name="phone" placeholder="Telefone" value={form.phone} onChange={handleChange} />
                    <input className="input" name="value" placeholder="Valor (ex: 199.90)" value={form.value} onChange={handleChange} />

                    <button
                        className="btn btn-gold"
                        style={{ marginTop: 10 }}
                        onClick={handleCreatePix}
                        disabled={loading}
                    >
                        {loading ? "Gerando..." : "Gerar PIX"}
                    </button>
                </div>

                {payment && (
                    <div style={{ marginTop: 40, padding: 20, border: "1px solid rgba(245,197,24,0.2)", borderRadius: 10 }}>
                        <h3 style={{ fontWeight: 800, marginBottom: 10 }}>Cobrança criada!</h3>
                        <p style={{ color: "var(--white-dim)" }}>ID: {payment.id}</p>
                        <p style={{ color: "var(--white-dim)" }}>Valor: R$ {payment.value}</p>
                    </div>
                )}

                {qrcode && (
                    <div style={{ marginTop: 30, textAlign: "center" }}>
                        <h3 style={{ fontWeight: 800, marginBottom: 12 }}>QR Code PIX</h3>

                        <img
                            src={`data:image/png;base64,${qrcode.encodedImage}`}
                            alt="QR Code PIX"
                            style={{ maxWidth: 280, borderRadius: 10 }}
                        />

                        <p style={{ marginTop: 20, fontSize: "0.85rem", color: "var(--white-dim)" }}>
                            Copia e Cola:
                        </p>

                        <textarea
                            readOnly
                            value={qrcode.payload}
                            style={{
                                width: "100%",
                                marginTop: 10,
                                padding: 14,
                                background: "#0a0a0a",
                                color: "#fff",
                                border: "1px solid rgba(245,197,24,0.25)",
                                borderRadius: 10,
                                minHeight: 110,
                                fontSize: "0.85rem"
                            }}
                        />

                        <button
                            className="btn btn-outline-gold"
                            style={{ marginTop: 14 }}
                            onClick={() => navigator.clipboard.writeText(qrcode.payload)}
                        >
                            Copiar código PIX
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}