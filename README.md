# AI Doctor - Virtual Medical Assistant

A full-stack AI-powered medical consultation web application with voice and text interaction capabilities. Built with Next.js, React, Node.js, and PostgreSQL.

## 🏥 Features

### Frontend
- **Interactive Doctor Avatar**: Animated facial expressions that change based on emotions (friendly, concerned, serious, thinking)
- **Dual Input Methods**: 
  - Text input through chat interface
  - Voice input using Web Speech API
- **Real-time Chat**: Medical consultation log with timestamp tracking
- **Responsive Design**: Modern, mobile-friendly UI with Tailwind CSS

### Backend
- **AI-Powered Responses**: OpenAI GPT-4 integration for medical advice
- **Medical Guardrails**: Ensures conversations stay focused on medical topics
- **Database Integration**: PostgreSQL for secure patient consultation history
- **Text-to-Speech**: Ready for ElevenLabs or Amazon Polly integration
- **Security**: Rate limiting, CORS, and input validation

### Avatar Behavior
- **Male Voice**: Professional doctor persona
- **Emotional Intelligence**: Facial expressions sync with conversation context
- **Medical Focus**: Automatically redirects off-topic conversations back to health concerns

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- PostgreSQL 15+
- OpenAI API key
- (Optional) ElevenLabs API key for TTS

### Local Development

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd AI-Doc
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp env.example .env.local
   ```
   Edit `.env.local` with your API keys and database configuration.

4. **Set up PostgreSQL database**
   ```bash
   # Create database
   createdb ai_doctor_db
   
   # Or use Docker
   docker run --name ai_doctor_db -e POSTGRES_DB=ai_doctor_db -e POSTGRES_PASSWORD=password -p 5432:5432 -d postgres:15-alpine
   ```

5. **Start the development servers**
   ```bash
   # Start both frontend and backend
   npm run dev:full
   
   # Or start separately
   npm run dev        # Frontend (Next.js)
   npm run server     # Backend (Express)
   ```

6. **Open your browser**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:3001

### Docker Development

1. **Start all services with Docker Compose**
   ```bash
   docker-compose up -d
   ```

2. **Access the application**
   - Frontend: http://localhost:3000
   - Backend: http://localhost:3001
   - Database: localhost:5432

## 🏗️ Architecture

### Frontend Structure
```
app/
├── layout.tsx          # Root layout
├── page.tsx           # Main page component
├── globals.css        # Global styles
└── api/
    └── chat/route.ts  # Chat API endpoint

components/
├── DoctorAvatar.tsx   # Animated doctor avatar
├── ChatInterface.tsx  # Text chat interface
└── VoiceInput.tsx     # Voice input component

types/
└── chat.ts           # TypeScript interfaces
```

### Backend Structure
```
backend/
└── server.js         # Express server with routes

Database Schema:
├── patients          # Patient information
├── consultations     # Medical consultations
└── messages          # Chat messages
```

## 🔧 Configuration

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `OPENAI_API_KEY` | OpenAI API key for GPT-4 | Yes |
| `DATABASE_URL` | PostgreSQL connection string | Yes |
| `ELEVENLABS_API_KEY` | ElevenLabs API key for TTS | No |
| `AWS_ACCESS_KEY_ID` | AWS access key for Polly TTS | No |
| `AWS_SECRET_ACCESS_KEY` | AWS secret key for Polly TTS | No |
| `JWT_SECRET` | JWT secret for authentication | Yes |

### API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/chat` | POST | Process chat messages with AI |
| `/api/patients` | POST | Create new patient |
| `/api/consultations` | POST | Start new consultation |
| `/api/messages` | POST | Save chat message |
| `/api/consultations/:id` | GET | Get consultation history |
| `/api/tts` | POST | Text-to-speech conversion |

## 🚀 Deployment

### Frontend (Vercel)

1. **Connect to Vercel**
   ```bash
   npm install -g vercel
   vercel login
   ```

2. **Deploy**
   ```bash
   vercel --prod
   ```

3. **Set environment variables in Vercel dashboard**

### Backend (AWS)

#### Option 1: AWS Lambda
1. **Package the application**
   ```bash
   npm run build
   ```

2. **Deploy using AWS CLI or Serverless Framework**

#### Option 2: AWS EC2
1. **Build Docker image**
   ```bash
   docker build -t ai-doctor-backend .
   ```

2. **Deploy to EC2 instance**
   ```bash
   docker run -d -p 3001:3001 --env-file .env ai-doctor-backend
   ```

### Database (AWS RDS)

1. **Create PostgreSQL RDS instance**
2. **Configure security groups**
3. **Update DATABASE_URL in environment variables**

## 🔒 Security Features

- **Rate Limiting**: Prevents API abuse
- **Input Validation**: Sanitizes user inputs
- **CORS Protection**: Restricts cross-origin requests
- **Helmet.js**: Security headers
- **SQL Injection Protection**: Parameterized queries

## 🧪 Testing

```bash
# Run tests (when implemented)
npm test

# Run linting
npm run lint
```

## 📝 Medical Disclaimer

This application is for educational and demonstration purposes only. It is not a replacement for professional medical care. Always consult with qualified healthcare providers for medical advice, diagnosis, and treatment.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the documentation
- Review the code comments

## 🔮 Future Enhancements

- [ ] ElevenLabs TTS integration
- [ ] Multi-language support
- [ ] Patient authentication
- [ ] Medical image analysis
- [ ] Integration with EHR systems
- [ ] Mobile app development
- [ ] Advanced medical AI models
- [ ] Telemedicine features
