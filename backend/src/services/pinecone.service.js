const { Pinecone } = require("@pinecone-database/pinecone");

const pc = new Pinecone({
    apiKey: process.env.PINECONE_API_KEY
});



const index = pc.index("21-project-chat-gpt");


async function creatememory({ vectors, metadata, messageId }) {


    let data = {
        id: messageId,
        values: vectors,
        metadata: metadata
    }
  

    await index.upsert({
        records: [data]
    });

    console.log("Memory stored in Pinecone");
   
}


async function querymemory({
    queryvector,
    limit,
    metadata
}) {

    const options = {
        vector: queryvector,
        topK: limit,
        includeMetadata: true
    };

    if (metadata) {
        options.filter = metadata;
    }

    const result = await index.query(options);

    // console.log(result);

    return result;
}


module.exports = {
    creatememory,
    querymemory
};