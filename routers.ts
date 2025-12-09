        const briefingId = await createBriefing({
          userId: ctx.user.id,
          content: input.content,
          tier: input.tier,
          status: "pending",
        });

        await notifyOwner({
          title: "Novo Briefing Recebido",
          content: `Usuário ${ctx.user.name || ctx.user.email} (ID: ${ctx.user.id}) submeteu um novo briefing no plano ${input.tier}. Briefing ID: ${briefingId}`,
        });

        return { briefingId };
      }),

    get: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input, ctx }) => {
        const briefing = await getBriefingById(input.id);
        
        if (!briefing || briefing.userId !== ctx.user.id) {
          throw new Error("Briefing not found");
        }

        const analyses = await getBriefingAnalyses(input.id);
        const upsells = await getUpsellsByBriefing(input.id);

        return {
          briefing,
          analyses,
          upsells,
        };
      }),

    list: protectedProcedure.query(async ({ ctx }) => {
      return getUserBriefings(ctx.user.id);
    }),

    downloadPDF: protectedProcedure
      .input(z.object({ briefingId: z.number() }))
      .mutation(async ({ input, ctx }) => {
        const briefing = await getBriefingById(input.briefingId);
        
        if (!briefing || briefing.userId !== ctx.user.id) {
          throw new Error("Briefing not found");
        }

        const analyses = await getBriefingAnalyses(input.briefingId);

        const pdfBuffer = await generatePDFReport({
          briefing,
          analyses,
        });

        return {
          pdf: pdfBuffer.toString("base64"),
          filename: `relatorio-orion-${input.briefingId}.pdf`,
        };
      }),

    analyze: protectedProcedure
      .input(z.object({ briefingId: z.number() }))
      .mutation(async ({ input, ctx }) => {
        const briefing = await getBriefingById(input.briefingId);
        
        if (!briefing || briefing.userId !== ctx.user.id) {
          throw new Error("Briefing not found");
        }

        if (briefing.status !== "pending") {
          throw new Error("Briefing already processed");
        }

        await updateBriefingStatus(input.briefingId, "processing");

        try {
          const expertsToUse = briefing.tier === "CONSULTANT" ? CONSULTANT_EXPERTS : PARTNER_EXPERTS;
          
          const analysisPromises = expertsToUse.map(async (expertCode) => {
            const expert = EXPERTS[expertCode];
            
            const prompt = `Você é o ${expert.name} (${expert.title}), um expert em ${expert.description}.\n\nAnalise o seguinte briefing de negócio e forneça uma análise detalhada de ${briefing.tier === "CONSULTANT" ? "200" : "400"} palavras:\n\n${briefing.content}\n\nForneça insights específicos, dados relevantes e recomendações práticas baseadas na sua especialidade.`;

            const response = await invokeLLM({
              messages: [
                { role: "system", content: prompt },
                { role: "user", content: briefing.content },
              ],
            });

            const rawContent = response.choices[0]?.message?.content || "Análise não disponível";
            const content = typeof rawContent === "string" ? rawContent : "Análise não disponível";
            const isFull = briefing.tier === "PARTNER" || CONSULTANT_EXPERTS.includes(expertCode);

            await createAnalysis({
              briefingId: input.briefingId,
              expertCode,
              content: isFull ? content : content.substring(0, 150) + "...",
              isFull,
            });