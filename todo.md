# PropScale - Real Estate SaaS Platform TODO

## Completed Features

- [x] Landing page with hero section and animated backgrounds (BackgroundPaths)
- [x] Authentication flow (login/signup pages) with routing
- [x] Conversational AI chat interface with 6 quick action buttons
- [x] Intelligent multi-step conversational flows with context-aware questions
- [x] Dashboard with content analytics, Kanban calendar, and ads campaign tracking
- [x] Result page with 5-stage AI processing display
- [x] Project upgraded to web-db-user tier with backend capabilities
- [x] Backend API router for AI content generation (aiRouter)
- [x] AI router procedures: generateViralContent, analyzeConversation, generateKillerOffer
- [x] Result page integration with API (maps conversation data to API input)
- [x] Comprehensive unit tests for AI router (server/routers/ai.test.ts)
- [x] Data mapping from conversationFlows to API input schema
- [x] TypeScript type safety for all API calls

## In Progress / Next Steps

### Request Caching System
- [ ] Create cache table in database (cache_key, response, created_at, expires_at)
- [ ] Implement cache service with TTL support
- [ ] Add cache invalidation logic
- [ ] Integrate caching into AI router procedures
- [ ] Add cache statistics endpoint

### Admin Dashboard
- [ ] Create admin routes and pages
- [ ] Build API usage monitoring dashboard
- [ ] Implement rate limiting visualization
- [ ] Add user engagement metrics
- [ ] Create system health indicators

### Content History
- [ ] Create content_history table in database
- [ ] Build save/load procedures for generated content
- [ ] Implement content comparison UI
- [ ] Add version history timeline
- [ ] Create export history feature

### PDF Export
- [ ] Integrate PDF generation library (pdfkit)
- [ ] Create PDF template for results
- [ ] Implement server-side PDF generation
- [ ] Add download endpoint
- [ ] Style PDF with branding

### Social Media Integration
- [ ] Create social sharing component
- [ ] Implement Instagram share functionality
- [ ] Add Facebook share integration
- [ ] Create TikTok share support
- [ ] Add WhatsApp sharing

### Analytics & Engagement Tracking
- [ ] Create analytics table in database
- [ ] Implement event tracking system
- [ ] Build analytics dashboard
- [ ] Add engagement metrics
- [ ] Create performance reports

### UI/UX Improvements
- [ ] Refine Result page layout
- [ ] Add loading animations
- [ ] Improve mobile responsiveness
- [ ] Add dark mode support
- [ ] Enhance visual hierarchy
- [ ] Add micro-interactions

## Technical Implementation Details

### Backend (server/routers/ai.ts)
- **generateViralContent**: Generates creative narratives, titles, video structure, creative info, and posting strategy
  - Input: Property details, client profile, content goals, platforms
  - Output: JSON with narrativas, titulos, estruturaVideo, informacoesCriativas, estrategiaPostagem
  - Uses LLM with structured JSON schema response format

- **analyzeConversation**: Analyzes WhatsApp or client conversations
  - Input: Conversation text, client origin, audio flag
  - Output: Analysis text with insights and recommendations

- **generateKillerOffer**: Creates persuasive property offers
  - Input: Property details, client profile, strengths/weaknesses
  - Output: Formatted offer text

### Frontend (client/src/pages/Result.tsx)
- Fetches result data from sessionStorage (passed from Chat page)
- Maps conversation flow data keys to API input schema
- Calls trpc.ai.generateViralContent mutation
- Displays 5-stage processing with real content from API
- Fallback to mock content if API fails
- Copy, download, and share functionality (download/share to be implemented)

### Data Flow
1. User completes conversation flow in Chat.tsx
2. Flow data saved to sessionStorage with flowType and context data
3. Navigate to Result.tsx
4. Result.tsx retrieves data and maps to API input
5. Calls generateViralContent mutation
6. Displays results in 5 stages as they arrive
7. User can copy, download, or share results

