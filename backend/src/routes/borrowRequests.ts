import { Router, Response } from 'express';
import { dbGet, dbAll, dbRun } from '../database';
import { authenticateToken, authorizeRoles, AuthRequest } from '../middleware/auth';

const router = Router();

// Get all borrow requests (with role-based filtering)
router.get('/', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    let query = `
      SELECT br.*, 
             u.username, u.name as borrowerName, u.email as borrowerEmail,
             l.model, l.brand, l.serialNumber
      FROM borrow_requests br
      LEFT JOIN users u ON br.userId = u.id
      LEFT JOIN laptops l ON br.laptopId = l.id
    `;
    const params: any[] = [];

    // Borrowers can only see their own requests
    if (req.user!.role === 'borrower') {
      query += ' WHERE br.userId = ?';
      params.push(req.user!.id);
    }

    query += ' ORDER BY br.requestDate DESC';

    const requests = await dbAll(query, params);
    res.json(requests);
  } catch (error) {
    console.error('Get borrow requests error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get active borrow requests
router.get('/active', authenticateToken, authorizeRoles('admin', 'staff'), async (req: AuthRequest, res: Response) => {
  try {
    const requests = await dbAll(`
      SELECT br.*, 
             u.username, u.name as borrowerName, u.email as borrowerEmail,
             l.model, l.brand, l.serialNumber
      FROM borrow_requests br
      LEFT JOIN users u ON br.userId = u.id
      LEFT JOIN laptops l ON br.laptopId = l.id
      WHERE br.status = 'approved' AND br.actualReturnDate IS NULL
      ORDER BY br.expectedReturnDate ASC
    `);
    res.json(requests);
  } catch (error) {
    console.error('Get active requests error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get overdue borrow requests
router.get('/overdue', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const requests = await dbAll(`
      SELECT br.*, 
             u.username, u.name as borrowerName, u.email as borrowerEmail,
             l.model, l.brand, l.serialNumber
      FROM borrow_requests br
      LEFT JOIN users u ON br.userId = u.id
      LEFT JOIN laptops l ON br.laptopId = l.id
      WHERE br.status = 'approved' 
        AND br.actualReturnDate IS NULL
        AND br.expectedReturnDate < datetime('now')
      ORDER BY br.expectedReturnDate ASC
    `);
    res.json(requests);
  } catch (error) {
    console.error('Get overdue requests error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get borrowing history
router.get('/history', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    let query = `
      SELECT br.*, 
             u.username, u.name as borrowerName, u.email as borrowerEmail,
             l.model, l.brand, l.serialNumber
      FROM borrow_requests br
      LEFT JOIN users u ON br.userId = u.id
      LEFT JOIN laptops l ON br.laptopId = l.id
      WHERE br.status = 'returned'
    `;
    const params: any[] = [];

    // Borrowers can only see their own history
    if (req.user!.role === 'borrower') {
      query += ' AND br.userId = ?';
      params.push(req.user!.id);
    }

    query += ' ORDER BY br.actualReturnDate DESC';

    const requests = await dbAll(query, params);
    res.json(requests);
  } catch (error) {
    console.error('Get history error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create borrow request
router.post('/', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const { laptopId, expectedReturnDate, purpose, notes } = req.body;

    if (!laptopId || !expectedReturnDate) {
      return res.status(400).json({ error: 'Laptop ID and expected return date are required' });
    }

    // Check if laptop exists and is available
    const laptop = await dbGet('SELECT * FROM laptops WHERE id = ?', [laptopId]) as any;
    if (!laptop) {
      return res.status(404).json({ error: 'Laptop not found' });
    }

    if (laptop.status !== 'available') {
      return res.status(400).json({ error: 'Laptop is not available' });
    }

    const result = await dbRun(
      'INSERT INTO borrow_requests (userId, laptopId, expectedReturnDate, purpose, notes, status) VALUES (?, ?, ?, ?, ?, ?)',
      [req.user!.id, laptopId, expectedReturnDate, purpose || '', notes || '', 'pending']
    ) as any;

    const newRequest = await dbGet(`
      SELECT br.*, 
             u.username, u.name as borrowerName, u.email as borrowerEmail,
             l.model, l.brand, l.serialNumber
      FROM borrow_requests br
      LEFT JOIN users u ON br.userId = u.id
      LEFT JOIN laptops l ON br.laptopId = l.id
      WHERE br.id = ?
    `, [result.lastID]);

    res.status(201).json(newRequest);
  } catch (error) {
    console.error('Create borrow request error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Approve borrow request (admin/staff only)
router.put('/:id/approve', authenticateToken, authorizeRoles('admin', 'staff'), async (req: AuthRequest, res: Response) => {
  try {
    const request = await dbGet(
      'SELECT * FROM borrow_requests WHERE id = ?',
      [req.params.id]
    ) as any;

    if (!request) {
      return res.status(404).json({ error: 'Borrow request not found' });
    }

    if (request.status !== 'pending') {
      return res.status(400).json({ error: 'Request is not pending' });
    }

    // Update laptop status to borrowed
    await dbRun('UPDATE laptops SET status = ? WHERE id = ?', ['borrowed', request.laptopId]);

    // Update request status
    await dbRun(
      'UPDATE borrow_requests SET status = ?, approvalDate = datetime("now") WHERE id = ?',
      ['approved', req.params.id]
    );

    const updatedRequest = await dbGet(`
      SELECT br.*, 
             u.username, u.name as borrowerName, u.email as borrowerEmail,
             l.model, l.brand, l.serialNumber
      FROM borrow_requests br
      LEFT JOIN users u ON br.userId = u.id
      LEFT JOIN laptops l ON br.laptopId = l.id
      WHERE br.id = ?
    `, [req.params.id]);

    res.json(updatedRequest);
  } catch (error) {
    console.error('Approve request error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Reject borrow request (admin/staff only)
router.put('/:id/reject', authenticateToken, authorizeRoles('admin', 'staff'), async (req: AuthRequest, res: Response) => {
  try {
    const { rejectionReason } = req.body;

    const request = await dbGet(
      'SELECT * FROM borrow_requests WHERE id = ?',
      [req.params.id]
    ) as any;

    if (!request) {
      return res.status(404).json({ error: 'Borrow request not found' });
    }

    if (request.status !== 'pending') {
      return res.status(400).json({ error: 'Request is not pending' });
    }

    await dbRun(
      'UPDATE borrow_requests SET status = ?, rejectionReason = ? WHERE id = ?',
      ['rejected', rejectionReason || '', req.params.id]
    );

    const updatedRequest = await dbGet(`
      SELECT br.*, 
             u.username, u.name as borrowerName, u.email as borrowerEmail,
             l.model, l.brand, l.serialNumber
      FROM borrow_requests br
      LEFT JOIN users u ON br.userId = u.id
      LEFT JOIN laptops l ON br.laptopId = l.id
      WHERE br.id = ?
    `, [req.params.id]);

    res.json(updatedRequest);
  } catch (error) {
    console.error('Reject request error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Return laptop (admin/staff or the borrower)
router.put('/:id/return', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const { notes } = req.body;

    const request = await dbGet(
      'SELECT * FROM borrow_requests WHERE id = ?',
      [req.params.id]
    ) as any;

    if (!request) {
      return res.status(404).json({ error: 'Borrow request not found' });
    }

    if (request.status !== 'approved') {
      return res.status(400).json({ error: 'Request is not approved' });
    }

    // Check authorization: borrower can return their own, staff/admin can return any
    if (req.user!.role === 'borrower' && request.userId !== req.user!.id) {
      return res.status(403).json({ error: 'Not authorized to return this laptop' });
    }

    // Update laptop status to available
    await dbRun('UPDATE laptops SET status = ? WHERE id = ?', ['available', request.laptopId]);

    // Update request status
    await dbRun(
      'UPDATE borrow_requests SET status = ?, actualReturnDate = datetime("now"), notes = COALESCE(?, notes) WHERE id = ?',
      ['returned', notes, req.params.id]
    );

    const updatedRequest = await dbGet(`
      SELECT br.*, 
             u.username, u.name as borrowerName, u.email as borrowerEmail,
             l.model, l.brand, l.serialNumber
      FROM borrow_requests br
      LEFT JOIN users u ON br.userId = u.id
      LEFT JOIN laptops l ON br.laptopId = l.id
      WHERE br.id = ?
    `, [req.params.id]);

    res.json(updatedRequest);
  } catch (error) {
    console.error('Return laptop error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
