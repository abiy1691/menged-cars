import request from 'supertest';
import app from '../server.js';
import User from '../models/User.js';
import Commission from '../models/Commission.js';
import jwt from 'jsonwebtoken';

describe('Commission Reporting API', () => {
  let managerToken;
  let managerId;

  beforeAll(async () => {
    // Create a manager user for testing
    const manager = new User({
      firstName: 'Test',
      lastName: 'Manager',
      email: 'manager@test.com',
      passwordHash: 'hashedpassword',
      role: 'manager',
      phone: '+251911111111',
      isVerified: true
    });
    
    const savedManager = await manager.save();
    managerId = savedManager._id;
    
    // Generate JWT token for manager
    managerToken = jwt.sign(
      { userId: managerId, role: 'manager' },
      process.env.JWT_SECRET || 'test-secret',
      { expiresIn: '1h' }
    );
  });

  afterAll(async () => {
    // Clean up test data
    await User.findByIdAndDelete(managerId);
    await Commission.deleteMany({});
  });

  describe('GET /api/commissions', () => {
    it('should return commission list for manager', async () => {
      const response = await request(app)
        .get('/api/commissions')
        .set('Authorization', `Bearer ${managerToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeDefined();
      expect(Array.isArray(response.body.data)).toBe(true);
    });

    it('should filter commissions by status', async () => {
      const response = await request(app)
        .get('/api/commissions?status=pending')
        .set('Authorization', `Bearer ${managerToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeDefined();
    });

    it('should filter commissions by date range', async () => {
      const startDate = '2024-01-01';
      const endDate = '2024-12-31';
      
      const response = await request(app)
        .get(`/api/commissions?startDate=${startDate}&endDate=${endDate}`)
        .set('Authorization', `Bearer ${managerToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeDefined();
    });
  });

  describe('GET /api/commissions/stats', () => {
    it('should return commission statistics for manager', async () => {
      const response = await request(app)
        .get('/api/commissions/stats')
        .set('Authorization', `Bearer ${managerToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeDefined();
      expect(response.body.data.overall).toBeDefined();
      expect(response.body.data.statusBreakdown).toBeDefined();
      expect(response.body.data.monthlyBreakdown).toBeDefined();
    });

    it('should return filtered statistics by date range', async () => {
      const startDate = '2024-01-01';
      const endDate = '2024-12-31';
      
      const response = await request(app)
        .get(`/api/commissions/stats?startDate=${startDate}&endDate=${endDate}`)
        .set('Authorization', `Bearer ${managerToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.overall).toBeDefined();
    });
  });

  describe('GET /api/commissions/pending', () => {
    it('should return pending commissions for manager', async () => {
      const response = await request(app)
        .get('/api/commissions/pending')
        .set('Authorization', `Bearer ${managerToken}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeDefined();
      expect(Array.isArray(response.body.data)).toBe(true);
    });
  });

  describe('Authorization', () => {
    it('should deny access without token', async () => {
      await request(app)
        .get('/api/commissions')
        .expect(401);
    });

    it('should deny access for non-manager roles', async () => {
      // Create a customer user
      const customer = new User({
        firstName: 'Test',
        lastName: 'Customer',
        email: 'customer@test.com',
        passwordHash: 'hashedpassword',
        role: 'customer',
        phone: '+251922222222',
        isVerified: true
      });
      
      const savedCustomer = await customer.save();
      
      const customerToken = jwt.sign(
        { userId: savedCustomer._id, role: 'customer' },
        process.env.JWT_SECRET || 'test-secret',
        { expiresIn: '1h' }
      );

      await request(app)
        .get('/api/commissions')
        .set('Authorization', `Bearer ${customerToken}`)
        .expect(403);

      // Clean up
      await User.findByIdAndDelete(savedCustomer._id);
    });
  });
});