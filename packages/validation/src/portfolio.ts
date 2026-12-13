import { z } from 'zod';
import { orgNameSchema, containsContactInfo } from './rules';
import { SUPPLIER_CATEGORIES, CONTRACTOR_TRADES } from './wizard';

// -------------------------------------------------------------
// Image Asset Schema (PRO-02, PRO-03, T6)
// -------------------------------------------------------------
export const imageAssetSchema = z.object({
  id: z.string().optional(),
  url: z.string().url(),
  width: z.number().int().min(1),
  height: z.number().int().min(1),
  caption: z
    .string()
    .max(150, { message: 'Caption cannot exceed 150 characters' })
    .refine((val) => !containsContactInfo(val), {
      message: 'Captions cannot contain contact details',
    })
    .optional()
    .or(z.literal('')),
  altText: z.string().max(100).optional().or(z.literal('')),
  isCover: z.boolean().default(false),
  sizeBytes: z.number().int().max(10 * 1024 * 1024, { message: 'Image cannot exceed 10 MB' }),
});

export type ImageAsset = z.infer<typeof imageAssetSchema>;

// T6 Check: Long side must be >= 1200 px
export function isImageHighRes(img: { width: number; height: number }): boolean {
  return Math.max(img.width, img.height) >= 1200;
}

// -------------------------------------------------------------
// Portfolio Project Schema (PRO-02)
// -------------------------------------------------------------
export const portfolioProjectSchema = z.object({
  id: z.string().optional(),
  title: z
    .string()
    .trim()
    .min(3, { message: 'Project title must be at least 3 characters' })
    .max(80, { message: 'Project title cannot exceed 80 characters' })
    .refine((val) => !containsContactInfo(val), {
      message: 'Project title cannot contain contact details',
    }),
  type: z.enum(['RESIDENTIAL', 'COMMERCIAL', 'HOSPITALITY', 'VILLA', 'PENTHOUSE', 'RETAIL']),
  city: z.string().min(2, { message: 'Select project location city' }),
  areaSqft: z.number().int().min(50).max(500000).optional(),
  budgetBand: z.string().optional(),
  year: z.number().int().min(2000).max(new Date().getFullYear()),
  scope: z.string().min(3, { message: 'Specify project scope (e.g. Full Turnkey, Spatial Layout & Decor)' }),
  description: z
    .string()
    .trim()
    .min(50, { message: 'Project description must be at least 50 characters' })
    .max(2000, { message: 'Project description cannot exceed 2000 characters' })
    .refine((val) => !containsContactInfo(val), {
      message: 'Project descriptions cannot contain contact numbers, emails, or links',
    }),
  images: z
    .array(imageAssetSchema)
    .min(4, { message: 'Each project requires at least 4 photos (minimum 1200px)' })
    .max(30, { message: 'Maximum 30 photos per project' }),
  beforeAfterPair: z
    .object({
      beforeUrl: z.string().url(),
      afterUrl: z.string().url(),
    })
    .optional(),
  videoUrl: z
    .string()
    .url()
    .startsWith('https://', { message: 'Video URL must be https://' })
    .optional()
    .or(z.literal('')),
  matterport3dUrl: z
    .string()
    .url()
    .startsWith('https://', { message: '3D embed URL must be https://' })
    .optional()
    .or(z.literal('')),
});

export type PortfolioProjectInput = z.infer<typeof portfolioProjectSchema>;

// T5 Check Helper: Studio/Designer minimum 3 projects with at least 4 valid (>=1200px) images each
export function validateStudioPortfolio(projects: PortfolioProjectInput[]): {
  valid: boolean;
  message?: string;
} {
  if (!projects || projects.length < 3) {
    const missing = 3 - (projects ? projects.length : 0);
    return {
      valid: false,
      message: `Studio portfolio requires at least 3 completed projects. Please add ${missing} more project${missing > 1 ? 's' : ''}.`,
    };
  }

  for (let i = 0; i < projects.length; i++) {
    const p = projects[i];
    const highResImages = p.images.filter(isImageHighRes);
    if (highResImages.length < 4) {
      return {
        valid: false,
        message: `Project "${p.title}" has only ${highResImages.length} high-resolution photos (>= 1200px). At least 4 high-res photos are required.`,
      };
    }
  }

  return { valid: true };
}

