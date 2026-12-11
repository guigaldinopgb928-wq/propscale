import { router, protectedProcedure } from "../_core/trpc";
import { z } from "zod";
import { PDFDocument, PDFPage, rgb } from "pdf-lib";
import { storagePut } from "../storage";

export const contractsRouter = router({
  generateContract: protectedProcedure
    .input(
      z.object({
        propertyAddress: z.string(),
        propertyType: z.enum(["apartamento", "casa", "terreno", "comercial"]),
        propertyValue: z.number(),
        buyerName: z.string(),
        buyerCPF: z.string().optional(),
        sellerName: z.string(),
        sellerCPF: z.string().optional(),
        paymentTerms: z.string(),
        closingDate: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      try {
        // Create PDF document
        const pdfDoc = await PDFDocument.create();
        const page = pdfDoc.addPage([595, 842]); // A4 size
        const { width, height } = page.getSize();

        // Title
        page.drawText("CONTRATO DE COMPRA E VENDA DE IMÓVEL", {
          x: 50,
          y: height - 50,
          size: 16,
          color: rgb(0, 0, 0),
        });

        // Date
        const today = new Date().toLocaleDateString("pt-BR");
        page.drawText(`Data: ${today}`, {
          x: 50,
          y: height - 80,
          size: 10,
          color: rgb(0.5, 0.5, 0.5),
        });

        // Content
        let yPosition = height - 120;
        const lineHeight = 20;
        const pageMargin = 50;
        const contentWidth = width - 2 * pageMargin;

        const content = [
          "PARTES CONTRATANTES:",
          `Vendedor: ${input.sellerName}${input.sellerCPF ? ` - CPF: ${input.sellerCPF}` : ""}`,
          `Comprador: ${input.buyerName}${input.buyerCPF ? ` - CPF: ${input.buyerCPF}` : ""}`,
          "",
          "OBJETO DO CONTRATO:",
          `Imóvel: ${input.propertyType.toUpperCase()}`,
          `Endereço: ${input.propertyAddress}`,
          `Valor: R$ ${input.propertyValue.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`,
          "",
          "CONDIÇÕES DE PAGAMENTO:",
          `Forma: ${input.paymentTerms}`,
          input.closingDate ? `Data de Fechamento: ${input.closingDate}` : "",
          "",
          "CLÁUSULAS GERAIS:",
          "1. O vendedor garante ser o legítimo proprietário do imóvel.",
          "2. O comprador declara estar ciente de todas as condições do imóvel.",
          "3. O imóvel será entregue livre e desembaraçado.",
          "4. Todas as despesas de registro e cartório correm por conta do comprador.",
          "5. Este contrato é vinculativo para ambas as partes.",
          "",
          "Assinado em: _______________",
          "",
          `Vendedor: ________________________  Data: ${today}`,
          `Comprador: ________________________  Data: ${today}`,
          "",
          "⚠️ AVISO: Este contrato é um modelo padrão. Recomenda-se análise jurídica antes de assinar.",
        ];

        for (const line of content) {
          if (yPosition < 50) {
            // Add new page if needed
            const newPage = pdfDoc.addPage([595, 842]);
            yPosition = height - 50;
          }

          if (line.trim()) {
            page.drawText(line, {
              x: pageMargin,
              y: yPosition,
              size: line.startsWith("PARTES") || line.startsWith("OBJETO") || line.startsWith("CONDIÇÕES") || line.startsWith("CLÁUSULAS") ? 12 : 10,
              color: rgb(0, 0, 0),
            });
          }

          yPosition -= lineHeight;
        }

        // Save PDF to bytes
        const pdfBytes = await pdfDoc.save();

        // Upload to S3
        const fileName = `contrato_${input.propertyAddress.replace(/\s+/g, "_")}_${Date.now()}.pdf`;
        const { url } = await storagePut(
          `contracts/${ctx.user.id}/${fileName}`,
          pdfBytes,
          "application/pdf"
        );

        return {
          url,
          fileName,
          success: true,
        };
      } catch (error) {
        console.error("Error generating contract:", error);
        throw new Error("Erro ao gerar contrato");
      }
    }),
});
