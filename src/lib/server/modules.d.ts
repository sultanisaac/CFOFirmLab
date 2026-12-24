declare module './catalog.mjs' {
  export const COMPARISON_MATRIX: any[];
  export const STAFF_PERSONAS: any[];
  export function buildDefaultSiteConfig(): any;
  export function enrichTiers(tiers: any[], quarterlyDiscountPct?: number): any[];
  export function enrichAddons(addons: any[], currency?: string): any[];
  export function getTierBySlug(slug: string, tiers?: any[], quarterlyDiscountPct?: number): any;
  export function calculateRetainerPricing(tierSlug: string, billing: string, addonIds?: string[], siteConfig?: any): any;
  export function getPodForTier(tierSlug: string, advisoryTeam?: any[]): any[];
  export function formatMoneyServer(value: number, currency?: string): string;
  export function compactMoneyServer(value: number, currency?: string): string;
}

declare module './seed.mjs' {
  export function hashPassword(password: string): string;
  export function verifyPassword(password: string, stored: string): boolean;
  export function createSimplePdfBuffer(title: string, subtitle: string, lines: string[]): Buffer;
  export function getNextBusinessDays(count?: number, blackoutDates?: string[]): string[];
  export function buildSeedDatasets(): any;
  export function createSeedAdminAccounts(): any[];
  export function getSeededFileMap(): Map<string, any>;
}

declare module './db.mjs' {
  export const KEYS: any;
  export function getStorageMode(): string;
  export function getFileStorageMode(): string;
  export function ensureSeeded(forceReseed?: boolean): Promise<void>;
  export function getSiteConfig(): Promise<any>;
  export function saveSiteConfig(cfg: any): Promise<any>;
  export function getAdmins(): Promise<any[]>;
  export function getBookings(): Promise<any[]>;
  export function saveBookings(list: any[]): Promise<any[]>;
  export function getClients(): Promise<any[]>;
  export function saveClients(list: any[]): Promise<any[]>;
  export function getInvoices(): Promise<any[]>;
  export function saveInvoices(list: any[]): Promise<any[]>;
  export function getActivity(): Promise<any[]>;
  export function appendActivity(type: string, title: string, detail: string): Promise<any>;
  export function getClientReports(clientId: string): Promise<any[]>;
  export function saveClientReports(clientId: string, reports: any[]): Promise<any[]>;
  export function getClientDocs(clientId: string): Promise<any[]>;
  export function saveClientDocs(clientId: string, docs: any[]): Promise<any[]>;
  export function getClientRequests(clientId: string): Promise<any[]>;
  export function saveClientRequests(clientId: string, requests: any[]): Promise<any[]>;
  export function getClientClose(clientId: string): Promise<any[]>;
  export function saveClientClose(clientId: string, steps: any[]): Promise<any[]>;
  export function getClientTax(clientId: string): Promise<any[]>;
  export function saveClientTax(clientId: string, items: any[]): Promise<any[]>;
  export function getClientMessages(clientId: string): Promise<any[]>;
  export function saveClientMessages(clientId: string, messages: any[]): Promise<any[]>;
  export function getSessionRecord(token: string): Promise<any>;
  export function setSessionRecord(token: string, record: any): Promise<any>;
  export function deleteSessionRecord(token: string): Promise<void>;
  export function saveFilePayload(docId: string, storedFilename: string, buffer: Buffer, contentType?: string): Promise<any>;
  export function readFilePayload(doc: any): Promise<{ buffer: Buffer; contentType: string } | null>;
  export function deleteFilePayload(doc: any): Promise<void>;
  export function exportFullBackup(): Promise<any>;
  export function sanitizeClient(client: any): any;
  export function sanitizeAdmin(admin: any): any;
}

declare module './xendit.mjs' {
  export function getXenditConfigStatus(req?: any): any;
  export function resolveAppBaseUrl(req?: any): string;
  export function verifyXenditWebhookToken(headerToken: string | null): boolean;
  export function createXenditHostedInvoice(opts: any): Promise<any>;
  export function fetchXenditInvoiceStatus(xenditInvoiceId: string): Promise<any>;
}

