
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const { Resend } = require("resend");
const Stripe = require("stripe");

const app = express();
const PORT = process.env.PORT || 3000;

// ==========================================
// CONFIGURAÇÕES
// ==========================================

if (!process.env.RESEND_API_KEY) {
  console.error("ERRO: Chave do Resend não encontrada.");
  process.exit(1);
}

if (!process.env.STRIPE_SECRET_KEY) {
  console.error("ERRO: Chave secreta da Stripe não encontrada.");
  process.exit(1);
}

if (!process.env.STRIPE_WEBHOOK_SECRET) {
  console.error("ERRO: Segredo do webhook não encontrado.");
  process.exit(1);
}

const resend = new Resend(process.env.RESEND_API_KEY);
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

const pdfPath = path.join(
  __dirname,
  "products",
  "prompts-comerciales.pdf"
);

// Controle temporário de eventos processados.
// Em produção, substituir por banco de dados.
const processedSessions = new Set();
const processingSessions = new Set();
const recoverySentSessions = new Set();

// Compra de teste já realizada
const TEST_SESSION_ID =
  "cs_test_a0CA2dvLcHCYqEAYw0ZviRBzaJzGTT7HJpLYcxDjKj7h4fjvngweU3sN34";

const TEST_CUSTOMER_EMAIL = "guilherme.sodreb@gmail.com";

const EMAIL_SENDER =
  "AI Skills Academy <onboarding@resend.dev>";

// ==========================================
// FUNÇÃO DE ENVIO DO PRODUTO
// ==========================================