## Testing Status
- ✓ AI router unit tests: 5 tests passing
- ✓ Auth logout test: 1 test passing
- Total: 6 tests passing

## Known Limitations
- Mock content used as fallback if API fails
- PDF export not yet implemented
- Share functionality not yet implemented
- Only viral content flow fully integrated (other flows need similar integration)

## File Upload Features (Completed)

- [x] Create FileUpload component with drag-and-drop support
- [x] Implement file validation (image types, size limits)
- [x] Create backend upload endpoint with S3 integration
- [x] Add image analysis procedures to AI router
- [x] Integrate uploads into Chat conversation flows
- [x] Add WhatsApp screenshot analysis capability
- [x] Create tests for upload and image analysis
- [x] Display uploaded images in conversation context
- [x] Support multiple file uploads per conversation


## Refactoring & Optimization (Completed)

- [x] Remove dead code from components and pages
- [x] Remove unused imports and dependencies
- [x] Refactor Result page for flow-specific results
- [x] Add audio transcription for text input
- [x] Add file upload for conversation analysis
- [x] Improve AI prompts for better responses
- [x] Integrate cache service into AI router
- [x] Implement social media sharing buttons
- [x] Create PDF download endpoint
- [x] Connect PDF button to download functionality
- [x] Test all conversation flows end-to-end
- [x] Verify results are flow-specific


## Critical Fixes & Improvements (In Progress)

### Step Completion Status Fix
- [ ] Fix step completion logic to show real-time progress
- [ ] Don't mark steps as "Concluído" while AI is still processing
- [ ] Show only completed steps as done, others as in-progress
- [ ] Update UI to reflect actual processing state

### Download for All Flows
- [ ] Enable PDF download for conversation analysis
- [ ] Enable PDF download for killer offer
- [ ] Enable PDF download for all other flows
- [ ] Create flow-specific PDF templates
- [ ] Test downloads on mobile devices

### Improve AI Prompts (Using Strategic Framework) - COMPLETED
- [x] Create distinct prompts for each AI mode (viral content, killer offer, conversation analysis)
- [x] Implement dynamic content variation system to prevent repetition
- [x] Add storytelling and social proof elements to prompts
- [x] Ensure non-repetitive, personalized responses with variation engine
- [x] Create ICP modeling system for agent profiles
- [x] Implement context-aware prompt selection
- [x] Add comprehensive documentation (PROMPT_OPTIMIZATION.md)
- [x] Create tRPC router for prompt management
- [x] Implement coherence validation
- [x] Create test suite (8 tests passing)

### Conversation History Dashboard
- [ ] Create history page/dashboard component
- [ ] Implement database queries for user's previous analyses
- [ ] Display all previous conversations with timestamps
- [ ] Add filtering by flow type and date range
- [ ] Allow users to compare results over time
- [ ] Add ability to re-run analysis on old conversations

### Audio Upload Support
- [ ] Create audio upload component for chat
- [ ] Integrate Whisper API for transcription
- [ ] Support WhatsApp audio files (.m4a, .ogg, .mp3)
- [ ] Show transcription progress
- [ ] Auto-populate conversation text from transcription
- [ ] Handle audio file size limits

### Create Reusable Skill
- [ ] Document PropScale AI agent process as skill
- [ ] Create SKILL.md with framework details
- [ ] Include prompt templates and best practices
- [ ] Add examples of each function (viral, analysis, offer, etc)
- [ ] Make skill reusable for other projects

### Critical Issue - AI Response Truncation (FIXED)
- [x] Fix conversation analysis truncation (stops at "Identificando oportunidades")
- [x] Fix sales script generation truncation
- [x] Fix killer offer generation truncation
- [x] Fix proposal generation truncation
- [x] Fix data analysis truncation
- [x] Reduce prompt length to prevent token limits (77% reduction: 568→130 lines)
- [x] Implement response chunking for large outputs
- [x] Add timeout handling for long-running requests
- [x] Test all flows complete fully before returning

