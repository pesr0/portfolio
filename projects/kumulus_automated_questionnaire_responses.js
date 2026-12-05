// Automated Questionnaire Responses – Unifly
window.PORTFOLIO_PROJECTS = window.PORTFOLIO_PROJECTS || [];
window.PORTFOLIO_PROJECTS.push({
    title: 'RAG-Based Questionnaire Automation',

    summary: `Development of an AI-powered document automation workflow that generates answers to commercial and technical questionnaires using enterprise documentation. The solution processes Excel spreadsheets, retrieves relevant information through RAG, and returns completed questionnaires using Azure Functions, Azure AI Search, and Azure AI Foundry.`,

    description: `Development of an AI-powered workflow for Unifly, a company operating in the drone technology sector, to automate the preparation of responses to technical and commercial questionnaires submitted by prospective customers.

    Potential customers frequently submit Excel spreadsheets containing questions about the company's products, services, and technical capabilities. Answering these questionnaires manually requires employees to consult technical manuals and consolidate information across multiple documents.

    The solution uses a retrieval-augmented generation architecture in which company technical documentation is indexed in Azure AI Search. Users submit questionnaire spreadsheets through a custom interface, triggering a processing workflow hosted in Azure Functions.

    The workflow processes individual questions, retrieves relevant information from the indexed knowledge base, and generates contextualized answers using OpenAI models available through Azure AI Foundry. Azure Storage is used to manage the documents involved in the workflow.

    The final output preserves the Excel-based questionnaire format, with generated answers placed alongside the original questions, allowing the results to be incorporated into the existing commercial process without requiring users to adopt a separate conversational interface.`,

    tech: ['Azure Functions', 'Azure AI Foundry', 'Azure AI Search', 'Azure Storage', 'RAG', 'LLM', 'Document Automation', 'Excel'],

    sub_topic: 'Kumulus',

    outcomes: `The solution was designed to reduce the manual effort required to prepare technical and commercial questionnaire responses by reusing knowledge already available in enterprise documentation. Integrating generative AI directly into the existing spreadsheet-based workflow provides a practical approach to accelerating customer-facing processes while promoting consistency across responses.`,
});