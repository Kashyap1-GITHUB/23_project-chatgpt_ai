const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
    apiKey: process.env.AI_KEY
});

async function aiganaretar(history) {

    // console.log("MESSAGE:", message);
    console.log("HISTORY:", history);


    const interaction = await ai.interactions.create({
        model: "gemini-3.8-flash",
        input: [
            ...history,
        ],
        system_instruction: "always give me answers in one."
    });


    return interaction.output_text;
}

async function vectoregaretion(params) {

    const response = await ai.models.embedContent({
        model: 'gemini-embedding-2',
        contents: params,
        config: { outputDimensionality: 768 },
    });
    const embeddingLength = response.embeddings[0].values;

    return embeddingLength
}

module.exports = {
    aiganaretar,
    vectoregaretion
};