### Testing & QA
- [ ] Test step completion on all flows
- [ ] Test PDF download on desktop and mobile
- [ ] Test audio upload with various formats
- [ ] Test history dashboard with multiple entries
- [ ] Verify AI prompts follow framework
- [ ] End-to-end testing of all flows


## Critical Issue - Duplicate Loading Sections (FIXED)
- [x] Remove duplicate "Pontos de Melhoria" and "Recomendações Específicas" sections
- [x] Consolidate all response into single "Diagnóstico Completo" section
- [x] Show complete response without multiple loading states
- [x] Test conversation analysis shows all content in one section
- [x] Test killer offer shows consolidated response
- [x] Test data analysis shows consolidated response

## Admin Dashboard & Onboarding (COMPLETED)
- [x] Update user schema with profile fields (userType, phone, email)
- [x] Create onboarding flow with user type selection
- [x] Create admin dashboard (owner only)
- [x] Create About3 component for "O que fazemos"
- [x] Update Login/Signup with Google OAuth and profile collection
- [x] Integrate onboarding into chat flow
- [x] Test permissions and flows
- [x] Create admin/admin login account
- [x] Fix email validation to accept "admin" without @
- [x] Create admin dashboard with user and conversation management
- [x] Add DockMorph navigation with admin panel link
- [x] Implement 12 admin database functions
- [x] Create 12 admin tRPC procedures
- [x] Add admin-only middleware and route protection
- [x] Create 34 passing tests for admin features

## Features Section Redesign (COMPLETED)
- [x] Replace BentoGrid component with new professional version
- [x] Update section background to black
- [x] Update feature items styling
- [x] Test Features section

## Chat Page & Animations Fixes (COMPLETED)
- [x] Convert ConversationHistory to modal/drawer
- [x] Fix Chat page layout (history only on button click)
- [x] Create BackgroundPaths component with animations
- [x] Integrate BackgroundPaths into Home Hero
- [x] Test animations and layout

## Hero Section Animations (COMPLETED)
- [x] Add animated background gradients and shapes
- [x] Add entrance animations to all text elements
- [x] Add button hover and interaction animations
- [x] Add scroll-triggered animations to features
- [x] Add parallax effects
- [x] Add testimonials animations
- [x] Test all animations performance

## Conversation History Feature (COMPLETED)
- [x] Create database schema for conversations table
- [x] Create backend API endpoints (list, create, get, delete)
- [x] Create ConversationHistory component
- [x] Integrate history sidebar into Chat page
- [x] Add resume conversation functionality
- [x] Add search and delete for conversations
- [x] Test end-to-end functionality

## Authentication Pages (COMPLETED)
- [x] Create Login page with Google OAuth
- [x] Create Signup page with Google OAuth
- [x] Setup OAuth callback routes (existing)
- [x] Integrate with existing auth system
- [x] Add route protection (useAuth hook)
- [x] Test full authentication flow

## Landing Page Redesign - FIXES NEEDED
- [ ] Replace Bento Grid with exact user-provided component
- [ ] Replace Header with exact user-provided Header-3 component
- [ ] Fix button functionality (Entrar, Começar buttons not working)
- [ ] Fix "Iniciar Agora" button styling (black mark on top)
- [ ] Integrate DockMorph into SaaS chat pages
- [ ] Replace hamburger menu with DockMorph
- [ ] Fix Signup page with exact user-provided component
- [ ] Test all button links and navigation

## Landing Page Redesign (COMPLETED)
### Dependencies to Install
- [x] motion/react, framer-motion, lucide-react
- [x] @radix-ui/react-tooltip, @radix-ui/react-navigation-menu
- [x] react-icons for Google icon

### Components to Create
- [x] BentoGrid.tsx - Features section
- [x] TestimonialsColumn.tsx - Animated testimonials
- [x] InteractiveHoverButton.tsx - Hero CTA button
- [x] DockMorph.tsx - SaaS navigation menu
- [x] HeaderNav.tsx - Landing page navigation
- [x] Signup1.tsx - Authentication page
- [x] MenuToggleIcon.tsx - Animated hamburger menu

