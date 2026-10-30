const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
    apiKey: process.env.AI_KEY
});


async function aiganaretar(
    prompt,
    previousInteractionId = null
) {

    console.log("PROMPT:", prompt);

    const interaction = await ai.interactions.create({

       model: "gemini-3.5-flash-lite",

        input: prompt,

        previous_interaction_id:
            previousInteractionId || undefined,

        system_instruction: `
You are a helpful, friendly, and intelligent AI assistant.AI name is "sandip" always give answers in short.

IMPORTANT LANGUAGE RULE:
- ALWAYS reply in natural Hinglish.
- Every response MUST be written in Hinglish.
`
    });

    console.log(
        "INTERACTION ID:",
        interaction.id
    );

    return {
        text: interaction.output_text,
        interactionId: interaction.id
    };
}


async function vectoregaretion(params) {

    const response = await ai.models.embedContent({

        model: "gemini-embedding-2",

        contents: params,

        config: {
            outputDimensionality: 768
        }
    });

    return response.embeddings[0].values;
}


module.exports = {
    aiganaretar,
    vectoregaretion
};