# Med.ai - Your AI Health Companion

Med.ai is a smart health assistant designed to help you stay on top of your well-being. It combines a personal health dashboard with an AI-powered medical chat to give you instant insights into your health data in a simple, friendly way.

### Key Features

- **Health Dashboard:** Monitor heart rate, step count, sleep patterns, and hydration levels through easy-to-read interactive charts.
- **AI Medical Assistant:** Chat with a helpful AI that can answer health questions, explain medical terms, and provide empathetic guidance.
- **Chest X-Ray Classification:** Integrated ML capabilities to analyze chest X-rays for potential disease identification.
- **Voice Integration:** Built-in voice recognition for hands-free interaction and response playback.
- **Health Records:** Digital log for medical metrics, body measurements, and upcoming doctor appointments.
- **Export to PDF:** Generate and download health summaries to share with healthcare professionals.
- **Responsive Design:** Optimized for mobile, tablet, and desktop with light/dark mode support.

### Technical Stack

#### Frontend

- **React & TypeScript:** Core framework for a robust and type-safe user interface.
- **Vite:** High-performance build tool and development server.
- **Tailwind CSS:** Utility-first CSS framework for modern, responsive styling.
- **Framer Motion:** Smooth animations and transitions.
- **Recharts:** Composable charting library for health data visualization.
- **React Router:** Handling navigation across multiple dashboard views and pages.
- **Lucide React:** Beautiful, consistent iconography.
- **jsPDF & AutoTable:** Client-side PDF generation for health reports.

#### Machine Learning Backend

- **DenseNet Architecture:** The ML backend utilizes a **DenseNet** (Densely Connected Convolutional Networks) architecture specifically optimized for medical imaging.
- **Disease Classification:** Designed to identify and classify multiple conditions from chest X-ray images.
- **Dataset:** Trained and validated using the **Kaggle NIH Chest X-ray Dataset**, ensuring high-quality data sourcing for disease classification.

#### Architecture

- **State Management:** React Hooks and Context API for theme and user data preference management.
- **Local Persistence:** Uses Browser Local Storage to keep your health data and chat history secure on your device.
- **AI Integration:** Powered by Google's Gemini AI for natural language processing and medical information retrieval.

### Getting Started

1. **Clone the repository:**
   ```bash
   git clone https://github.com/prabhjot0109/medai-webapp.git
   ```
2. **Install dependencies:**
   ```bash
   bun install
   ```
3. **Run the development server:**
   ```bash
   bun run dev
   ```
4. **Build for production:**
   ```bash
   bun run build
   ```
