// RAG and Microsoft Fabric Integration – STN
window.PORTFOLIO_PROJECTS = window.PORTFOLIO_PROJECTS || [];
window.PORTFOLIO_PROJECTS.push({
    title: 'Microsoft Fabric and RAG Integration',

    summary: `Development of an integration architecture connecting Microsoft Fabric OneLake to Azure AI Search and Azure OpenAI, enabling document retrieval through a RAG-based assistant. The solution combines managed identities, automated document indexation, embedding generation, and scheduled index updates.`,

    description: `Development and documentation of an integration architecture for the Brazilian National Treasury (STN), enabling natural-language queries over documents stored in Microsoft Fabric OneLake.

    The solution uses Microsoft Fabric as the document source and Azure AI Search as the retrieval layer for a RAG-based assistant. The chatbot architecture was based on Microsoft's Azure OpenAI and Azure AI Search accelerator, adapted to support document retrieval from a Fabric Lakehouse.

    The integration involved configuring managed identities and permissions between Azure AI Search and Microsoft Fabric, defining data sources, search indexes, skillsets, and indexers. The indexing pipeline extracts document content, splits text into chunks, generates vector embeddings through Azure OpenAI, and stores the resulting representations alongside document metadata.

    A major technical challenge was integrating services with different authentication mechanisms, data structures, and access requirements while maintaining compatibility with the underlying RAG application. The architecture also addressed document ingestion, periodic index updates, and synchronization limitations.

    The project included the preparation of a detailed technical deployment guide covering architecture, resource configuration, authentication, indexing, and operational considerations.`,

    tech: ['Microsoft Fabric', 'OneLake', 'Azure AI Search', 'Azure OpenAI', 'RAG', 'Embeddings', 'Azure App Service', 'Data Engineering'],

    sub_topic: 'Kumulus',

    outcomes: `Delivered a documented and reproducible integration architecture connecting Microsoft Fabric to a RAG application through Azure AI Search. The proposed architecture enables periodic document indexing and reduces the need for manual ingestion workflows, providing a foundation for natural-language access to enterprise knowledge stored in Fabric.`,
});