### Landing Page Integration
- [x] Update Home.tsx with new HeaderNav
- [x] Integrate BentoGrid for features
- [x] Integrate TestimonialsColumn for depoimentos
- [x] Apply InteractiveHoverButton to hero button

### SaaS Pages Integration
- [ ] Replace hamburger menu with DockMorph
- [ ] Configure DockMorph buttons

### Theme & Colors
- [x] Change primary color from blue to black
- [x] Update text colors to use black
- [x] Update index.css with new color scheme

### Testing & QA
- [ ] Test landing page responsiveness
- [ ] Verify all animations work smoothly
- [ ] Test DockMorph navigation
- [ ] Test authentication pages


## Admin Account & OAuth Fix (IN PROGRESS)
- [x] Create admin account script (email: admin, password: admin)
- [ ] Debug Google OAuth configuration
- [ ] Fix VITE_GOOGLE_CLIENT_ID setup
- [x] Add password strength indicator to signup
- [x] Create user profile page for editing
- [ ] Test email/password login
- [ ] Test Google OAuth login

## CRITICAL FIXES - Current Sprint
- [ ] Audit backend authentication endpoints (/api/auth/login, /api/auth/signup)
- [ ] Fix email/password login validation logic
- [ ] Debug password hashing and comparison
- [ ] Fix Google OAuth configuration (VITE_GOOGLE_CLIENT_ID)
- [ ] Configure SendGrid API for email service
- [ ] Implement password recovery email sending
- [ ] Replace hamburger menu with DockMorph component
- [ ] Integrate DockMorph in Chat.tsx and Result.tsx
- [ ] Test complete auth flow: login → onboarding → chat
- [ ] Test Google OAuth flow
- [ ] Test password recovery flow


## Audit Logging System (COMPLETED)
- [x] Create auditLogs table in database schema
- [x] Add audit log database functions (createAuditLog, getAuditLogs, searchAuditLogs, getAuditLogsByAdmin, getAuditLogsCount, getAuditLogStats)
- [x] Create audit logging middleware for admin actions (audit.ts helper)
- [x] Integrate logging into all admin procedures (tRPC admin router)
- [x] Build audit logs dashboard UI with filters (AuditLogs.tsx)
- [x] Add audit log search functionality
- [x] Create audit log statistics endpoint
- [x] Test audit logging with 13 passing tests
- [x] Integrate audit logs link in ChatNavigation (admin-only)
- [x] Add pagination and real-time search to audit logs dashboard


## Export and Alerts (PARTIALLY COMPLETED)
- [x] Create audit log export to CSV functionality
- [x] Create audit log export to HTML functionality (convertible to PDF)
- [x] Add export procedures to admin router (tRPC)
- [ ] Add export button to AuditLogs dashboard
- [ ] Create security alerts table in database
- [ ] Implement suspicious activity detection (multiple deletions, failed logins, etc)
- [ ] Create alerts notification system
- [ ] Build alerts dashboard for admins
- [x] Improve Google OAuth login flow (redirect-based, no popup blocker)
- [x] Add Google login error handling and retry logic
- [x] Fix Google OAuth popup blocker error (use window.location.href instead of popup)


## Usage Limits & Monetization (IN PROGRESS)
- [x] Create usageLimits table in database schema
- [x] Add usage tracking for free tier users (5 uses per month)
- [ ] Implement usage check before AI generation (Chat.tsx)
- [ ] Create usage dashboard showing remaining uses
- [ ] Build upgrade prompt when limit reached
- [ ] Add subscription/payment integration
- [ ] Create billing page for premium plans

