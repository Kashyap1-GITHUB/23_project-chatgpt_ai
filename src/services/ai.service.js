const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
    apiKey: process.env.AI_KEY
});

async function aiganaretar(message, history) {

    console.log("MESSAGE:", message);
    console.log("HISTORY:", history);


    const interaction = await ai.interactions.create({
        model: "gemini-3.8-flash",
        input: [
            ...history,
            {
                type: "user_input",
                content: [
                    {
                        type: "text",
                        text: message
                    }
                ]
            }],
        system_instruction: "always give me answers in one."
    });

    return interaction.output_text;
}

module.exports = aiganaretar;   