async function sendProductEmail(customerEmail) {
  if (!fs.existsSync(pdfPath)) {
    throw new Error("Arquivo PDF não encontrado na pasta products.");
  }

  const pdfBuffer = fs.readFileSync(pdfPath);

  const { data, error } = await resend.emails.send({
    from: EMAIL_SENDER,
    to: [customerEmail],
    subject: "Seu guia - AI Skills Academy",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto;">
        <h1 style="color: #2563EB;">AI Skills Academy</h1>
        <h2>Obrigado pela sua compra!</h2>
        <p>Olá!</p>
        <p>Seu pagamento foi confirmado e seu guia está anexado.</p>
        <p><strong>Prompts Comerciales con Inteligencia Artificial</strong></p>
        <p>Obrigado por escolher a AI Skills Academy!</p>
        <hr />
        <p style="color: #64748B; font-size: 12px;">
          AI Skills Academy - Learn AI. Work Smarter.
        </p>
      </div>
    `,
    attachments: [
      {
        filename: "prompts-comerciales.pdf",
        content: pdfBuffer,
        contentType: "application/pdf",
      },
    ],
  });

  if (error) {
    throw new Error(error.message);
  }

  return data;
}

// ==========================================
// WEBHOOK STRIPE
// Esta rota precisa vir antes do express.json()
// ==========================================

app.post(
  "/api/stripe/webhook",
  express.raw({ type: "application/json" }),
  async (req, res) => {
    const signature = req.headers["stripe-signature"];

    let event;

    try {
      event = stripe.webhooks.constructEvent(
        req.body,
        signature,
        process.env.STRIPE_WEBHOOK_SECRET
      );
    } catch (error) {
      console.error("Assinatura inválida:", error.message);

      return res.status(400).send(
        `Webhook Error: ${error.message}`
      );
    }

    if (event.type !== "checkout.session.completed") {
      return res.json({ received: true });
    }

    const session = event.data.object;
    const sessionId = session.id;

    if (session.payment_status !== "paid") {
      console.log("Pagamento ainda não confirmado:", sessionId);
      return res.json({ received: true });
    }

    if (processedSessions.has(sessionId)) {
      console.log("Sessão já processada:", sessionId);
      return res.json({ received: true });
    }

    if (processingSessions.has(sessionId)) {
      console.log("Sessão já está sendo processada:", sessionId);
      return res.status(409).json({
        success: false,
        error: "Compra em processamento."
      });
    }

    processingSessions.add(sessionId);

    try {
      const customerEmail =
        session.customer_details?.email ||
        session.customer_email;

      if (!customerEmail) {
        throw new Error("E-mail do comprador não encontrado.");
      }

      console.log("Pagamento confirmado!");
      console.log("Comprador:", customerEmail);
      console.log("Sessão:", sessionId);

      const emailData = await sendProductEmail(customerEmail);

      processedSessions.add(sessionId);

      console.log("PDF enviado com sucesso!");
      console.log("ID do e-mail:", emailData.id);

      return res.json({ received: true });

    } catch (error) {
      console.error("Erro ao processar compra:", error.message);

      return res.status(500).json({
        success: false,
        error: "Falha ao enviar o produto."
      });

    } finally {
      processingSessions.delete(sessionId);
    }
  }
);

// ==========================================
// MIDDLEWARES GERAIS
// ==========================================

app.use(cors());
app.use(express.json());

// ==========================================
// ROTA INICIAL
// ==========================================

app.get("/", (req, res) => {
  res.send("AI Skills Academy - Backend funcionando!");
});

// ==========================================
// RECUPERAR COMPRA DE TESTE
// Rota temporária: somente para a sessão
// e o e-mail de teste definidos acima.
// ==========================================

app.post("/admin/resend-test-purchase", async (req, res) => {
  try {
    if (recoverySentSessions.has(TEST_SESSION_ID)) {
      return res.status(409).json({
        success: false,
        error: "O PDF desta compra já foi enviado por esta rota."
      });
    }

    const session = await stripe.checkout.sessions.retrieve(
      TEST_SESSION_ID
    );

    if (session.payment_status !== "paid") {
      return res.status(400).json({
        success: false,
        error: "Pagamento não confirmado pela Stripe."
      });
    }

    const customerEmail =
      session.customer_details?.email ||
      session.customer_email;

    if (customerEmail !== TEST_CUSTOMER_EMAIL) {
      return res.status(403).json({
        success: false,
        error: "E-mail diferente do autorizado para o teste."
      });
    }

    console.log("Compra de teste confirmada!");
    console.log("Comprador:", customerEmail);

    const emailData = await sendProductEmail(customerEmail);

    recoverySentSessions.add(TEST_SESSION_ID);

    console.log("PDF da compra de teste enviado!");
    console.log("ID do e-mail:", emailData.id);

    return res.json({
      success: true,
      message: "PDF enviado com sucesso!",
      emailId: emailData.id
    });

  } catch (error) {
    console.error("Erro na recuperação:", error.message);

    return res.status(500).json({
      success: false,
      error: "Não foi possível recuperar a compra."
    });
  }
});

// ==========================================
// TESTE SIMPLES DE E-MAIL
// ==========================================

app.post("/test-email", async (req, res) => {
  try {
    const { data, error } = await resend.emails.send({
      from: EMAIL_SENDER,
      to: [TEST_CUSTOMER_EMAIL],
      subject: "Teste de envio - AI Skills Academy",
      html: `
        <h1>AI Skills Academy</h1>
        <h2>Teste de envio realizado!</h2>
        <p>Nosso sistema de e-mail está funcionando.</p>
      `,
    });

    if (error) {
      return res.status(400).json({
        success: false,
        error: error.message,
      });
    }

    return res.json({
      success: true,
      message: "E-mail enviado com sucesso!",
      emailId: data.id,
    });

  } catch (error) {
    console.error("Erro no teste de e-mail:", error.message);

    return res.status(500).json({
      success: false,
      error: "Erro interno no envio.",
    });
  }
});

// ==========================================
// TESTE DE ENVIO DO PDF
// ==========================================

app.post("/test-email-pdf", async (req, res) => {
  try {
    const emailData = await sendProductEmail(TEST_CUSTOMER_EMAIL);

    return res.json({
      success: true,
      message: "E-mail com PDF enviado com sucesso!",
      emailId: emailData.id,
    });

  } catch (error) {
    console.error("Erro no teste do PDF:", error.message);

    return res.status(500).json({
      success: false,
      error: "Erro ao enviar o PDF.",
    });
  }
});

// ==========================================
// INICIALIZAÇÃO DO SERVIDOR
// ==========================================

const server = app.listen(PORT, "127.0.0.1", () => {
  console.log("--------------------------------------");
  console.log("AI SKILLS ACADEMY - BACKEND");
  console.log("--------------------------------------");
  console.log(`Servidor rodando em http://127.0.0.1:${PORT}`);
  console.log("Resend configurado.");
  console.log("Stripe configurada.");
  console.log("Webhook aguardando eventos.");
  console.log("--------------------------------------");
});

server.on("error", (error) => {
  console.error("Erro no servidor:", error);
});