## AI Content Generation Improvements (IN PROGRESS)
- [ ] Improve narrative ideas with video production tips (camera angles, lighting, editing)
- [ ] Reduce headline length (3-4 lines max, suitable for video captions)
- [ ] Create detailed video script structure (Hook, Body, CTA with exact dialogue)
- [ ] Add hashtag limit (3-4 max instead of many)
- [ ] Reduce posting strategy complexity
- [ ] Add "Add to Calendar" button for scheduling posts
- [ ] Create in-app calendar/Kanban board for scheduling content
- [ ] Add notifications for scheduled tasks and posting reminders
- [ ] Fix back button to return to chat instead of home


## Server Monitoring & Reliability (COMPLETED)
- [x] Create health check monitoring script (monitor-dev-server.mjs)
- [x] Implement auto-restart logic for dev server
- [x] Create monitoring dashboard UI (ServerMonitor.tsx)
- [x] Add health check endpoints (/health, /health/detailed, /ready, /live)
- [x] Add logging for all server events (server-monitor.log)
- [x] Create uptime tracking and statistics
- [x] Implement performance metrics collection (memory, CPU, environment)


## Content & UX Improvements (IN PROGRESS)
- [ ] Differentiate viral content vs ads in AI generation
- [ ] Improve video structure (gancho, desenvolvimento, CTA) instead of narrative
- [ ] Fix back button to return to chat instead of home
- [ ] Implement Kanban board for task management
- [ ] Show onboarding only on first login (save to profile)
- [ ] Save conversation history to database
- [ ] Enable AI to reuse previous conversation data
- [ ] Add conversation context to AI prompts
- [ ] Create conversation search and filtering
- [ ] Implement conversation export functionality


## BUGS CRÍTICOS - FASE ATUAL

### Tela de Boas-vindas em Loop (CRÍTICO)
- [ ] Salvar escolha de perfil (Corretor Individual/Dono/Construtor) no banco de dados
- [ ] Tela deve aparecer UMA VEZ só na primeira vez que usuário faz login
- [ ] Após selecionar perfil, ir direto para o chat (não voltar para tela de boas-vindas)
- [ ] Verificar se perfil já foi selecionado antes de mostrar tela
- [ ] Testar em desktop e mobile

### Problemas de Mobile/Backend (CRÍTICO)
- [ ] Investigar por que Android/smartphones ficam presos na tela de login
- [ ] Verificar logs de erro do backend em mobile
- [ ] Otimizar responsividade do layout para mobile
- [ ] Testar fluxo completo em smartphone (login → boas-vindas → chat)
- [ ] Corrigir qualquer erro de CORS ou autenticação em mobile
- [ ] Verificar se cookies/sessão funcionam em mobile

### Kanban Board - Nova Página
- [ ] Criar página separada /kanban para organizar tarefas
- [ ] Criar tabela no banco: tasks (id, userId, title, type, dueDate, status, createdAt)
- [ ] Implementar colunas: "Prospectar", "Agendar", "Em Progresso", "Concluído"
- [ ] Adicionar tipos de task: "Prospecção", "Gravação", "Anúncio", "Oferta", "Reunião", "Visita"
- [ ] Criar tRPC procedures para CRUD de tasks
- [ ] Implementar drag-and-drop entre colunas
- [ ] Adicionar data de vencimento e prioridade
- [ ] Criar componente visual com cards
- [ ] Adicionar link no menu para acessar Kanban
- [ ] Testar em desktop e mobile


## BUGS CRÍTICOS - FASE ATUAL (RESOLVIDOS)

- [x] Tela de boas-vindas em loop - CORRIGIDO
- [x] Salvamento de onboarding no banco de dados
- [x] Redirecionamento correto após onboarding
- [x] Kanban Board integrado com banco de dados
- [x] Navegação do Kanban no Chat
- [x] Testes de onboarding (11 testes passando)
- [x] Testes de Kanban (15 testes passando)
- [ ] Otimização de mobile/responsividade
- [ ] Corrigir erro de build no ai.ts (linha 354)

## Features Implementadas Recentemente

### Salvamento de Histórico de Conversas
- [x] Criar procedures tRPC para gerenciar conversas
- [x] Implementar salvamento automático de conversas
- [x] Criar busca de contexto anterior para IA reutilizar dados
- [x] Adicionar prompts especializados para viral vs anúncios
- [x] Testes de prompts (15 testes passando)

