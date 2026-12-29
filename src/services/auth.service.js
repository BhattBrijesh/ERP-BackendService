'use strict';

const axios = require('axios');
const config = require('@/config/config.json');

const authClient = axios.create({
  baseURL: config.services.auth.url,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});


// Kabhi sirf raw token aaye toh yeh "Bearer " khud laga dega.
function toAuthHeader(token) {
  if (!token) return undefined;
  return /^Bearer\s/i.test(token) ? token : `Bearer ${token}`;
}

async function createUser(data, token) {
  const { route, method } = config.auth.createUser;

  const response = await authClient.request({
    url: route,
    method,
    data,
    headers: {
      Authorization: toAuthHeader(token),
    },
  });

  return response.data;
}



module.exports = {
  createUser,
 
};