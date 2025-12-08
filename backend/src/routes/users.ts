import { Router, Response } from 'express';
import bcrypt from 'bcryptjs';
import { dbGet, dbAll, dbRun } from '../database';
import { authenticateToken, authorizeRoles, AuthRequest } from '../middleware/auth';

const router = Router();

// Get user profile
router.get('/profile', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const user = await dbGet(
      'SELECT id, username, role, email, name, createdAt FROM users WHERE id = ?',
      [req.user!.id]
    );

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update user profile
router.put('/profile', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const { email, name, currentPassword, newPassword } = req.body;

    // If changing password, verify current password
    if (newPassword) {
      if (!currentPassword) {
        return res.status(400).json({ error: 'Current password required to change password' });
      }

      const user = await dbGet('SELECT password FROM users WHERE id = ?', [req.user!.id]) as any;
      const validPassword = await bcrypt.compare(currentPassword, user.password);
      
      if (!validPassword) {
        return res.status(401).json({ error: 'Current password is incorrect' });
      }

      const hashedPassword = await bcrypt.hash(newPassword, 10);
      await dbRun(
        'UPDATE users SET password = ? WHERE id = ?',
        [hashedPassword, req.user!.id]
      );
    }

    // Update other fields
    if (email || name) {
      await dbRun(
        'UPDATE users SET email = COALESCE(?, email), name = COALESCE(?, name) WHERE id = ?',
        [email, name, req.user!.id]
      );
    }

    const updatedUser = await dbGet(
      'SELECT id, username, role, email, name, createdAt FROM users WHERE id = ?',
      [req.user!.id]
    );

    res.json(updatedUser);
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get all users (admin only)
router.get('/', authenticateToken, authorizeRoles('admin'), async (req: AuthRequest, res: Response) => {
  try {
    const users = await dbAll(
      'SELECT id, username, role, email, name, createdAt, active FROM users ORDER BY createdAt DESC'
    );
    res.json(users);
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Create user (admin only)
router.post('/', authenticateToken, authorizeRoles('admin'), async (req: AuthRequest, res: Response) => {
  try {
    const { username, password, email, name, role } = req.body;

    if (!username || !password || !email || !name || !role) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    if (!['admin', 'staff', 'borrower'].includes(role)) {
      return res.status(400).json({ error: 'Invalid role' });
    }

    // Check if user already exists
    const existingUser = await dbGet(
      'SELECT id FROM users WHERE username = ? OR email = ?',
      [username, email]
    );

    if (existingUser) {
      return res.status(409).json({ error: 'Username or email already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const result = await dbRun(
      'INSERT INTO users (username, password, email, name, role) VALUES (?, ?, ?, ?, ?)',
      [username, hashedPassword, email, name, role]
    ) as any;

    const newUser = await dbGet(
      'SELECT id, username, role, email, name, createdAt, active FROM users WHERE id = ?',
      [result.lastID]
    );

    res.status(201).json(newUser);
  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Deactivate user (admin only)
router.delete('/:id', authenticateToken, authorizeRoles('admin'), async (req: AuthRequest, res: Response) => {
  try {
    const userId = parseInt(req.params.id);

    if (userId === req.user!.id) {
      return res.status(400).json({ error: 'Cannot deactivate your own account' });
    }

    const user = await dbGet('SELECT id FROM users WHERE id = ?', [userId]);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    await dbRun('UPDATE users SET active = 0 WHERE id = ?', [userId]);
    res.json({ message: 'User deactivated successfully' });
  } catch (error) {
    console.error('Deactivate user error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
