export interface User {
  id: number;
  username: string;
  role: 'admin' | 'staff' | 'borrower';
  email: string;
  name: string;
}

export interface Laptop {
  id: number;
  model: string;
  brand: string;
  serialNumber: string;
  specifications: string;
  status: 'available' | 'borrowed' | 'maintenance' | 'damaged';
  createdAt: string;
}

export interface BorrowRequest {
  id: number;
  userId: number;
  laptopId: number;
  status: 'pending' | 'approved' | 'rejected' | 'returned';
  requestDate: string;
  approvalDate?: string;
  expectedReturnDate?: string;
  actualReturnDate?: string;
  purpose?: string;
  notes?: string;
  rejectionReason?: string;
  username?: string;
  borrowerName?: string;
  borrowerEmail?: string;
  model?: string;
  brand?: string;
  serialNumber?: string;
}

export interface DashboardStats {
  laptops: {
    total: number;
    available: number;
    borrowed: number;
    maintenance: number;
  };
  requests: {
    pending: number;
    active: number;
    overdue: number;
  };
  users: {
    total: number;
  };
}
