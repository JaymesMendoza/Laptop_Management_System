import { Router, Response } from 'express';
import { dbGet, dbAll, dbRun } from '../database';
import { authenticateToken, authorizeRoles, AuthRequest } from '../middleware/auth';

const router = Router();

// Get all laptops (with optional filtering)
router.get('/', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const { brand, status, search } = req.query;
    
    let query = 'SELECT * FROM laptops WHERE 1=1';
    const params: any[] = [];

    if (brand) {
      query += ' AND brand = ?';
      params.push(brand);
    }

    if (status) {
      query += ' AND status = ?';
      params.push(status);
    }

    if (search) {
      query += ' AND (model LIKE ? OR serialNumber LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    query += ' ORDER BY createdAt DESC';

    const laptops = await dbAll(query, params);
    res.json(laptops);
  } catch (error) {
    console.error('Get laptops error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get available laptops
router.get('/available', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const laptops = await dbAll(
      "SELECT * FROM laptops WHERE status = 'available' ORDER BY brand, model"
    );
    res.json(laptops);
  } catch (error) {
    console.error('Get available laptops error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get laptop by ID
router.get('/:id', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const laptop = await dbGet('SELECT * FROM laptops WHERE id = ?', [req.params.id]);
    
    if (!laptop) {
      return res.status(404).json({ error: 'Laptop not found' });
    }

    res.json(laptop);
  } catch (error) {
    console.error('Get laptop error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create laptop (admin only)
router.post('/', authenticateToken, authorizeRoles('admin'), async (req: AuthRequest, res: Response) => {
  try {
    const { model, brand, serialNumber, specifications } = req.body;

    if (!model || !brand || !serialNumber) {
      return res.status(400).json({ error: 'Model, brand, and serial number are required' });
    }

    // Check if serial number already exists
    const existing = await dbGet('SELECT id FROM laptops WHERE serialNumber = ?', [serialNumber]);
    if (existing) {
      return res.status(409).json({ error: 'Serial number already exists' });
    }

    const result = await dbRun(
      'INSERT INTO laptops (model, brand, serialNumber, specifications, status) VALUES (?, ?, ?, ?, ?)',
      [model, brand, serialNumber, specifications || '', 'available']
    ) as any;

    const newLaptop = await dbGet('SELECT * FROM laptops WHERE id = ?', [result.lastID]);
    res.status(201).json(newLaptop);
  } catch (error) {
    console.error('Create laptop error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update laptop (admin only)
router.put('/:id', authenticateToken, authorizeRoles('admin'), async (req: AuthRequest, res: Response) => {
  try {
    const { model, brand, serialNumber, specifications, status } = req.body;

    const laptop = await dbGet('SELECT id FROM laptops WHERE id = ?', [req.params.id]);
    if (!laptop) {
      return res.status(404).json({ error: 'Laptop not found' });
    }

    // Check if serial number is taken by another laptop
    if (serialNumber) {
      const existing = await dbGet(
        'SELECT id FROM laptops WHERE serialNumber = ? AND id != ?',
        [serialNumber, req.params.id]
      ) as any;
      if (existing) {
        return res.status(409).json({ error: 'Serial number already exists' });
      }
    }

    await dbRun(
      'UPDATE laptops SET model = COALESCE(?, model), brand = COALESCE(?, brand), serialNumber = COALESCE(?, serialNumber), specifications = COALESCE(?, specifications), status = COALESCE(?, status) WHERE id = ?',
      [model, brand, serialNumber, specifications, status, req.params.id]
    );

    const updatedLaptop = await dbGet('SELECT * FROM laptops WHERE id = ?', [req.params.id]);
    res.json(updatedLaptop);
  } catch (error) {
    console.error('Update laptop error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete laptop (admin only)
router.delete('/:id', authenticateToken, authorizeRoles('admin'), async (req: AuthRequest, res: Response) => {
  try {
    const laptop = await dbGet('SELECT id FROM laptops WHERE id = ?', [req.params.id]);
    if (!laptop) {
      return res.status(404).json({ error: 'Laptop not found' });
    }

    await dbRun('DELETE FROM laptops WHERE id = ?', [req.params.id]);
    res.json({ message: 'Laptop deleted successfully' });
  } catch (error) {
    console.error('Delete laptop error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
