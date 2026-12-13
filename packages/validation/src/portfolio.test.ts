import { test, describe } from 'node:test';
import assert from 'node:assert';
import {
  isImageHighRes,
  validateStudioPortfolio,
  parseCatalogueCsv,
  PortfolioProjectInput,
} from './portfolio';

describe('Portfolio & Catalogue Engine (PRO-02, PRO-11, T5, T6)', () => {
  test('T6: Image resolution check (long side >= 1200 px)', () => {
    // 1600x1200 -> pass
    assert.strictEqual(isImageHighRes({ width: 1600, height: 1200 }), true);
    // 800x1400 (portrait) -> pass
    assert.strictEqual(isImageHighRes({ width: 800, height: 1400 }), true);
    // 1024x768 -> fail (< 1200px)
    assert.strictEqual(isImageHighRes({ width: 1024, height: 768 }), false);
  });

  test('T5: Studio portfolio with only 2 projects -> validation fails with exact missing count', () => {
    const validImage = {
      url: 'https://images.piqqe.com/photo1.webp',
      width: 1920,
      height: 1080,
      isCover: true,
      sizeBytes: 1024000,
    };

    const project1: PortfolioProjectInput = {
      title: 'Worli Penthouse',
      type: 'RESIDENTIAL',
      city: 'Mumbai',
      year: 2024,
      scope: 'Turnkey Luxury Interior',
      description: 'Ultra-luxury duplex penthouse overlooking the Arabian Sea with customized Italian marble.',
      images: [validImage, validImage, validImage, validImage],
    };

    const project2: PortfolioProjectInput = {
      title: 'Bandra Contemporary Apartment',
      type: 'RESIDENTIAL',
      city: 'Mumbai',
      year: 2023,
      scope: 'Spatial Layout and Millwork',
      description: 'Minimalist Scandinavian aesthetic crafted for a young family of four.',
      images: [validImage, validImage, validImage, validImage],
    };

    // 2 projects only (T5)
    const result2 = validateStudioPortfolio([project1, project2]);
    assert.strictEqual(result2.valid, false);
    assert.match(result2.message!, /requires at least 3 completed projects. Please add 1 more project/);

    // 3 projects -> pass
    const project3: PortfolioProjectInput = {
      title: 'Goa Coastal Villa',
      type: 'VILLA',
      city: 'Goa',
      year: 2022,
      scope: 'Architecture and Decor',
      description: 'Lush tropical sanctuary blending exposed laterite stone with modern teakwood elements.',
      images: [validImage, validImage, validImage, validImage],
    };

    const result3 = validateStudioPortfolio([project1, project2, project3]);
    assert.strictEqual(result3.valid, true);
  });

  test('PRO-11: Supplier CSV parser with row-level error reporting', () => {
    // CSV with 3 rows: 2 valid, 1 error (priceMin > priceMax)
    const csvContent = `Name,Brand,Category,Unit,PriceMin,PriceMax,MOQ,LeadTimeDays,ImageUrl
Carrara White Marble,Stonex,Italian Marble & Granite,SQFT,450,650,500,14,https://piqqe.com/tile.jpg
Teak Hardwood Plank,Floorex,Hardwood & Engineered Flooring,SQFT,300,500,200,7,https://piqqe.com/wood.jpg
Faulty Tile,BadBrand,Vitrified & Ceramic Tiles,SQFT,800,200,10,5,https://piqqe.com/bad.jpg`;

    const report = parseCatalogueCsv(csvContent);
    assert.strictEqual(report.totalRows, 3);
    assert.strictEqual(report.importedCount, 2);
    assert.strictEqual(report.errorCount, 1);
    assert.strictEqual(report.errors[0].rowNumber, 4); // row 4 in CSV (including header)
    assert.match(report.errors[0].error, /Minimum price cannot be greater than maximum price/);
    assert.ok(report.errorCsvContent, 'Generated downloadable error CSV');
  });
});
