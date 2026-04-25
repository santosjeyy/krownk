const express = require("express");
const router = express.Router();
const asaas = require("../services/asaas");

// ===============================
// CRIAR COBRANÇA PIX
// ===============================
router.post("/pix", async (req, res) => {
    try {
        const { name, cpfCnpj, email, phone, value, description } = req.body;

        // 🔥 validação obrigatória
        if (!name || !cpfCnpj || !email || !phone || !value) {
            return res.status(400).json({
                error: "Campos obrigatórios faltando",
                required: ["name", "cpfCnpj", "email", "phone", "value"]
            });
        }

        // ===============================
        // LIMPEZA DE DADOS (SEGURA)
        // ===============================
        const cleanedPhone = String(phone || "").replace(/\D/g, "");
        const cleanedCpfCnpj = String(cpfCnpj || "").replace(/\D/g, "");
        const cleanValue = Number(value);

        // 🔥 validações fortes
        if (cleanedPhone.length < 10 || cleanedPhone.length > 11) {
            return res.status(400).json({
                error: "Telefone inválido",
                value: cleanedPhone
            });
        }

        if (cleanedCpfCnpj.length < 11 || cleanedCpfCnpj.length > 14) {
            return res.status(400).json({
                error: "CPF/CNPJ inválido"
            });
        }

        if (!cleanValue || cleanValue <= 0) {
            return res.status(400).json({
                error: "Valor inválido"
            });
        }

        // ===============================
        // CRIAR CLIENTE NO ASAAS
        // ===============================
        const customerRes = await asaas.post("/customers", {
            name,
            cpfCnpj: cleanedCpfCnpj,
            email,
            mobilePhone: cleanedPhone
        });

        const customerId = customerRes.data.id;

        // ===============================
        // CRIAR COBRANÇA PIX
        // ===============================
        const paymentRes = await asaas.post("/payments", {
            customer: customerId,
            billingType: "PIX",
            value: cleanValue,
            dueDate: new Date().toISOString().split("T")[0],
            description: description || "Pedido KRØWNK"
        });

        return res.json({
            success: true,
            customerId,
            payment: paymentRes.data
        });

    } catch (error) {
        console.error("Erro ASAAS PIX:", error.response?.data || error.message);

        return res.status(500).json({
            error: "Erro ao criar cobrança PIX",
            details: error.response?.data || error.message
        });
    }
});


// ===============================
// PEGAR QR CODE PIX
// ===============================
router.get("/pix/qrcode/:paymentId", async (req, res) => {
    try {
        const { paymentId } = req.params;

        const qrRes = await asaas.get(`/payments/${paymentId}/pixQrCode`);

        return res.json({
            success: true,
            qrcode: qrRes.data
        });

    } catch (error) {
        console.error("Erro ASAAS QRCode:", error.response?.data || error.message);

        return res.status(500).json({
            error: "Erro ao buscar QRCode",
            details: error.response?.data || error.message
        });
    }
});

module.exports = router;