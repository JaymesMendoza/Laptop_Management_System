import { Router, Response } from 'express';
import { dbGet, dbAll } from '../database';
import { authenticateToken, authorizeRoles, AuthRequest } from '../middleware/auth';

const router = Router();

// Get dashboard statistics
router.get('/stats', authenticateToken, authorizeRoles('admin', 'staff'), async (req: AuthRequest, res: Response) => {
  try {
    // Get laptop statistics
    const totalLaptops = await dbGet("SELECT COUNT(*) as count FROM laptops") as any;
    const availableLaptops = await dbGet("SELECT COUNT(*) as count FROM laptops WHERE status = 'available'") as any;
    const borrowedLaptops = await dbGet("SELECT COUNT(*) as count FROM laptops WHERE status = 'borrowed'") as any;
    const maintenanceLaptops = await dbGet("SELECT COUNT(*) as count FROM laptops WHERE status = 'maintenance'") as any;

    // Get request statistics
    const pendingRequests = await dbGet("SELECT COUNT(*) as count FROM borrow_requests WHERE status = 'pending'") as any;
    const activeRequests = await dbGet("SELECT COUNT(*) as count FROM borrow_requests WHERE status = 'approved' AND actualReturnDate IS NULL") as any;
    const overdueRequests = await dbGet(`
      SELECT COUNT(*) as count FROM borrow_requests 
      WHERE status = 'approved' 
        AND actualReturnDate IS NULL 
        AND expectedReturnDate < datetime('now')
    `) as any;

    // Get total users
    const totalUsers = await dbGet("SELECT COUNT(*) as count FROM users WHERE active = 1") as any;

    res.json({
      laptops: {
        total: totalLaptops.count,
        available: availableLaptops.count,
        borrowed: borrowedLaptops.count,
        maintenance: maintenanceLaptops.count
      },
      requests: {
        pending: pendingRequests.count,
        active: activeRequests.count,
        overdue: overdueRequests.count
      },
      users: {
        total: totalUsers.count
      }
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get recent activity
router.get('/activity', authenticateToken, authorizeRoles('admin', 'staff'), async (req: AuthRequest, res: Response) => {
  try {
    const recentRequests = await dbAll(`
      SELECT br.*, 
             u.username, u.name as borrowerName,
             l.model, l.brand
      FROM borrow_requests br
      LEFT JOIN users u ON br.userId = u.id
      LEFT JOIN laptops l ON br.laptopId = l.id
      ORDER BY br.requestDate DESC
      LIMIT 10
    `);

    res.json(recentRequests);
  } catch (error) {
    console.error('Get activity error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
