// AI Infrastructure Training – Dell/NVIDIA
window.PORTFOLIO_PROJECTS = window.PORTFOLIO_PROJECTS || [];
window.PORTFOLIO_PROJECTS.push({
    title: 'NVIDIA AI Enterprise – Infrastructure Training',

    summary: `Development of a five-day technical training program in collaboration with Dell for ArcelorMittal's infrastructure teams, covering NVIDIA AI Enterprise, GPU virtualization, containerized AI workloads, inference services, monitoring, and troubleshooting. Deliverables included interactive laboratories, an operational runbook, and a custom LLM inference load-testing application.`,

    description: `Development of a comprehensive technical training program focused on the deployment, operation, and troubleshooting of AI infrastructure based on Dell PowerEdge servers and the NVIDIA AI Enterprise ecosystem.

    The training covered multiple layers of the AI infrastructure stack, including GPU hardware, server architecture, virtualization through GPU passthrough and vGPU, NVIDIA drivers, CUDA, Docker, NVIDIA Container Toolkit, NGC containers, NVIDIA NIM, and inference serving concepts with NVIDIA Triton.

    A major focus was helping infrastructure professionals identify failures across the different layers of an AI system, validate dependencies, interpret GPU metrics, analyze logs, and establish evidence-based troubleshooting procedures.

    The project included the development of five days of technical presentations, 12 intermediate interactive exercises, four consolidation laboratories, and an operational runbook. I also developed LLM Pulse, a Python-based application for inference validation and load testing, supporting concurrent requests and metrics such as throughput, tokens per second, error rates, and latency percentiles (P50, P95, and P99).`,

    tech: ['NVIDIA AI Enterprise', 'NVIDIA NIM', 'GPU Virtualization', 'Docker', 'Python', 'Linux', 'Model Serving', 'AI Infrastructure'],

    sub_topic: 'Kumulus',

    outcomes: `Delivered a structured five-day training program supported by 16 interactive laboratories, technical documentation, an operational runbook, and a custom inference testing tool. The materials were designed to help infrastructure teams independently validate AI environments, identify operational bottlenecks, troubleshoot failures, and establish consistent procedures for operating GPU-based AI workloads.`,
});