/**
 * Utilitaires de validation pour les formulaires
 */

/**
 * Validation stricte du numéro de téléphone
 * Supporte les formats sénégalais et internationaux:
 * - Sénégal: 77 123 45 67, 70 123 45 67, +221 77 123 45 67
 * - International: +1 234 567 8900, +44 20 1234 5678
 */
export const validatePhone = (phone: string): boolean => {
  if (!phone || typeof phone !== 'string') {
    return false;
  }

  // Nettoyer le numéro (enlever espaces, tirets, parenthèses)
  const cleanPhone = phone.replace(/[\s\-()]/g, '');

  // Format international avec indicatif pays (+221, +33, +1, etc.)
  const internationalRegex = /^\+\d{1,3}\d{6,14}$/;

  // Format sénégalais local (9 chiffres, commence par 7 ou 3)
  const senegalRegex = /^[73]\d{8}$/;

  return internationalRegex.test(cleanPhone) || senegalRegex.test(cleanPhone);
};

/**
 * Validation stricte de l'email
 * Utilise une regex conforme RFC 5322 simplifiée
 */
export const validateEmail = (email: string): boolean => {
  if (!email || typeof email !== 'string') {
    return false;
  }

  // Regex basée sur RFC 5322 (simplifié mais robuste)
  const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;

  if (!emailRegex.test(email)) {
    return false;
  }

  // Vérifications additionnelles
  const parts = email.split('@');
  if (parts.length !== 2) {
    return false;
  }

  const [localPart, domain] = parts;

  // Local part ne doit pas dépasser 64 caractères
  if (localPart.length > 64) {
    return false;
  }

  // Domain ne doit pas dépasser 255 caractères
  if (domain.length > 255) {
    return false;
  }

  // Domain doit contenir au moins un point
  if (!domain.includes('.')) {
    return false;
  }

  // TLD (top-level domain) doit avoir au moins 2 caractères
  const tld = domain.split('.').pop();
  if (!tld || tld.length < 2) {
    return false;
  }

  return true;
};

/**
 * Validation de la plaque d'immatriculation
 * Supporte principalement le format français (AA-123-AA ou AA123AA)
 * et format international générique
 */
export const validatePlateNumber = (plate: string): boolean => {
  if (!plate || typeof plate !== 'string') {
    return false;
  }

  // Nettoyer la plaque (enlever espaces, tirets)
  const cleanPlate = plate.replace(/[\s\-]/g, '').toUpperCase();

  // Minimum 2 caractères, maximum 15
  if (cleanPlate.length < 2 || cleanPlate.length > 15) {
    return false;
  }

  // Format français moderne (AA-123-AA ou AA123AA)
  const frenchModernRegex = /^[A-Z]{2}\d{3}[A-Z]{2}$/;

  // Format français ancien (123 AA 12 ou 123AA12)
  const frenchOldRegex = /^\d{1,4}[A-Z]{1,3}\d{2}$/;

  // Format international générique (alphanumerique, au moins une lettre et un chiffre)
  const internationalRegex = /^(?=.*[A-Z])(?=.*\d)[A-Z0-9]{2,15}$/;

  return (
    frenchModernRegex.test(cleanPlate) ||
    frenchOldRegex.test(cleanPlate) ||
    internationalRegex.test(cleanPlate)
  );
};

/**
 * Validation du nom (nom de personne ou entreprise)
 * Au moins 2 caractères, pas que des chiffres
 */
export const validateName = (name: string): boolean => {
  if (!name || typeof name !== 'string') {
    return false;
  }

  const trimmedName = name.trim();

  // Au moins 2 caractères
  if (trimmedName.length < 2) {
    return false;
  }

  // Maximum 100 caractères
  if (trimmedName.length > 100) {
    return false;
  }

  // Ne doit pas être que des chiffres
  if (/^\d+$/.test(trimmedName)) {
    return false;
  }

  // Doit contenir au moins une lettre
  if (!/[a-zA-ZÀ-ÿ]/.test(trimmedName)) {
    return false;
  }

  return true;
};

/**
 * Validation de la durée (en heures)
 * Doit être entre min et max heures
 */
export const validateDuration = (
  duration: string | number,
  min: number = 1,
  max: number = 24
): boolean => {
  const durationNum = typeof duration === 'string' ? parseFloat(duration) : duration;

  if (isNaN(durationNum)) {
    return false;
  }

  return durationNum >= min && durationNum <= max;
};

/**
 * Sanitize input pour éviter XSS
 * Échappe les caractères HTML dangereux
 */
export const sanitizeInput = (input: string): string => {
  if (!input || typeof input !== 'string') {
    return '';
  }

  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
};

/**
 * Messages d'erreur formatés
 */
export const ValidationMessages = {
  phone: {
    required: 'Phone number is required',
    invalid:
      'Format invalide. Exemples: 77 123 45 67, +221 77 123 45 67',
  },
  email: {
    required: "Email is required",
    invalid: "Invalid email format. Example: name@example.com",
  },
  plateNumber: {
    required: "License plate is required",
    invalid:
      'Format invalide. Exemples valides: AA-123-AA, 123-AB-45, ABC123',
  },
  name: {
    required: 'Name is required',
    invalid: 'Le nom doit contenir au moins 2 caractères et au moins une lettre',
  },
  duration: {
    required: 'La durée est requise',
    invalid: 'Duration must be between 1 and 24 hours',
  },
} as const;
