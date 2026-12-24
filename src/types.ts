export type TierSlug = 'core' | 'growth' | 'cfo';
export type BillingCycle = 'monthly' | 'quarterly';

export interface ServiceTier {
  slug: TierSlug;
  name: string;
  shortName: string;
  monthlyPrice: number;
  quarterlyMonthlyPrice: number;
  quarterlyBilledTotal: number;
  closeSla: string;
  revenueStage: 'under_1m' | '1m_5m' | '5m_plus';
  revenueLabel: string;
  popular: boolean;
  badge: string | null;
  idealFor: string;
  podSummary: string;
  deliverables: string[];
}

export interface OptionalAddon {
  id: string;
  name: string;
  description: string;
  price: number;
  billingType: 'one_time' | 'monthly';
  priceLabel: string;
}

export interface ComparisonRow {
  category: string;
  feature: string;
  core: string;
  growth: string;
  cfo: string;
}

export interface BookingDayAvailability {
  date: string;
  availableCount: number;
  totalSlots: number;
}

export interface TimeSlot {
  time: string;
  available: boolean;
}

export type BookingStatus =
  | 'Scheduled'
  | 'Completed'
  | 'Converted to Retainer'
  | 'Rescheduled'
  | 'No-Show';

export interface DiscoveryBooking {
  id: string;
  referenceId: string;
  tier: TierSlug;
  billing: BillingCycle;
  date: string;
  time: string;
  timezone: string;
  fullName: string;
  email: string;
  companyName: string;
  phone?: string;
  entityType: string;
  annualRevenue: string;
  software: string;
  goals: string[];
  notes?: string;
  status?: BookingStatus;
  advisorNotes?: string;
  advisorName: string;
  zoomUrl: string;
  createdAt: string;
}

export interface AdvisorMember {
  name: string;
  role: string;
  credentials: string;
  initials: string;
  email: string;
}

export interface RetainerInfo {
  tierSlug: TierSlug;
  tierName: string;
  billing: BillingCycle;
  monthlyRate: number;
  effectiveMonthlyRate: number;
  cycleTotal: number;
  addons: string[];
  closeSla: string;
  paymentMethodLabel: string;
  status: string;
  signedBy: string;
  signedAt: string;
  nextBillingDate: string;
  history?: Array<{ date: string; note: string }>;
}

export interface ClientProfile {
  id: string;
  isDemo?: boolean;
  fullName: string;
  email: string;
  companyName: string;
  entityType: string;
  industry: string;
  employees: number;
  createdAt: string;
  retainer: RetainerInfo;
  pod: AdvisorMember[];
  closeSteps?: CloseStep[];
  taxCalendar?: TaxMilestone[];
}

export interface FinancialReportRow {
  lineItem: string;
  category: string;
  current: number;
  prior: number;
  isBold?: boolean;
}

export interface FinancialReport {
  id: string;
  clientId: string;
  title: string;
  category: 'Monthly Close' | 'Tax Filings' | 'Cash Flow' | 'CFO Board Deck';
  period: string;
  publishedAt: string;
  preparedBy: string;
  status: string;
  summary: string;
  metrics: Array<{ label: string; value: string; delta: string }>;
  rows: FinancialReportRow[];
}

export interface VaultDocument {
  id: string;
  clientId: string;
  filename: string;
  storedFilename: string;
  category: string;
  taxYear: string;
  uploadedBy: string;
  uploadedAt: string;
  sizeBytes: number;
  status: 'Verified' | 'Under Review' | 'Action Required';
  notes?: string;
  requestId?: string | null;
  companyName?: string;
  clientName?: string;
}

export interface DocumentRequest {
  id: string;
  clientId: string;
  title: string;
  category: string;
  taxYear: string;
  requestedBy: string;
  dueDate: string;
  status: 'Action Required' | 'Submitted' | 'Verified';
  description: string;
  fulfilledDocumentId?: string | null;
  companyName?: string;
}

export interface CloseStep {
  id: string;
  day: string;
  title: string;
  owner: string;
  status: 'Completed' | 'In Progress' | 'Pending';
  completedAt: string;
  note: string;
}

export interface TaxMilestone {
  id: string;
  title: string;
  jurisdiction: string;
  dueDate: string;
  estimatedAmount: string;
  status:
    | 'Scheduled'
    | 'Prepared'
    | 'Filed'
    | 'Verified'
    | 'Under Review'
    | 'On Track'
    | 'Action Required';
  notes: string;
}

export interface InvoiceRecord {
  id: string;
  clientId: string;
  date: string;
  description: string;
  tierName: string;
  billing: BillingCycle;
  amount: number;
  status: string;
  paymentMethod: string;
  lineItems: Array<{ label: string; amount: number }>;
}

export interface AdvisorMessage {
  id: string;
  clientId: string;
  senderName: string;
  senderRole: string;
  senderType: 'advisor' | 'client';
  topic: 'Bookkeeping' | 'Tax Strategy' | 'CFO Advisory' | 'Billing';
  body: string;
  createdAt: string;
  readByAdmin?: boolean;
}

export interface PortalOverviewData {
  client: ClientProfile;
  retainer: RetainerInfo;
  pod: AdvisorMember[];
  kpis: {
    monthlyRevenue: number;
    revenueChangePct: string;
    netOperatingIncome: number;
    netMarginLabel: string;
    cashBalance: number;
    runwayLabel: string;
    taxReserve: number;
    taxStatusLabel: string;
  };
  monthlySeries: Array<{
    month: string;
    revenue: number;
    expenses: number;
    netIncome: number;
    cash: number;
  }>;
  expenseBreakdown: Array<{
    category: string;
    amount: number;
    share: number;
    color: string;
  }>;
  closeSteps: CloseStep[];
  taxCalendar: TaxMilestone[];
  openRequestsCount: number;
  openRequests: DocumentRequest[];
  recentReports: FinancialReport[];
  invoices: InvoiceRecord[];
}

// ---------- FIRM ADMIN TYPES ----------

export interface AdminStaffProfile {
  id: string;
  fullName: string;
  role: string;
  initials: string;
  email: string;
}

export interface StaffPersona {
  id: string;
  name: string;
  role: string;
  title: string;
  initials: string;
  email: string;
}

export interface FirmActivityItem {
  id: string;
  type: 'booking' | 'retainer' | 'document' | 'report' | 'close' | 'tax' | 'message';
  title: string;
  detail: string;
  createdAt: string;
}

export interface AdminOverviewData {
  admin: AdminStaffProfile;
  personas: StaffPersona[];
  kpis: {
    mrr: number;
    activeClientsCount: number;
    tierBreakdown: {
      core: number;
      growth: number;
      cfo: number;
    };
    upcomingCallsCount: number;
    totalBookingsCount: number;
    pendingReviewDocsCount: number;
    unreadMessagesCount: number;
    openRequestsCount: number;
    publishedReportsCount: number;
  };
  recentActivity: FirmActivityItem[];
}

export interface AdminClientRecord extends ClientProfile {
  invoices: InvoiceRecord[];
  documentsCount: number;
  reportsCount: number;
  openRequestsCount: number;
  pendingReviewCount: number;
  unreadMessagesCount: number;
  reports: FinancialReport[];
  closeSteps: CloseStep[];
  taxCalendar: TaxMilestone[];
}

export interface AdminMessageThread {
  clientId: string;
  companyName: string;
  clientName: string;
  entityType: string;
  tierName: string;
  unreadCount: number;
  lastMessageAt: string;
  lastMessagePreview: string;
  messages: AdvisorMessage[];
}