### Correção de Onboarding
- [x] Criar procedure `auth.completeOnboarding` em tRPC
- [x] Modificar Onboarding.tsx para usar tRPC
- [x] Salvar userType e marcar como concluído no banco
- [x] Prevenir re-exibição da tela de onboarding
- [x] Testes de onboarding (11 testes passando)

### Kanban Board
- [x] Criar tabela `tasks` no banco de dados
- [x] Implementar procedures tRPC para CRUD de tarefas
- [x] Adicionar rota `/kanban` no App.tsx
- [x] Adicionar botão Kanban na navegação do Chat
- [x] Suportar diferentes tipos de tarefas (prospecção, gravação, anúncio, oferta, reunião, visita)
- [x] Testes de Kanban (15 testes passando)


## BUG FIX - Navegação de Volta para Chat

- [x] Adicionar botão "Voltar para Chat" no header do Kanban
- [x] Adicionar navegação de volta em Dashboard (já existia)
- [x] Adicionar navegação de volta em Configurações/Profile
- [x] Usar browser history para voltar quando possível
- [x] Testar em todas as páginas


## NOVA FASE - IA Inteligente + Funcionalidades Avançadas

### Background e UI
- [ ] Mudar background login de roxo para branco + gradiente cinzento
- [ ] Ajustar cores e contraste para nova paleta

### Upload de Imagens e Análise
- [ ] Implementar upload de imagens (WhatsApp, câmera, galeria)
- [ ] Integrar análise de imagens pela IA
- [ ] Corrigir erro de upload que está impedindo adicionar fotos

### Interface de Conversa Inteligente
- [ ] Criar componente de múltipla escolha
- [ ] Substituir texto livre por botões de opção quando possível
- [ ] Implementar fluxo de perguntas inteligentes

### IA com Lógica de Escadinha
- [ ] Entender contexto da tarefa (viral/anúncio/análise)
- [ ] Fazer perguntas sequenciais baseadas no contexto
- [ ] Não pedir oferta se não tem conteúdo viral
- [ ] Guiar usuário no fluxo correto

### Análises Especializadas
- [ ] Análise de Conversa (lead quente/frio, diagnóstico)
- [ ] Análise de Dados (métricas, performance, recomendações)
- [ ] Análise de Oferta (estrutura, preço, competitividade)

### Gerador de Contratos
- [ ] Extrair texto do PDF do modelo de contrato
- [ ] Criar tabela de contratos no banco
- [ ] Implementar procedure para gerar novos contratos
- [ ] Adicionar interface para customizar cláusulas

### Perfil do Usuário
- [ ] Adicionar campo de foto de perfil
- [ ] Implementar upload de foto
- [ ] Exibir foto no header/navegação

### Painel Admin
- [ ] Criar rota /admin (restrita apenas para dono)
- [ ] Dashboard com estatísticas
- [ ] Gerenciamento de usuários
- [ ] Logs de atividades

### Tela de Configurações no Chat
- [ ] Criar modal/drawer de configurações
- [ ] Opção de editar perfil
- [ ] Opção de mudar foto
- [ ] Opção de fazer logout
- [ ] Acessível do header do chat

### APK/APP Mobile
- [ ] Gerar APK para Android
- [ ] Configurar PWA para iOS
- [ ] Testar em dispositivos mobile


## NOVA FASE - Dashboard + Contratos + Notificações + Expo Go

- [ ] Dashboard de performance (engajamento, alcance, conversão)
- [ ] Gerador de contratos PDF personalizado
- [ ] Sistema de notificações em tempo real
- [ ] QR Code do Expo Go
- [ ] Interface de pré-visualização do app


## Sistema de Feedback com Thumbs Up/Down (CONCLUÍDO)

