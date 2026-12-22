const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../index');
const ChatChannel = require('../models/ChatChannel');
const ChatMessage = require('../models/ChatMessage');

describe('Chat API Authorization & Unread Count', () => {
  const testUserId = 'test-user-123';
  const testChannelId = 'test-channel-456';
  const otherUserId = 'other-user-789';
  let validToken;

  beforeAll(() => {
    process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-jwt-secret';
    validToken = jwt.sign(
      { userId: testUserId, role: 'user', username: 'testuser' },
      process.env.JWT_SECRET
    );
  });

  const mockChannelFindOne = (doc) => {
    ChatChannel.findOne = jest.fn().mockReturnValue({
      lean: jest.fn().mockResolvedValue(doc),
    });
  };

  beforeEach(() => {
    jest.clearAllMocks();
    Object.defineProperty(require('mongoose').connection, 'readyState', {
      configurable: true,
      value: 1,
    });
  });

  describe('Unread Count Endpoints', () => {
    test('rejects unauthenticated requests to channel unread count', async () => {
      const response = await request(app)
        .get(`/api/chat/channels/${testChannelId}/messages/unread-count`);
      expect(response.status).toBe(401);
    });

    test('rejects unauthenticated requests to total unread count', async () => {
      const response = await request(app)
        .get('/api/chat/messages/unread-count');
      expect(response.status).toBe(401);
    });

    test('rejects unauthenticated requests to mark messages read', async () => {
      const response = await request(app)
        .post(`/api/chat/channels/${testChannelId}/messages/read`);
      expect(response.status).toBe(401);
    });

    test('returns 404 for non-existent channel', async () => {
      mockChannelFindOne(null);
      const response = await request(app)
        .get('/api/chat/channels/non-existent/messages/unread-count')
        .set('Authorization', `Bearer ${validToken}`);
      expect(response.status).toBe(404);
    });

    test('returns 403 for unauthorized channel access', async () => {
      mockChannelFindOne({
        channelId: testChannelId,
        type: 'direct',
        participantUserIds: ['other-user'],
      });
      const response = await request(app)
        .get(`/api/chat/channels/${testChannelId}/messages/unread-count`)
        .set('Authorization', `Bearer ${validToken}`);
      expect(response.status).toBe(403);
    });
  });

  describe('Message Listing Endpoint', () => {
    test('rejects unauthenticated requests to list messages', async () => {
      const response = await request(app)
        .get(`/api/chat/channels/${testChannelId}/messages`);
      expect(response.status).toBe(401);
    });

    test('returns 404 for non-existent channel', async () => {
      mockChannelFindOne(null);
      const response = await request(app)
        .get('/api/chat/channels/non-existent/messages')
        .set('Authorization', `Bearer ${validToken}`);
      expect(response.status).toBe(404);
    });

    test('returns 403 for unauthorized channel access', async () => {
      mockChannelFindOne({
        channelId: testChannelId,
        type: 'direct',
        participantUserIds: ['other-user'],
      });
      const response = await request(app)
        .get(`/api/chat/channels/${testChannelId}/messages`)
        .set('Authorization', `Bearer ${validToken}`);
      expect(response.status).toBe(403);
    });
  });

  describe('Message Sending Endpoint', () => {
    test('rejects unauthenticated requests to send messages', async () => {
      const response = await request(app)
        .post(`/api/chat/channels/${testChannelId}/messages`)
        .send({ clientMessageId: 'msg-1', body: 'Hello' });
      expect(response.status).toBe(401);
    });

    test('returns 404 for non-existent channel', async () => {
      mockChannelFindOne(null);
      const response = await request(app)
        .post('/api/chat/channels/non-existent/messages')
        .set('Authorization', `Bearer ${validToken}`)
        .send({ clientMessageId: 'msg-1', body: 'Hello' });
      expect(response.status).toBe(404);
    });

    test('returns 403 for unauthorized channel access', async () => {
      mockChannelFindOne({
        channelId: testChannelId,
        type: 'direct',
        participantUserIds: ['other-user'],
      });
      const response = await request(app)
        .post(`/api/chat/channels/${testChannelId}/messages`)
        .set('Authorization', `Bearer ${validToken}`)
        .send({ clientMessageId: 'msg-1', body: 'Hello' });
      expect(response.status).toBe(403);
    });
  });

  describe('Channel Creation Endpoints', () => {
    test('rejects unauthenticated requests to create direct channel', async () => {
      const response = await request(app)
        .post('/api/chat/channels/direct')
        .send({ userId: otherUserId });
      expect(response.status).toBe(401);
    });

    test('rejects unauthenticated requests to create community channel', async () => {
      const response = await request(app)
        .post('/api/chat/channels/community')
        .send({ communityId: 'comm-123' });
      expect(response.status).toBe(401);
    });
  });

  describe('Channel List Endpoint', () => {
    test('rejects unauthenticated requests to list channels', async () => {
      const response = await request(app)
        .get('/api/chat/channels');
      expect(response.status).toBe(401);
    });
  });
});