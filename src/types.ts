export type TierSlug = 'core' | 'growth' | 'cfo';
export type BillingCycle = 'monthly' | 'quarterly';
export type CurrencyCode = 'IDR' | 'USD';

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

export interface HeroSlideConfig {
  id: number;
  eyebrow: string;
  headline: string;
  subcopy: string;
  primaryLabel: string;
  primaryTo: string;
  secondaryLabel: string;
  secondaryTo: string;
  image: string;
  imageAlt: string;
  showDock?: boolean;
  highlightMetrics?: Array<{ value: string; label: string }>;
}

export interface TestimonialItem {
  name: string;
  role: string;
  company: string;
  tier: string;
  initials: string;
  quote: string;
}

export interface FaqItem {
  q: string;
  a: string;
}

export interface StaffPersona {
  id: string;
  name: string;
  role: string;
  title: string;
  credentials?: string;
  initials: string;
  email: string;
  bio?: string;
}

export interface SiteConfig {
  currency: CurrencyCode;
  quarterlyDiscountPct: number;
  announcement: {
    enabled: boolean;
    text: string;
    linkLabel: string;
    linkTo: string;
  };
  heroSlides: HeroSlideConfig[];
  statsBar: Array<{ value: string; label: string }>;
  tiers: ServiceTier[];
  addons: OptionalAddon[];
  testimonials: TestimonialItem[];
  faqs: FaqItem[];
  advisoryTeam: StaffPersona[];
  contact: {
    offices: string;
    address: string;
    email: string;
    phone: string;
    advisorName: string;
    advisorTitle: string;
    advisorCredentials: string;
  };
  bookingConfig: {
    timezones: string[];
    defaultTimezone: string;
    dailySlots: string[];
    blackoutDates: string[];
  };
  comparisonMatrix?: ComparisonRow[];
}

export interface BookingDayAvailability {
  date: string;
  availableCount: number;
  bookedCount?: number;
  totalSlots: number;
  isPast?: boolean;
  isOutOfRange?: boolean;
  isWeekend?: boolean;
  isBlackout?: boolean;
}

export interface BookingAvailabilityResponse {
  today: string;
  maxDate: string;
  month: string;
  dailySlots: string[];
  blackoutDates: string[];
  timezones: string[];
  defaultTimezone: string;
  hourlyRateIdr: number;
  monthDays: Record<string, BookingDayAvailability>;
  days: BookingDayAvailability[];
}

export interface TimeSlot {
  time: string;
  available: boolean;
}

export type BookingSource = 'visitor' | 'client';
export type BookingSessionType = 'discovery' | 'advisory';

export type BookingStatus =
  | 'Scheduled'
  | 'Completed'
  | 'Proposal Sent'
  | 'Converted'
  | 'Archived';

