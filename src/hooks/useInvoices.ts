import { useState, useCallback, useMemo } from 'react';
import { Invoice, InvoiceStatus } from '@/types/invoice.types';

const MOCK_INVOICES: Invoice[] = [
  {
    id: 'inv-1',
    invoiceNumber: 'INV-2024-001',
    description: 'Monthly Rent - January 2024',
    category: 'rent',
    amount: 1200,
    currency: 'USD',
    status: 'paid',
    issueDate: '2024-01-01',
    dueDate: '2024-01-05',
    paidDate: '2024-01-03',
  },
  {
    id: 'inv-2',
    invoiceNumber: 'INV-2024-002',
    description: 'Parking Fee - January 2024',
    category: 'parking',
    amount: 75,
    currency: 'USD',
    status: 'paid',
    issueDate: '2024-01-01',
    dueDate: '2024-01-10',
    paidDate: '2024-01-08',
  },
  {
    id: 'inv-3',
    invoiceNumber: 'INV-2024-003',
    description: 'Monthly Rent - February 2024',
    category: 'rent',
    amount: 1200,
    currency: 'USD',
    status: 'due',
    issueDate: '2024-02-01',
    dueDate: '2024-02-05',
  },
  {
    id: 'inv-4',
    invoiceNumber: 'INV-2024-004',
    description: 'Pool & Gym Access - Q1 2024',
    category: 'amenity',
    amount: 150,
    currency: 'USD',
    status: 'overdue',
    issueDate: '2024-01-15',
    dueDate: '2024-01-31',
  },
  {
    id: 'inv-5',
    invoiceNumber: 'INV-2024-005',
    description: 'Utilities - January 2024',
    category: 'utilities',
    amount: 95,
    currency: 'USD',
    status: 'due',
    issueDate: '2024-02-01',
    dueDate: '2024-02-15',
  },
];

export const useInvoices = () => {
  const [invoices] = useState<Invoice[]>(MOCK_INVOICES);
  const [activeTab, setActiveTab] = useState<'all' | InvoiceStatus>('all');

  const paidInvoices = useMemo(() => invoices.filter(i => i.status === 'paid'), [invoices]);
  const dueInvoices = useMemo(() => invoices.filter(i => i.status === 'due'), [invoices]);
  const overdueInvoices = useMemo(() => invoices.filter(i => i.status === 'overdue'), [invoices]);

  const filteredInvoices = useMemo(() => {
    if (activeTab === 'all') return invoices;
    return invoices.filter(i => i.status === activeTab);
  }, [invoices, activeTab]);

  const totalDue = useMemo(() => {
    return [...dueInvoices, ...overdueInvoices].reduce((sum, i) => sum + i.amount, 0);
  }, [dueInvoices, overdueInvoices]);

  const getInvoiceById = useCallback(
    (id: string) => invoices.find(i => i.id === id),
    [invoices]
  );

  return {
    invoices,
    filteredInvoices,
    paidInvoices,
    dueInvoices,
    overdueInvoices,
    totalDue,
    activeTab,
    setActiveTab,
    getInvoiceById,
  };
};
