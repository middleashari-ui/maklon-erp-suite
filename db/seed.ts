import { db } from './index';
import {
  customers,
  suppliers,
  rawMaterials,
  finishedProducts,
  billOfMaterials,
  bomLines,
  chartOfAccounts,
  sequences
} from './schema';
import { eq } from 'drizzle-orm';

async function seed() {
  console.log('🌱 Starting database seeding...');

  // Seed Chart of Accounts
  console.log('Seeding Chart of Accounts...');
  const chartOfAccountsData = [
    // Assets
    { accountNumber: '1000', accountName: 'Current Assets', accountType: 'asset', level: 1 },
    { accountNumber: '1100', accountName: 'Cash and Cash Equivalents', accountType: 'asset', level: 2, parentAccountId: null },
    { accountNumber: '1110', accountName: 'Cash in Bank', accountType: 'asset', level: 3, parentAccountId: null },
    { accountNumber: '1200', accountName: 'Accounts Receivable', accountType: 'asset', level: 2, parentAccountId: null },
    { accountNumber: '1300', accountName: 'Inventory', accountType: 'asset', level: 2, parentAccountId: null },
    { accountNumber: '1310', accountName: 'Raw Materials Inventory', accountType: 'asset', level: 3, parentAccountId: null },
    { accountNumber: '1320', accountName: 'Work in Process Inventory', accountType: 'asset', level: 3, parentAccountId: null },
    { accountNumber: '1330', accountName: 'Finished Goods Inventory', accountType: 'asset', level: 3, parentAccountId: null },

    // Liabilities
    { accountNumber: '2000', accountName: 'Current Liabilities', accountType: 'liability', level: 1 },
    { accountNumber: '2100', accountName: 'Accounts Payable', accountType: 'liability', level: 2, parentAccountId: null },
    { accountNumber: '2200', accountName: 'Accrued Expenses', accountType: 'liability', level: 2, parentAccountId: null },

    // Equity
    { accountNumber: '3000', accountName: 'Equity', accountType: 'equity', level: 1 },
    { accountNumber: '3100', accountName: 'Capital Stock', accountType: 'equity', level: 2, parentAccountId: null },
    { accountNumber: '3200', accountName: 'Retained Earnings', accountType: 'equity', level: 2, parentAccountId: null },

    // Revenue
    { accountNumber: '4000', accountName: 'Revenue', accountType: 'revenue', level: 1 },
    { accountNumber: '4100', accountName: 'Sales Revenue', accountType: 'revenue', level: 2, parentAccountId: null },
    { accountNumber: '4200', accountName: 'Service Revenue', accountType: 'revenue', level: 2, parentAccountId: null },

    // Cost of Goods Sold
    { accountNumber: '5000', accountName: 'Cost of Goods Sold', accountType: 'expense', level: 1 },
    { accountNumber: '5100', accountName: 'Raw Materials Cost', accountType: 'expense', level: 2, parentAccountId: null },
    { accountNumber: '5200', accountName: 'Direct Labor Cost', accountType: 'expense', level: 2, parentAccountId: null },
    { accountNumber: '5300', accountName: 'Manufacturing Overhead', accountType: 'expense', level: 2, parentAccountId: null },

    // Operating Expenses
    { accountNumber: '6000', accountName: 'Operating Expenses', accountType: 'expense', level: 1 },
    { accountNumber: '6100', accountName: 'Salaries and Wages', accountType: 'expense', level: 2, parentAccountId: null },
    { accountNumber: '6200', accountName: 'Rent Expense', accountType: 'expense', level: 2, parentAccountId: null },
    { accountNumber: '6300', accountName: 'Utilities Expense', accountType: 'expense', level: 2, parentAccountId: null },
  ];

  for (const account of chartOfAccountsData) {
    await db.insert(chartOfAccounts).values(account).onConflictDoNothing();
  }

  // Seed Sequences
  console.log('Seeding Sequences...');
  const sequencesData = [
    { sequenceName: 'customer', prefix: 'CUST', currentNumber: 1, padding: 4, separator: '-' },
    { sequenceName: 'supplier', prefix: 'SUP', currentNumber: 1, padding: 4, separator: '-' },
    { sequenceName: 'raw_material', prefix: 'RM', currentNumber: 1, padding: 3, separator: '' },
    { sequenceName: 'finished_product', prefix: 'FP', currentNumber: 1, padding: 3, separator: '' },
    { sequenceName: 'sales_order', prefix: 'SO', currentNumber: 1, padding: 5, separator: '-' },
    { sequenceName: 'purchase_order', prefix: 'PO', currentNumber: 1, padding: 5, separator: '-' },
    { sequenceName: 'work_order', prefix: 'WO', currentNumber: 1, padding: 5, separator: '-' },
    { sequenceName: 'invoice', prefix: 'INV', currentNumber: 1, padding: 5, separator: '-' },
    { sequenceName: 'lot_number', prefix: 'LOT', currentNumber: 1, padding: 4, separator: '-' },
    { sequenceName: 'batch_number', prefix: 'BATCH', currentNumber: 1, padding: 4, separator: '-' },
  ];

  for (const sequence of sequencesData) {
    await db.insert(sequences).values(sequence).onConflictDoNothing();
  }

  // Seed Customers
  console.log('Seeding Customers...');
  const customersData = [
    {
      code: 'CUST0001',
      name: 'CV Kosmetik Indah',
      type: 'distributor' as const,
      email: 'sales@kosmetikindah.com',
      phone: '+6221-5551234',
      address: 'Jl. Sudirman No. 123',
      city: 'Jakarta',
      province: 'DKI Jakarta',
      postalCode: '12190',
      country: 'Indonesia',
      taxId: '01.234.567.8-123.000',
      contactPerson: 'Budi Santoso',
      contactPersonPhone: '+6281-2345-6789',
      creditLimit: '50000000',
      paymentTerms: 30,
      notes: 'Major distributor for Jakarta area'
    },
    {
      code: 'CUST0002',
      name: 'PT Beauty Care Indonesia',
      type: 'wholesale' as const,
      email: 'procurement@beautycare.co.id',
      phone: '+6222-7654321',
      address: 'Jl. Asia Afrika No. 456',
      city: 'Bandung',
      province: 'Jawa Barat',
      postalCode: '40111',
      country: 'Indonesia',
      taxId: '02.345.678.9-456.000',
      contactPerson: 'Siti Nurhaliza',
      contactPersonPhone: '+6282-3456-7890',
      creditLimit: '100000000',
      paymentTerms: 45,
      notes: 'Regular wholesale customer'
    },
    {
      code: 'CUST0003',
      name: 'Personal Care Store',
      type: 'retail' as const,
      email: 'info@personalcarestore.com',
      phone: '+6231-9876543',
      address: 'Jl. Tunjungan No. 789',
      city: 'Surabaya',
      province: 'Jawa Timur',
      postalCode: '60275',
      country: 'Indonesia',
      taxId: '03.456.789.0-789.000',
      contactPerson: 'Ahmad Wijaya',
      contactPersonPhone: '+6283-4567-8901',
      creditLimit: '20000000',
      paymentTerms: 30,
      notes: 'Retail store in Surabaya'
    }
  ];

  for (const customer of customersData) {
    await db.insert(customers).values(customer).onConflictDoNothing();
  }

  // Seed Suppliers
  console.log('Seeding Suppliers...');
  const suppliersData = [
    {
      code: 'SUP0001',
      name: 'PT Bahan Baku Kosmetik',
      type: 'raw_material' as const,
      email: 'sales@bahanbakukosmetik.com',
      phone: '+6221-8765432',
      address: 'Jl. Industri Raya No. 100',
      city: 'Jakarta',
      province: 'DKI Jakarta',
      postalCode: '14340',
      country: 'Indonesia',
      taxId: '04.567.890.1-012.000',
      contactPerson: 'David Pratama',
      contactPersonPhone: '+6281-7654-3210',
      paymentTerms: 30,
      notes: 'Main raw material supplier'
    },
    {
      code: 'SUP0002',
      name: 'CV Kemasan Plastik',
      type: 'packaging' as const,
      email: 'order@kemasanplastik.com',
      phone: '+6222-3456789',
      address: 'Jl. Pabrik No. 200',
      city: 'Bandung',
      province: 'Jawa Barat',
      postalCode: '40252',
      country: 'Indonesia',
      taxId: '05.678.901.2-345.000',
      contactPerson: 'Rina Susanti',
      contactPersonPhone: '+6282-8765-4321',
      paymentTerms: 30,
      notes: 'Packaging materials supplier'
    },
    {
      code: 'SUP0003',
      name: 'PT Logistik Indonesia',
      type: 'logistics' as const,
      email: 'service@logistikindo.com',
      phone: '+6231-2345678',
      address: 'Jl. Pelabuhan No. 50',
      city: 'Surabaya',
      province: 'Jawa Timur',
      postalCode: '60177',
      country: 'Indonesia',
      taxId: '06.789.012.3-456.000',
      contactPerson: 'Eko Prasetyo',
      contactPersonPhone: '+6283-9876-5432',
      paymentTerms: 14,
      notes: 'Logistics and shipping services'
    }
  ];

  for (const supplier of suppliersData) {
    await db.insert(suppliers).values(supplier).onConflictDoNothing();
  }

  // Seed Raw Materials
  console.log('Seeding Raw Materials...');
  const rawMaterialsData = [
    {
      code: 'RM001',
      name: 'Gliserin',
      description: 'Glycerin USP grade for cosmetic formulations',
      category: 'base' as const,
      baseUom: 'kg' as const,
      currentStock: '500',
      minStock: '100',
      maxStock: '2000',
      standardCost: '15000',
      averageCost: '15200',
      lastPurchaseCost: '15500',
      shelfLifeMonths: 36,
      storageCondition: 'Cool, dry place away from light',
      notes: 'Natural glycerin from vegetable oil'
    },
    {
      code: 'RM002',
      name: 'Natrium Lauryl Sulfat',
      description: 'Sodium Lauryl Sulfate surfactant',
      category: 'active' as const,
      baseUom: 'kg' as const,
      currentStock: '200',
      minStock: '50',
      maxStock: '1000',
      standardCost: '25000',
      averageCost: '24800',
      lastPurchaseCost: '24500',
      shelfLifeMonths: 24,
      storageCondition: 'Room temperature, dry',
      notes: 'Foaming agent for cleansing products'
    },
    {
      code: 'RM003',
      name: 'Fragrance Lavender',
      description: 'Lavender essential oil fragrance',
      category: 'fragrance' as const,
      baseUom: 'l' as const,
      currentStock: '50',
      minStock: '20',
      maxStock: '200',
      standardCost: '150000',
      averageCost: '148000',
      lastPurchaseCost: '152000',
      shelfLifeMonths: 48,
      storageCondition: 'Cool, dark place',
      notes: 'Premium lavender fragrance'
    },
    {
      code: 'RM004',
      name: 'Parfum Botol 30ml',
      description: 'Empty 30ml perfume bottle with pump',
      category: 'packaging' as const,
      baseUom: 'pcs' as const,
      currentStock: '2000',
      minStock: '500',
      maxStock: '10000',
      standardCost: '2500',
      averageCost: '2450',
      lastPurchaseCost: '2400',
      shelfLifeMonths: 60,
      storageCondition: 'Clean, dry storage',
      notes: 'Amber glass bottle with spray pump'
    },
    {
      code: 'RM005',
      name: 'Nipasol Methylparaben',
      description: 'Methylparaben preservative',
      category: 'preservative' as const,
      baseUom: 'kg' as const,
      currentStock: '75',
      minStock: '25',
      maxStock: '300',
      standardCost: '85000',
      averageCost: '86000',
      lastPurchaseCost: '87000',
      shelfLifeMonths: 60,
      storageCondition: 'Cool, dry place',
      notes: 'Broad spectrum preservative'
    }
  ];

  for (const material of rawMaterialsData) {
    await db.insert(rawMaterials).values(material).onConflictDoNothing();
  }

  // Seed Finished Products
  console.log('Seeding Finished Products...');
  const finishedProductsData = [
    {
      code: 'FP001',
      name: 'Facial Wash Gentle',
      description: 'Gentle facial cleanser for sensitive skin',
      category: 'skincare',
      baseUom: 'ml' as const,
      currentStock: '1000',
      minStock: '200',
      maxStock: '5000',
      standardCost: '8500',
      averageCost: '8600',
      sellingPrice: '25000',
      shelfLifeMonths: 24,
      storageCondition: 'Room temperature, avoid direct sunlight',
      notes: 'pH balanced, sulfate-free formula'
    },
    {
      code: 'FP002',
      name: 'Body Lotion Lavender',
      description: 'Moisturizing body lotion with lavender fragrance',
      category: 'skincare',
      baseUom: 'ml' as const,
      currentStock: '500',
      minStock: '100',
      maxStock: '3000',
      standardCost: '12000',
      averageCost: '12200',
      sellingPrice: '35000',
      shelfLifeMonths: 24,
      storageCondition: 'Cool, dry place',
      notes: 'Contains shea butter and vitamin E'
    },
    {
      code: 'FP003',
      name: 'Hand Cream 50ml',
      description: 'Intensive hand cream for dry hands',
      category: 'skincare',
      baseUom: 'pcs' as const,
      currentStock: '750',
      minStock: '150',
      maxStock: '2500',
      standardCost: '7500',
      averageCost: '7600',
      sellingPrice: '22000',
      shelfLifeMonths: 30,
      storageCondition: 'Room temperature',
      notes: 'Non-greasy formula with aloe vera'
    }
  ];

  for (const product of finishedProductsData) {
    await db.insert(finishedProducts).values(product).onConflictDoNothing();
  }

  // Create BOMs for Finished Products
  console.log('Creating Bill of Materials...');

  // Get product IDs
  const facialWash = await db.select().from(finishedProducts).where(eq(finishedProducts.code, 'FP001')).limit(1);
  const bodyLotion = await db.select().from(finishedProducts).where(eq(finishedProducts.code, 'FP002')).limit(1);
  const handCream = await db.select().from(finishedProducts).where(eq(finishedProducts.code, 'FP003')).limit(1);

  // Get raw material IDs
  const glycerin = await db.select().from(rawMaterials).where(eq(rawMaterials.code, 'RM001')).limit(1);
  const sls = await db.select().from(rawMaterials).where(eq(rawMaterials.code, 'RM002')).limit(1);
  const fragrance = await db.select().from(rawMaterials).where(eq(rawMaterials.code, 'RM003')).limit(1);
  const bottle = await db.select().from(rawMaterials).where(eq(rawMaterials.code, 'RM004')).limit(1);
  const preservative = await db.select().from(rawMaterials).where(eq(rawMaterials.code, 'RM005')).limit(1);

  if (facialWash.length > 0) {
    // BOM for Facial Wash Gentle
    const bom1 = await db.insert(billOfMaterials).values({
      productId: facialWash[0].id,
      version: '1.0',
      effectiveDate: new Date(),
      totalStandardCost: '6800',
      notes: 'Standard BOM for 1000ml batch'
    }).returning();

    const bomLines1 = [
      { bomId: bom1[0].id, rawMaterialId: glycerin[0].id, quantity: '50', uom: 'kg', wastePercentage: '2', unitCost: '15000', totalCost: '765000' },
      { bomId: bom1[0].id, rawMaterialId: sls[0].id, quantity: '80', uom: 'kg', wastePercentage: '3', unitCost: '25000', totalCost: '2060000' },
      { bomId: bom1[0].id, rawMaterialId: fragrance[0].id, quantity: '5', uom: 'l', wastePercentage: '1', unitCost: '150000', totalCost: '757500' },
      { bomId: bom1[0].id, rawMaterialId: preservative[0].id, quantity: '2', uom: 'kg', wastePercentage: '1', unitCost: '85000', totalCost: '171700' },
    ];

    for (const line of bomLines1) {
      await db.insert(bomLines).values(line).onConflictDoNothing();
    }
  }

  if (bodyLotion.length > 0) {
    // BOM for Body Lotion Lavender
    const bom2 = await db.insert(billOfMaterials).values({
      productId: bodyLotion[0].id,
      version: '1.0',
      effectiveDate: new Date(),
      totalStandardCost: '10500',
      notes: 'Standard BOM for 1000ml batch'
    }).returning();

    const bomLines2 = [
      { bomId: bom2[0].id, rawMaterialId: glycerin[0].id, quantity: '60', uom: 'kg', wastePercentage: '2', unitCost: '15000', totalCost: '918000' },
      { bomId: bom2[0].id, rawMaterialId: fragrance[0].id, quantity: '8', uom: 'l', wastePercentage: '1', unitCost: '150000', totalCost: '1212000' },
      { bomId: bom2[0].id, rawMaterialId: preservative[0].id, quantity: '3', uom: 'kg', wastePercentage: '1', unitCost: '85000', totalCost: '257550' },
    ];

    for (const line of bomLines2) {
      await db.insert(bomLines).values(line).onConflictDoNothing();
    }
  }

  if (handCream.length > 0) {
    // BOM for Hand Cream
    const bom3 = await db.insert(billOfMaterials).values({
      productId: handCream[0].id,
      version: '1.0',
      effectiveDate: new Date(),
      totalStandardCost: '6800',
      notes: 'Standard BOM for 1000 units (50ml each)'
    }).returning();

    const bomLines3 = [
      { bomId: bom3[0].id, rawMaterialId: glycerin[0].id, quantity: '20', uom: 'kg', wastePercentage: '3', unitCost: '15000', totalCost: '309000' },
      { bomId: bom3[0].id, rawMaterialId: fragrance[0].id, quantity: '2', uom: 'l', wastePercentage: '2', unitCost: '150000', totalCost: '306000' },
      { bomId: bom3[0].id, rawMaterialId: preservative[0].id, quantity: '1', uom: 'kg', wastePercentage: '1', unitCost: '85000', totalCost: '85850' },
      { bomId: bom3[0].id, rawMaterialId: bottle[0].id, quantity: '1050', uom: 'pcs', wastePercentage: '5', unitCost: '2500', totalCost: '2756250' },
    ];

    for (const line of bomLines3) {
      await db.insert(bomLines).values(line).onConflictDoNothing();
    }
  }

  console.log('✅ Database seeding completed successfully!');
  console.log('');
  console.log('📊 Summary:');
  console.log(`  - ${customersData.length} customers`);
  console.log(`  - ${suppliersData.length} suppliers`);
  console.log(`  - ${rawMaterialsData.length} raw materials`);
  console.log(`  - ${finishedProductsData.length} finished products`);
  console.log(`  - 3 bill of materials`);
  console.log(`  - ${chartOfAccountsData.length} chart of accounts`);
  console.log(`  - ${sequencesData.length} sequences`);
}

seed().catch(console.error);