export interface DiscoveryBooking {
  id: string;
  referenceId: string;
  groupId?: string;
  blockIndex?: number;
  blockCount?: number;
  source?: BookingSource;
  clientId?: string | null;
  sessionType?: BookingSessionType;
  hourlyRate?: number;
  blockAmount?: number;
  totalAmount?: number;
  invoiceId?: string | null;
  tier: TierSlug;
  billing: BillingCycle;
  date: string;
  time: string;
  startTime?: string;
  endTime?: string;
  slots?: string[];
  durationHours?: number;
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
  credentials?: string;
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

export interface ClientKpis {
  monthlyRevenue: number;
  revenueChangePct: string;
  netOperatingIncome: number;
  netMarginLabel: string;
  cashBalance: number;
  runwayLabel: string;
  taxReserve: number;
  taxStatusLabel: string;
}

export interface MonthlySeriesPoint {
  month: string;
  revenue: number;
  expenses: number;
  netIncome: number;
  cash: number;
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
  kpis?: ClientKpis;
  monthlySeries?: MonthlySeriesPoint[];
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
  companyName?: string;
  title: string;
  category: 'Monthly Close' | 'Tax Filings' | 'Cash Flow' | 'CFO Board Deck';
  period: string;
  publishedAt: string;
  preparedBy: string;
  status: 'Draft' | 'Published' | string;
  summary: string;
  metrics: Array<{ label: string; value: string; delta: string }>;
  rows: FinancialReportRow[];
}

export interface VaultDocument {
  id: string;
  clientId: string;
  filename: string;
  storedFilename: string;
  blobUrl?: string | null;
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
  createdAt?: string;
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
  clientId?: string;
  companyName?: string;
  entityType?: string;
  title: string;
  jurisdiction: string;
  dueDate: string;
  estimatedAmount: string;
  status:
    | 'Scheduled'
    | 'In Prep'
    | 'Waiting on Client'
    | 'Prepared'
    | 'Filed'
    | 'Verified'
    | 'On Track';
  notes: string;
}

export interface InvoiceRecord {
  id: string;
  externalId?: string;
  xenditInvoiceId?: string;
  invoiceUrl?: string;
  mode?: 'live' | 'sandbox-simulation';
  clientId: string | null;
  companyName?: string;
  date: string;
  dueDate?: string;
  paidAt?: string;
  description: string;
  tierName: string;
  billing: string;
  currency?: CurrencyCode;
  amount: number;
  status: 'PAID' | 'PENDING' | 'EXPIRED' | string;
  paymentChannel?: string;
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
  currency?: CurrencyCode;
  client: ClientProfile;
  retainer: RetainerInfo;
  pod: AdvisorMember[];
  kpis: ClientKpis;
  monthlySeries: MonthlySeriesPoint[];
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

export interface XenditConfigStatus {
  mode: 'live' | 'sandbox-simulation';
  secretConfigured: boolean;
  webhookConfigured: boolean;
  webhookUrl: string;
}

export interface AdminStaffProfile {
  id: string;
  personaId?: string;
  fullName: string;
  role: string;
  initials: string;
  email: string;
}

export interface FirmActivityItem {
  id: string;
  type: 'booking' | 'retainer' | 'document' | 'report' | 'close' | 'tax' | 'message' | 'invoice' | 'cms' | 'system';
  title: string;
  detail: string;
  createdAt: string;
}

export interface AdminSlaAlerts {
  atRiskCloseClients: Array<{
    clientId: string;
    companyName: string;
    closeSla: string;
    progressLabel: string;
  }>;
  overdueDocRequests: Array<{
    id: string;
    clientId: string;
    companyName: string;
    title: string;
    dueDate: string;
  }>;
  upcomingTaxFilings: Array<{
    id: string;
    clientId: string;
    companyName: string;
    title: string;
    dueDate: string;
    status: string;
  }>;
  unreadClientThreads: Array<{
    clientId: string;
    companyName: string;
    unreadCount: number;
  }>;
}

export interface AdminOverviewData {
  admin: AdminStaffProfile;
  personas: StaffPersona[];
  currency: CurrencyCode;
  storage: string;
  fileStorage: string;
  xendit: XenditConfigStatus;
  kpis: {
    mrr: number;
    arr: number;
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
    paidRevenue: number;
    pendingRevenue: number;
  };
  slaAlerts: AdminSlaAlerts;
  recentActivity: FirmActivityItem[];
}

export interface AdminClientRecord extends ClientProfile {
  kpis: ClientKpis;
  monthlySeries: MonthlySeriesPoint[];
  invoices: InvoiceRecord[];
  documentsCount: number;
  reportsCount: number;
  openRequestsCount: number;
  pendingReviewCount: number;
  unreadMessagesCount: number;
  reports: FinancialReport[];
  closeSteps: CloseStep[];
  taxCalendar: TaxMilestone[];
  closeSlaStatus: 'On Track' | 'At Risk' | 'Closed';
}

export interface AdminCloseMatrixRow {
  clientId: string;
  companyName: string;
  tierName: string;
  closeSla: string;
  slaStatus: 'On Track' | 'At Risk' | 'Closed';
  steps: CloseStep[];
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