// -------------------------------------------------------------
// Supplier Product Catalogue Schema & CSV Parser (PRO-11)
// -------------------------------------------------------------
export const catalogueItemSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(2).max(100),
  brand: z.string().trim().min(2).max(60),
  category: z.string().min(2),
  unit: z.enum(['SQFT', 'SQMTR', 'PIECE', 'BOX', 'RUNNING_MTR', 'SET']),
  priceMin: z.number().min(0, { message: 'Price cannot be negative' }),
  priceMax: z.number().min(0, { message: 'Price cannot be negative' }),
  moq: z.number().int().min(1, { message: 'MOQ must be at least 1' }),
  leadTimeDays: z.number().int().min(1, { message: 'Lead time must be at least 1 day' }),
  imageUrl: z.string().url().optional().or(z.literal('')),
}).refine((data) => data.priceMin <= data.priceMax, {
  message: 'Minimum price cannot be greater than maximum price',
  path: ['priceMax'],
});

export type CatalogueItemInput = z.infer<typeof catalogueItemSchema>;

export interface CsvImportReport {
  totalRows: number;
  importedCount: number;
  errorCount: number;
  validItems: CatalogueItemInput[];
  errors: Array<{
    rowNumber: number;
    field?: string;
    error: string;
    rawRow: Record<string, string>;
  }>;
  errorCsvContent?: string;
}

// Parses raw CSV text into catalogue items with row-level error reporting (Section 3 Scenario)
export function parseCatalogueCsv(csvText: string): CsvImportReport {
  const lines = csvText.trim().split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) {
    return {
      totalRows: 0,
      importedCount: 0,
      errorCount: 0,
      validItems: [],
      errors: [{ rowNumber: 1, error: 'CSV file is empty or missing header row', rawRow: {} }],
    };
  }

  // Header row
  const headers = lines[0].split(',').map((h) => h.trim().toLowerCase());
  const validItems: CatalogueItemInput[] = [];
  const errors: CsvImportReport['errors'] = [];

  for (let i = 1; i < lines.length; i++) {
    const rowNumber = i + 1;
    const values = lines[i].split(',').map((v) => v.trim());
    const rawRow: Record<string, string> = {};
    headers.forEach((h, idx) => {
      rawRow[h] = values[idx] || '';
    });

    const candidate = {
      name: rawRow['name'] || '',
      brand: rawRow['brand'] || '',
      category: rawRow['category'] || '',
      unit: (rawRow['unit'] || 'PIECE').toUpperCase(),
      priceMin: parseFloat(rawRow['pricemin'] || rawRow['price_min'] || '0'),
      priceMax: parseFloat(rawRow['pricemax'] || rawRow['price_max'] || '0'),
      moq: parseInt(rawRow['moq'] || '1', 10),
      leadTimeDays: parseInt(rawRow['leadtimedays'] || rawRow['lead_time_days'] || '7', 10),
      imageUrl: rawRow['imageurl'] || rawRow['image_url'] || '',
    };

    const parseResult = catalogueItemSchema.safeParse(candidate);
    if (parseResult.success) {
      validItems.push(parseResult.data as CatalogueItemInput);
    } else {
      const issue = parseResult.error.issues[0];
      errors.push({
        rowNumber,
        field: issue ? issue.path.join('.') : undefined,
        error: issue ? issue.message : 'Invalid row values',
        rawRow,
      });
    }
  }

  // Generate downloadable error CSV content if there are errors
  let errorCsvContent: string | undefined = undefined;
  if (errors.length > 0) {
    const errorHeaders = ['RowNumber', 'ErrorReason', ...headers];
    const errorRows = errors.map((err) => {
      const rowVals = headers.map((h) => err.rawRow[h] || '');
      return [err.rowNumber, `"${err.error.replace(/"/g, '""')}"`, ...rowVals].join(',');
    });
    errorCsvContent = [errorHeaders.join(','), ...errorRows].join('\n');
  }

  return {
    totalRows: lines.length - 1,
    importedCount: validItems.length,
    errorCount: errors.length,
    validItems,
    errors,
    errorCsvContent,
  };
}

// -------------------------------------------------------------
// Contractor Work Gallery & Crew Details (PRO-12)
// -------------------------------------------------------------
export const contractorWorkGallerySchema = z.object({
  workPhotos: z
    .array(imageAssetSchema)
    .min(3, { message: 'Contractors must upload at least 3 completed site work photos' }),
  crewSize: z.number().int().min(1, { message: 'Crew size must be at least 1' }).max(500),
  trades: z
    .array(z.string())
    .min(1, { message: 'Select at least 1 trade capability' }),
  turnkeyOffered: z.boolean().default(false),
  minJobSizeBudget: z.string().optional(),
  travelRadiusKm: z.number().int().min(5).max(500).default(50),
});

export type ContractorWorkGalleryInput = z.infer<typeof contractorWorkGallerySchema>;
