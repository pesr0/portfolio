// Engineering Proposal Classification – Entrust
window.PORTFOLIO_PROJECTS = window.PORTFOLIO_PROJECTS || [];
window.PORTFOLIO_PROJECTS.push({
    title: 'LLM-Based Engineering Proposal Classification',

    summary: `Development of a document classification proof of concept to identify engineering proposals related to gas infrastructure and operations. The pipeline integrates Microsoft SharePoint, structured DOCX parsing, business-oriented classification rules, and lightweight open-weight LLM inference through Ollama.`,

    description: `Development of an automated document processing and classification pipeline for an engineering company seeking to identify gas-related projects within its historical proposal repository.

    The pipeline retrieves DOCX files from Microsoft SharePoint through the Microsoft Graph API and extracts structured content from paragraphs, tables, and text boxes. Instead of submitting entire documents to an LLM, the system identifies and prioritizes sections that describe the actual scope of the proposed work, such as executive summaries and project descriptions.

    The selected content is divided into manageable chunks and processed by a lightweight open-weight language model hosted on a remote virtual machine through Ollama. Classification rules distinguish gas-related projects, unrelated projects, and inconclusive cases based on the available evidence.

    One of the main technical challenges was differentiating proposals that genuinely involved gas engineering from documents that merely mentioned gas-related activities, previous projects, or employee qualifications. The solution combines deterministic document processing with LLM-based semantic classification, reducing unnecessary inference while maintaining traceability.

    Classification results, selected document sections, processing times, and individual decisions are recorded in structured JSON and CSV files for subsequent analysis and validation.`,

    tech: ['Python', 'Ollama', 'Qwen', 'Microsoft Graph', 'SharePoint', 'Document Processing', 'LLM', 'Classification'],

    sub_topic: 'Kumulus',

    outcomes: `Delivered a functional proof of concept for automated engineering proposal classification using lightweight LLM inference. The approach reduces unnecessary document processing by selectively analyzing relevant sections and provides traceable classification results for human validation. Initial batch executions demonstrated the feasibility of processing proposals without relying on commercial LLM APIs, establishing a foundation for broader document classification and historical project mapping.`,
});