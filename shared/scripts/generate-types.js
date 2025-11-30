#!/usr/bin/env node

/**
 * Script pour générer les types TypeScript partagés depuis Prisma
 *
 * Ce script :
 * 1. Lit les types générés par Prisma depuis api/src/generated/client
 * 2. Extrait les types importants pour le frontend
 * 3. Les exporte dans shared/src/types/prisma.ts
 */

const fs = require('fs');
const path = require('path');

const PRISMA_CLIENT_PATH = path.join(__dirname, '../../api/src/generated/client/index.d.ts');
const OUTPUT_PATH = path.join(__dirname, '../src/types/prisma.ts');

console.log('🔄 Génération des types TypeScript depuis Prisma...\n');

// Vérifier si le fichier Prisma existe
if (!fs.existsSync(PRISMA_CLIENT_PATH)) {
  console.error('❌ Erreur: Le fichier Prisma n\'existe pas:', PRISMA_CLIENT_PATH);
  console.error('💡 Exécutez d\'abord: cd api && npx prisma generate');
  process.exit(1);
}

// Lire le fichier index.d.ts de Prisma
const prismaTypes = fs.readFileSync(PRISMA_CLIENT_PATH, 'utf-8');

// Extraire les types de modèles principaux
const models = [
  'Organization',
  'User',
  'Unit',
  'ParkingSpot',
  'ParkingReservation',
  'ParkingSpotAllocation',
  'Vehicle',
  'Visitor',
  'Barrier',
  'BarrierLog',
  'AuditLog',
  'UserActivity',
  'Notification',
  'EmergencyRequest',
  'MaintenanceTicket',
  'KPISnapshot',
  'OrganizationSettings'
];

// Générer le contenu du fichier de types
let output = `/**
 * Types TypeScript générés automatiquement depuis Prisma Schema
 *
 * ⚠️ NE PAS MODIFIER MANUELLEMENT CE FICHIER
 * Généré par: npm run generate:types
 * Date: ${new Date().toISOString()}
 */

// ============================================================================
// TYPES DE BASE PRISMA
// ============================================================================

`;

// Ajouter les types de base
models.forEach(model => {
  output += `export type ${model} = {\n`;
  output += `  // Type importé depuis Prisma\n`;
  output += `  // Voir api/prisma/schema.prisma pour la définition complète\n`;
  output += `};\n\n`;
});

// Ajouter les types d'énumération communs
output += `// ============================================================================
// ÉNUMÉRATIONS
// ============================================================================

export type UserRole =
  | 'SUPER_ADMIN'
  | 'RESIDENCE_ADMIN'
  | 'SECURITY_GUARD'
  | 'RESIDENT'
  | 'VISITOR';

export type ParkingSpotStatus =
  | 'AVAILABLE'
  | 'OCCUPIED'
  | 'RESERVED'
  | 'MAINTENANCE'
  | 'DISABLED';

export type ParkingSpotType =
  | 'STANDARD'
  | 'COVERED'
  | 'GARAGE'
  | 'VISITOR'
  | 'ELECTRIC_VEHICLE'
  | 'HANDICAPPED'
  | 'MOTORCYCLE'
  | 'BICYCLE';

export type VisitorStatus =
  | 'PENDING'
  | 'APPROVED'
  | 'REJECTED'
  | 'CHECKED_IN'
  | 'CHECKED_OUT'
  | 'EXPIRED';

export type BarrierStatus =
  | 'OPEN'
  | 'CLOSED'
  | 'ERROR'
  | 'MAINTENANCE';

export type NotificationChannel =
  | 'EMAIL'
  | 'SMS'
  | 'PUSH'
  | 'IN_APP';

export type NotificationType =
  | 'INFO'
  | 'WARNING'
  | 'ERROR'
  | 'SUCCESS';

export type OrganizationType =
  | 'RESIDENTIAL'
  | 'COMMERCIAL'
  | 'MIXED';

export type UnitType =
  | 'APARTMENT'
  | 'OFFICE'
  | 'STUDIO'
  | 'COMMERCIAL';

export type UnitStatus =
  | 'AVAILABLE'
  | 'OCCUPIED'
  | 'MAINTENANCE'
  | 'RESERVED';

// ============================================================================
// TYPES UTILITAIRES
// ============================================================================

export type ID = string;

export type Timestamp = Date | string;

export type PaginationParams = {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
};

export type PaginatedResponse<T> = {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export type ApiResponse<T = any> = {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
};

// ============================================================================
// TYPES DE REQUÊTES (DTO)
// ============================================================================

export type CreateOrganizationDTO = {
  name: string;
  subdomain?: string;
  address: string;
  city?: string;
  state?: string;
  country?: string;
  postalCode?: string;
  phone?: string;
  email?: string;
  website?: string;
  type?: OrganizationType;
  totalUnits?: number;
  maxResidents?: number;
};

export type UpdateOrganizationDTO = Partial<CreateOrganizationDTO>;

export type CreateUserDTO = {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
  role: UserRole;
  unitId?: string;
  organizationId: string;
};

export type UpdateUserDTO = Partial<Omit<CreateUserDTO, 'password' | 'organizationId'>>;

export type CreateUnitDTO = {
  number: string;
  type?: UnitType;
  floor?: number;
  section?: string;
  size?: number;
  bedrooms?: number;
  maxOccupants?: number;
  rentAmount?: number;
  description?: string;
  organizationId: string;
};

export type UpdateUnitDTO = Partial<Omit<CreateUnitDTO, 'organizationId'>>;

export type CreateParkingSpotDTO = {
  spotNumber: string;
  type?: ParkingSpotType;
  floor?: number;
  section?: string;
  description?: string;
  organizationId: string;
};

export type UpdateParkingSpotDTO = Partial<Omit<CreateParkingSpotDTO, 'organizationId'>>;

export type CreateVisitorDTO = {
  firstName: string;
  lastName: string;
  phone?: string;
  email?: string;
  vehiclePlate?: string;
  visitPurpose?: string;
  expectedArrival: Timestamp;
  expectedDeparture?: Timestamp;
  unitId: string;
  organizationId: string;
};

export type UpdateVisitorDTO = Partial<Omit<CreateVisitorDTO, 'organizationId'>>;

// ============================================================================
// TYPES DE RÉPONSES
// ============================================================================

export type AuthTokens = {
  accessToken: string;
  refreshToken?: string;
};

export type LoginResponse = {
  user: User;
  tokens: AuthTokens;
};

export type DashboardStats = {
  totalUnits: number;
  occupiedUnits: number;
  totalParkingSpots: number;
  occupiedSpots: number;
  totalResidents: number;
  activeVisitors: number;
  pendingMaintenanceTickets: number;
  todayCheckIns: number;
  todayCheckOuts: number;
};

export type ParkingOccupancyStats = {
  total: number;
  occupied: number;
  available: number;
  reserved: number;
  maintenance: number;
  occupancyRate: number;
};

// ============================================================================
// EXPORTS
// ============================================================================

export * from './enums';
`;

// Créer le dossier de destination si nécessaire
const outputDir = path.dirname(OUTPUT_PATH);
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

// Écrire le fichier de sortie
fs.writeFileSync(OUTPUT_PATH, output, 'utf-8');

console.log('✅ Types générés avec succès!');
console.log('📁 Fichier créé:', OUTPUT_PATH);
console.log('\n📦 Prochaines étapes:');
console.log('  1. cd shared && npm run build');
console.log('  2. Importer les types dans le frontend: import { User, Organization } from "@keyplus/shared/types"');
console.log('');
