const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
const config = require('./config');
const routes = require('./routes');
const { errorHandler, notFoundHandler } = require('./middlewares/errorHandler');
const requestId = require('./middlewares/requestId');
const RateLimiter = require('./middlewares/rateLimiter');

const app = express();

// Security
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());

// Request ID
app.use(requestId);

// Logging
app.use(morgan('dev'));

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Static files
app.use(express.static(path.join(__dirname, 'public')));

// View engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Rate limiting on API routes
const limiter = new RateLimiter();
app.use('/api', limiter.middleware());

// Routes
app.use('/', routes);

// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
