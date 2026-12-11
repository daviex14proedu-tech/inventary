import express from "express";
import path from "path";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "5mb" }));

// Health Check Endpoint
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// AI Daily Inventory Analysis Endpoint
app.post("/api/reports/ai-summary", async (req, res) => {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({
        error: "API Key de Gemini no configurada en el servidor.",
      });
    }

    const { date, stats, movements, products } = req.body;

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });

    const lowStockItems = Array.isArray(products)
      ? products.filter((p: any) => p.currentStock <= p.minStock)
      : [];

    const promptText = `
Eres un Consultor Senior en Gestión de Inventarios y Operaciones para Pequeñas y Medianas Empresas (PyMES).
Analiza los siguientes datos de la jornada del día ${date} y genera un informe ejecutivo conciso, profesional y directo en idioma ESPAÑOL.

### DATOS DE LA JORNADA (${date}):
- Total Entradas (Compras/Reposiciones): ${stats?.totalInCount || 0} unidades (Valor: $${(stats?.totalInValue || 0).toFixed(2)})
- Total Salidas (Ventas): ${stats?.totalOutCount || 0} unidades (Ventas Totales: $${(stats?.totalOutSalesValue || 0).toFixed(2)})
- Margen Bruto Estimado del día: $${(stats?.totalOutSalesValue - stats?.totalOutCostValue || 0).toFixed(2)}
- Total de Movimientos Registrados: ${stats?.movementCount || 0}
- Artículos con bajo stock o agotados: ${lowStockItems.length}

### PRODUCTOS MÁS VENDIDOS HOY:
${
  stats?.topMovedProducts?.length > 0
    ? stats.topMovedProducts
        .map(
          (p: any) =>
            `- ${p.productName}: ${p.quantityOut} unidades ($${p.totalSales?.toFixed(2)})`
        )
        .join("\n")
    : "Sin ventas destacadas en la fecha."
}

### PRODUCTOS EN RIESGO DE AGOTARSE:
${
  lowStockItems.length > 0
    ? lowStockItems
        .map(
          (p: any) =>
            `- ${p.name} (SKU: ${p.sku}): Stock actual ${p.currentStock} ${p.unit} (Mínimo deseado: ${p.minStock})`
        )
        .join("\n")
    : "Todos los productos tienen niveles óptimos de stock."
}

### ESTRUCTURA DEL INFORME REQUERIDO (en Markdown):
1. 📊 **Evaluación General del Día**: Breve diagnóstico de las ventas y la rotación.
2. ⚠️ **Diagnóstico de Stock Crítico**: Alertas de productos agotados o a punto de agotarse.
3. 📦 **Sugerencias de Reaprovisionamiento**: Recomendación explícita de qué comprar y cuánto pedir a proveedores para los próximos días.
4. 💡 **Recomendación Operativa Clave**: 2 o 3 consejos prácticos para optimizar el inventario mañana.

Escribe con tono cordial, profesional y enfocado a negocios. Usa formato Markdown limpio con negritas y emojis.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: promptText,
    });

    const summaryMarkdown = response.text || "No se pudo generar el resumen.";

    res.json({
      summaryMarkdown,
      generatedAt: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error("Error al generar resumen con IA:", error);
    res.status(500).json({
      error: "Error interno al comunicarse con Gemini AI.",
      details: error?.message || String(error),
    });
  }
});

// Vite middleware / static files handling
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Servidor de Inventario Pyme corriendo en http://localhost:${PORT}`);
  });
}

startServer();
