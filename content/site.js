// Every word and number on the site lives here: the page, the search data and the chat assistant all read this file,
// so a fact can never again say one thing in one place and something else in another.
export const contact = {
  email: 'contact@wearesignalzero.tech', phone: '+91 93473 02648', address: 'HITEC City, Madhapur, Hyderabad 500081',
  linkedin: 'https://www.linkedin.com/in/eppa-sai-vardhan-reddy-5b71213a4', portfolio: 'https://saivardhanportfolio.wearesignalzero.tech',
};
export const nav = [['Services', '#services'], ['Work', '#case-studies'], ['Founder', '#founder'], ['How we work', '#process'], ['Questions', '#faq']];
// The page is a building at night, and scrolling is the lift. It starts on the roof and stops at every floor on the way down to zero.
export const floors = [['R', 'Roof', '#top'], ['9', 'AI agents', '#agents'], ['8', 'Data', '#data'], ['7', 'Automation', '#automation'], ['6', 'Finance', '#finance'], ['5', 'Web apps', '#web'], ['4', '3D', '#spatial'], ['3', 'Work', '#case-studies'], ['2', 'Studio', '#about'], ['1', 'How we work', '#process'], ['0', 'Start a project', '#discovery']];
export const hero = {
  title: 'AI, data and web software, built from zero.',
  text: 'Signal Zero is an engineering studio in Hyderabad. We design, build and support AI agents, data pipelines, dashboards and 3D web experiences for startups and growing businesses.',
};
export const about = {
  title: 'We build our own products, and we build for startups and businesses that want to grow.',
  text: 'Same team, same attention to detail: clean design, reliable delivery and friendly communication. So far that means 50+ projects delivered for 10+ clients, with 6 products of our own on the way.',
};
export const services = [
  { id: 'agents', floor: '9', wall: '#0e6e4c', ink: '#fff', alt: 'A woman asks “What is our refund policy?” A robot at a desk in front of a wall of files answers “30 days. It is on page 214.”',
    short: 'AI agents', title: 'AI agents that know your documents', text: 'Assistants trained on your data. They hold a conversation, answer questions from your documents and handle routine decisions.', tools: 'LangChain, GPT-4, Gemini, a vector database, Python', form: 'ai' },
  { id: 'data', floor: '8', wall: '#1530bd', ink: '#fff', alt: 'Twelve coloured pipes, labelled Excel, Orders, CRM, Stock and so on, run into one tank of glowing amber.',
    short: 'Data', title: 'One clean stream from every source', text: 'We design the pipelines, tune the warehouse and stream data in real time, from every source you have into one.', tools: 'Apache Spark, Airflow, dbt, Snowflake, Kafka', form: 'data' },
  { id: 'automation', floor: '7', wall: '#ffb636', ink: '#12163a', alt: 'Letters pass through a reading machine and a robot arm sorts them, while a man in an armchair drinks tea.',
    short: 'Automation', title: 'Routine work that runs itself', text: 'We automate the repeated steps, including reading and sorting documents, so nobody does them by hand.', tools: 'NLP, OCR, RPA, Dialogflow, Python', form: 'automation' },
  { id: 'finance', floor: '6', wall: '#a81733', ink: '#fff', alt: 'A trader at three screens under a large live price chart. A colleague watches with a glass of tea.',
    short: 'Finance', title: 'Live dashboards for markets', text: 'Real-time trading dashboards, financial analytics and algorithmic trading systems.', tools: 'Python, TensorFlow, D3.js, WebSocket, Redis', form: 'fintech' },
  { id: 'web', floor: '5', wall: '#ff7a5f', ink: '#12163a', alt: 'Two people build a web page as tall as a wall. One lowers the “Order now” button on a rope, the other paints.',
    short: 'Web apps', title: 'Web apps built around your work', text: 'Custom web applications with real-time features, from the first screen to the database behind it.', tools: 'Next.js, React, Node.js, PostgreSQL, MongoDB', form: 'fullstack' },
  { id: 'spatial', floor: '4', wall: '#a893f5', ink: '#12163a', alt: 'Two people look at a model of a building on a table, under a lamp. The drawing of it hangs on the wall.',
    short: '3D', title: '3D that opens in a browser', text: 'Products, buildings and places people can turn, open and explore, with nothing to install.', tools: 'Three.js, Spline, WebGL, Blender, GSAP', form: '3d' },
];
export const work = {
  title: 'What we have built',
  feature: {
    title: 'A hospital blueprint you can walk around', text: 'An architecture firm needed to show complex layouts to people who don’t own 3D software. We turned the drawings into two models that open in any browser.',
    models: [{ src: '/models/hospital_waiting_room.glb', poster: '/work/hospital-room.webp', name: 'Waiting area', from: '215deg 60deg 88%' }, { src: '/models/modern_building.glb', poster: '/work/hospital-building.webp', name: 'The building', from: '35deg 62deg 86%' }],
  },
  // Real client websites, shown as large pictures that open the site. Leave this empty until the owner AND the client have said yes. Example:
  // { name: 'Client name', text: 'What we built, in one line.', url: 'https://…', image: '/work/client-name.webp' }   (a 1400 x 875 picture of the site)
  live: [],
  projects: [
    { photo: 'trader', alt: 'Hands on a laptop at night, with price charts on two screens', title: 'A prediction engine for live markets', text: 'Three models working together on real-time stock data.', number: '84%', means: 'directional accuracy', problem: 'The client had 50GB of market history and needed predictions in under a second while markets were open.', answer: 'We combined LSTM, Random Forest and Gradient Boosting models and fed them live market data. Answers come back in under 200 milliseconds.', tools: 'Python, TensorFlow, Kafka, Redis, React' },
    { photo: 'stock', alt: 'A man checks a delivery list between shelves of parcels', title: 'Twelve data sources, one pipeline', text: 'Automated data processing for an operations company.', number: '70%', means: 'faster processing', problem: 'The data sat in 12 places, from legacy systems to Excel files, with no shared structure.', answer: 'We built a pipeline that recognises each source, checks the quality of the data and reports on itself live. Nobody touches it by hand.', tools: 'Airflow, dbt, Snowflake, Python, Docker, Power BI' },
    { photo: 'doctor', alt: 'A clinician shows a patient something on a tablet', title: 'An assistant that reads 10,000 medical documents', text: 'Patient support for a healthcare provider.', number: '96%', means: 'answer relevance', problem: 'Patients needed accurate answers from a very large medical library, with strict control over who can see what.', answer: 'We built a private search-and-answer system with access controls. It cut the support load by 40%.', tools: 'LangChain, Pinecone, GPT-4, FastAPI, React, AWS' },
  ],
};
export const process = {
  title: 'Six steps, from idea to support.',
  steps: [['Idea', 'We talk it through and sharpen it.'], ['Scope', 'We agree what gets built, and in what order.'], ['Design', 'We design screens people understand at once.'], ['Build', 'We write clean code on a base that can grow.'], ['Launch', 'We test it hard, then put it live.'], ['Support', 'We maintain it and keep improving it.']],
};
export const founder = {
  title: 'Led by Eppa Sai Vardhan Reddy',
  text: 'Sai Vardhan founded Signal Zero and leads its engineering. He is a published AI researcher (IEEE ICOECA 2025 and IRJMETS 2025), won second prize worldwide in the NASA Space Settlement Design Contest in 2018, and has worked on AI projects for T-SAT, Government of Telangana.',
  photo: '/photos/founder.webp',
};
export const questions = [
  ['What does Signal Zero do?', 'We are an AI and software engineering studio. We build custom AI agents, automated data pipelines, real-time dashboards and complete web applications for startups and growing companies.'],
  ['What can you build for us?', 'Six kinds of work: AI agents that answer from your documents, data pipelines, workflow automation, finance and trading dashboards, web applications, and interactive 3D for the browser.'],
  ['What results have you had?', 'Data processing that runs 70% faster across 12 sources, 84% directional accuracy on a stock prediction engine, and 96% answer relevance over more than 10,000 medical documents.'],
  ['How do you stop an AI agent making things up?', 'It answers from your own documents. It searches them first, builds the answer from what it finds, and works inside strict limits on what it may say. That removes most wrong answers, though no system removes them all.'],
  ['Who leads the engineering?', 'Eppa Sai Vardhan Reddy, the founder. He is a published AI researcher (IEEE ICOECA 2025 and IRJMETS 2025) and a NASA Space Settlement Design Contest second prize winner.'],
  ['How does a project start?', 'Send the form below. We read it and reply within 24 hours. From there the work runs in six steps, from idea to support.'],
];
export const start = { title: 'Tell us what you need built.', text: 'Four short steps. We reply within 24 hours.' };
// Free photos under the Pexels licence, which allows use on a company site. The people in them are not clients.
export const credits = 'Ajay Singh, Hrishav Jha, Sairam Rasa, Mehedi Hasan, Tima Miroshnichenko and Cedric Fauntleroy';
