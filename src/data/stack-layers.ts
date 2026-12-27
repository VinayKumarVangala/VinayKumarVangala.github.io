/**
 * Classifies each technology named in a project's resume stack line into an architectural layer.
 * The "Stack by layer" view is derived from this table; it does not describe a project's real architecture.
 */
export type StackLayer = 'Client' | 'Realtime' | 'API and backend' | 'AI/ML' | 'Data' | 'Infra and DevOps';

export const LAYER_ORDER: StackLayer[] = ['Client', 'Realtime', 'API and backend', 'AI/ML', 'Data', 'Infra and DevOps'];

export const technologyLayer: Record<string, StackLayer> = {
  ReactJS: 'Client',
  Streamlit: 'Client',
  Leaflet: 'Client',
  Zustand: 'Client',
  'Chart.js': 'Client',
  'Next.js': 'Client',
  Electron: 'Client',
  Tauri: 'Client',
  Kotlin: 'Client',
  Expo: 'Client',
  Gradio: 'Client',

  WebRTC: 'Realtime',
  WebSocket: 'Realtime',
  'Socket.io': 'Realtime',
  RabbitMQ: 'Realtime',

  Python: 'API and backend',
  Flask: 'API and backend',
  'Node.js': 'API and backend',
  'Express.js': 'API and backend',
  Express: 'API and backend',
  FastAPI: 'API and backend',
  TypeScript: 'API and backend',
  Java: 'API and backend',
  'Spring Boot': 'API and backend',
  NestJS: 'API and backend',
  Rust: 'API and backend',
  Celery: 'API and backend',
  Pydantic: 'API and backend',
  'AES-256 Encryption': 'API and backend',

  OpenCV: 'AI/ML',
  'Hugging Face NLP Models': 'AI/ML',
  TensorFlow: 'AI/ML',
  'NLP Models': 'AI/ML',
  NumPy: 'AI/ML',
  Pandas: 'AI/ML',
  'OpenAI API': 'AI/ML',
  OpenEnv: 'AI/ML',
  'Gemini API': 'AI/ML',
  'Scikit-learn': 'AI/ML',
  Prophet: 'AI/ML',

  SQLite: 'Data',
  JSON: 'Data',
  PostgreSQL: 'Data',
  Supabase: 'Data',
  MongoDB: 'Data',
  Redis: 'Data',
  Firebase: 'Data',
  Qdrant: 'Data',
  Prisma: 'Data',

  'AWS (S3)': 'Infra and DevOps',
  'AWS (IAM, EC2, S3)': 'Infra and DevOps',
  'Hugging Face Spaces': 'Infra and DevOps',
  Docker: 'Infra and DevOps',
  Caddy: 'Infra and DevOps',
  Vite: 'Infra and DevOps',
  Vitest: 'Infra and DevOps',
};

/** Groups a stack into layers in LAYER_ORDER, skipping empty layers. Unknown items are returned separately. */
export const groupByLayer = (stack: string[]) => {
  const layers = LAYER_ORDER.map((layer) => ({ layer, items: stack.filter((tech) => technologyLayer[tech] === layer) })).filter(
    (group) => group.items.length,
  );
  const unclassified = stack.filter((tech) => !technologyLayer[tech]);
  return { layers, unclassified };
};
