# Pakistan Investment Analytics Platform

A comprehensive investment management and analytics platform built with the MERN stack, specifically designed for Pakistani investors to track and manage their investments across multiple asset classes.

## 🚀 Features

### Core Investment Types
- **PSX (Pakistan Stock Exchange)** - Track stocks, sectors, and market performance
- **Gold Investment** - Monitor gold prices across different purities (24K, 22K, 21K, 18K)
- **Bank Accounts** - Manage savings and current accounts
- **Provident Funds** - Track employer and employee contributions
- **Mutual Funds** - Monitor NAV and fund performance
- **Forex Trading** - Track currency pairs with PKR as base
- **Cryptocurrency** - Binance integration for crypto portfolio management

### Key Features
- **Real-time Portfolio Tracking** - Live updates of investment values
- **Advanced Analytics** - Performance metrics, risk analysis, and diversification insights
- **Interactive Dashboard** - Comprehensive overview with charts and statistics
- **Manual Entry Support** - Add investments manually when API integration isn't available
- **Tax Reporting** - Generate tax reports for Pakistani tax regulations
- **Risk Assessment** - Portfolio risk analysis and recommendations
- **Multi-currency Support** - PKR, USD, EUR, GBP support
- **Responsive Design** - Works seamlessly on desktop and mobile devices

## 🛠 Technology Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM for MongoDB
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **Helmet** - Security middleware
- **Rate Limiting** - API protection

### Frontend
- **React 18** - UI library
- **React Router** - Navigation
- **Tailwind CSS** - Styling
- **React Query** - Data fetching and caching
- **Recharts** - Data visualization
- **React Hook Form** - Form management
- **Framer Motion** - Animations
- **Axios** - HTTP client

## 📁 Project Structure

```
pakistan-investment-analytics/
├── client/                     # React frontend
│   ├── public/
│   ├── src/
│   │   ├── components/         # Reusable components
│   │   ├── contexts/          # React contexts
│   │   ├── pages/             # Page components
│   │   ├── hooks/             # Custom hooks
│   │   ├── utils/             # Utility functions
│   │   └── services/          # API services
│   ├── package.json
│   └── tailwind.config.js
├── models/                     # MongoDB models
│   ├── User.js
│   └── Investment.js
├── routes/                     # API routes
│   ├── auth.js
│   ├── investments.js
│   ├── psx.js
│   ├── gold.js
│   ├── accounts.js
│   ├── funds.js
│   ├── forex.js
│   ├── crypto.js
│   └── analytics.js
├── middleware/                 # Custom middleware
│   └── auth.js
├── server.js                   # Express server
├── package.json
└── .env                       # Environment variables
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or cloud)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd pakistan-investment-analytics
   ```

2. **Install backend dependencies**
   ```bash
   npm install
   ```

3. **Install frontend dependencies**
   ```bash
   cd client
   npm install
   cd ..
   ```

4. **Environment Setup**
   Create a `.env` file in the root directory:
   ```env
   NODE_ENV=development
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/pakistan-investment-analytics
   JWT_SECRET=your_jwt_secret_key_here
   JWT_EXPIRE=30d
   
   # API Keys (optional - mock data will be used if not provided)
   PSX_API_KEY=your_psx_api_key
   GOLD_API_KEY=your_gold_api_key
   BINANCE_API_KEY=your_binance_api_key
   BINANCE_SECRET_KEY=your_binance_secret_key
   FOREX_API_KEY=your_forex_api_key
   ```

5. **Start the application**
   
   **Development mode (both frontend and backend):**
   ```bash
   npm run dev
   ```
   
   **Backend only:**
   ```bash
   npm run server
   ```
   
   **Frontend only:**
   ```bash
   npm run client
   ```

6. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000
   - API Health Check: http://localhost:5000/api/health

## 📊 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update profile
- `PUT /api/auth/change-password` - Change password

### Investments
- `GET /api/investments` - Get user investments
- `POST /api/investments` - Create investment
- `PUT /api/investments/:id` - Update investment
- `DELETE /api/investments/:id` - Delete investment
- `GET /api/investments/portfolio/summary` - Portfolio summary

### PSX (Pakistan Stock Exchange)
- `GET /api/psx/stocks` - Get PSX stocks
- `GET /api/psx/stock/:symbol` - Get stock details
- `GET /api/psx/sectors` - Get PSX sectors
- `POST /api/psx/investment` - Add PSX investment
- `GET /api/psx/market-summary` - Market summary

### Gold
- `GET /api/gold/prices` - Current gold prices
- `POST /api/gold/investment` - Add gold investment
- `GET /api/gold/investments` - Get gold investments

### Crypto
- `GET /api/crypto/prices` - Crypto prices
- `GET /api/crypto/symbols` - Available symbols
- `POST /api/crypto/investment` - Add crypto investment
- `GET /api/crypto/market-summary` - Market summary

### Analytics
- `GET /api/analytics/dashboard` - Dashboard data
- `GET /api/analytics/performance` - Performance metrics
- `GET /api/analytics/risk-analysis` - Risk analysis
- `GET /api/analytics/tax-report` - Tax report

## 🔐 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Rate limiting
- Helmet security headers
- Input validation and sanitization
- CORS protection
- Account lockout after failed attempts

## 🎨 UI/UX Features

- **Responsive Design** - Mobile-first approach
- **Dark/Light Mode** - Theme switching
- **Interactive Charts** - Real-time data visualization
- **Toast Notifications** - User feedback
- **Loading States** - Better user experience
- **Form Validation** - Client and server-side validation
- **Accessibility** - WCAG compliant

## 📱 Investment Management Features

### Portfolio Overview
- Total portfolio value
- Profit/loss tracking
- Asset allocation charts
- Performance metrics

### Investment Tracking
- Real-time price updates
- Historical performance
- Transaction history
- Dividend/profit tracking

### Analytics & Reporting
- Risk assessment
- Diversification analysis
- Tax reporting
- Performance benchmarking

## 🌟 Future Enhancements

### Planned Features
- **Mobile App** - React Native implementation
- **Advanced Charting** - TradingView integration
- **News Integration** - Financial news feed
- **Social Features** - Investment discussions
- **Robo Advisor** - AI-powered recommendations
- **Bank Integration** - Direct bank account linking
- **SMS Alerts** - Price and news alerts
- **Export Features** - PDF reports and Excel exports

### API Integrations (Planned)
- Real PSX API integration
- Live gold price feeds
- Binance API for crypto
- Bank APIs for account data
- News APIs for market updates

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Pakistan Stock Exchange for market data structure
- Pakistani banking sector for account management insights
- Cryptocurrency exchanges for API patterns
- Open source community for tools and libraries

## 📞 Support

For support, email support@pakistaninvestmentanalytics.com or create an issue in the repository.

---

**Built with ❤️ for Pakistani investors**