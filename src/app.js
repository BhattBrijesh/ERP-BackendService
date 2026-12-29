const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const { requestIdMiddleware, captureMiddleware } = require('@/common/utils/logger');
const { errorHandler } = require('@/common/utils/errorhandler');
const clientRequest = require('@/common/utils/detectclientrequest');
const routes = require('@/routers/index');
const swaggerUi = require('swagger-ui-express');
 
const app = express();
 
app.use(helmet());
app.use(
  cors({
    origin: true,  //TODO fix this later
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-Id'],
    exposedHeaders: ['X-Request-Id'],
  })
);
app.use(requestIdMiddleware);
app.use(captureMiddleware);
app.use((req, res, next) => {
  req.clientType = clientRequest(req);
  next();
});
app.use(express.json());
 
app.get('/', (req, res) => {
  res.send('JP campus API');
});
 
// Health
app.get('/api/v1/health', (_req, res) => res.json({ status: 'ok', service: 'auth-service' }));
 
// Routes
app.use('/api/v1/', routes);
 
app.use(errorHandler.errorHandler);
 
module.exports = app;
 
 