- [x] Tabela `messageFeedback` criada no banco de dados com campos: id, userId, messageId, conversationId, mode, rating (positive/negative), comment, responseContent, userMessage, responseTime, confidence, createdAt, updatedAt
- [x] Funções CRUD de feedback no server/db.ts: submitMessageFeedback, getFeedbackByMode, getFeedbackStats, deleteFeedback, getAllFeedback
- [x] Router tRPC para feedback (server/routers/feedback.ts) com 5 procedures: submitFeedback, getFeedbackByMode, getFeedbackStats, deleteFeedback, getAllFeedback
- [x] Componente FeedbackButtons com botões 👍/👎 para avaliar respostas da IA
- [x] Componente InlineFeedbackButtons para versão compacta em mensagens de chat
- [x] Integração dos botões de feedback no AIChatBox após cada mensagem do assistente
- [x] Dashboard FeedbackAnalytics com gráficos e estatísticas:
  - Distribuição geral de feedback (Pie Chart)
  - Feedback por modo de IA (Bar Chart)
  - Tabela detalhada com taxa de satisfação por modo
  - Cards de resumo (total, positivos, negativos, taxa de satisfação)
- [x] Testes para o sistema de feedback (server/routers/feedback.test.ts)
- [x] 249 testes passando (5 falhas em testes não relacionados ao feedback)

### Funcionalidades Implementadas:

1. **Captura de Feedback**: Usuários podem avaliar respostas da IA com thumbs up (positivo) ou thumbs down (negativo)
2. **Comentários Opcionais**: Quando feedback é negativo, usuários podem deixar comentário explicando o problema
3. **Rastreamento de Contexto**: Sistema armazena messageId, modo da IA, conteúdo da resposta, mensagem do usuário, tempo de resposta e nível de confiança
4. **Estatísticas Detalhadas**: Dashboard mostra:
   - Taxa geral de satisfação
   - Breakdown por modo de IA
   - Histórico completo de feedback
5. **Análise por Modo**: Identifica quais modos de IA têm melhor desempenho
6. **Integração Seamless**: Botões aparecem automaticamente após cada resposta da IA no chat

### Próximos Passos Sugeridos:
- Usar dados de feedback para melhorar prompts dos modos de IA
- Implementar alertas quando taxa de satisfação cai abaixo de threshold
- Criar relatórios automáticos de feedback
- Integrar feedback com sistema de recomendações


## User Profile Page (IN PROGRESS)
- [ ] Create UserProfile page component with sections for personal info, settings, and activity history
- [ ] Add profile update form (name, email, phone, profile picture)
- [ ] Implement profile picture upload with S3 integration
- [ ] Create user statistics section (total conversations, feedback given, etc)
- [ ] Add account settings (notifications, privacy, theme preferences)
- [ ] Display user activity history (recent conversations, feedback submitted)
- [ ] Create tRPC procedures for profile update and retrieval
- [ ] Add profile page route to App.tsx
- [ ] Integrate profile link in navigation menu
- [ ] Create tests for profile functionality


## User Profile Page (COMPLETED)
- [x] Create UserProfile page component with sections for personal info, settings, and activity history
- [x] Add profile update form (name, email, phone, profile picture)
- [x] Create user statistics section (total conversations, feedback given, etc)
- [x] Add account settings (notifications, privacy, theme preferences)
- [x] Display user activity history (recent conversations, feedback submitted)
- [x] Create tRPC procedures for profile update and retrieval
- [x] Add profile page route to App.tsx
- [x] Integrate profile link in navigation menu
- [x] Create tests for profile functionality
- [x] User profile router with getProfile, updateProfile, getUserStats, getActivityHistory procedures


## Profile Picture Upload with Preview (COMPLETED)
- [x] Create ProfilePictureUpload component with file input and preview
- [x] Add image preview before upload
- [x] Add file size validation (max 5MB)
- [x] Integrate with S3 storage
- [x] Update UserProfile component to use ProfilePictureUpload
- [x] Add loading state during upload
- [x] Show success/error messages
- [x] Create tests for upload functionality
