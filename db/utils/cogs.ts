import { db } from '../index';
import {
  cogsCalculations,
  workOrders,
  materialIssues,
  productionBatches,
  inventoryTransactions,
  billOfMaterials,
  bomLines,
  rawMaterials,
  finishedProducts,
  journalEntries,
  journalEntryLines,
  chartOfAccounts
} from '../schema';
import { eq, and, sum, desc } from 'drizzle-orm';
import { calculateFIFOCost } from './inventory';

/**
 * COGS (Cost of Goods Sold) calculation utilities
 */

export interface COGSBreakdown {
  materialCost: number;
  laborCost: number;
  overheadCost: number;
  totalCost: number;
  unitCost: number;
  costComponents: Array<{
    componentType: 'material' | 'labor' | 'overhead';
    description: string;
    amount: number;
    percentage: number;
  }>;
}

export interface COGSCalculationInput {
  workOrderId: string;
  batchQuantity: number;
  laborCost?: number;
  overheadCost?: number;
  overheadBasis?: 'labor' | 'material' | 'units';
  overheadRate?: number;
}

/**
 * Calculate COGS for a production batch
 */
export async function calculateCOGS(input: COGSCalculationInput): Promise<COGSBreakdown> {
  // Get work order details
  const workOrder = await db
    .select({
      id: workOrders.id,
      productId: workOrders.productId,
      plannedQuantity: workOrders.plannedQuantity,
      bomId: workOrders.bomId,
      batchNumber: workOrders.batchNumber,
    })
    .from(workOrders)
    .where(eq(workOrders.id, input.workOrderId))
    .limit(1);

  if (workOrder.length === 0) {
    throw new Error(`Work order ${input.workOrderId} not found`);
  }

  // Get material issues for this work order
  const materialIssuesData = await db
    .select({
      rawMaterialId: materialIssues.rawMaterialId,
      issuedQuantity: materialIssues.issuedQuantity,
      unitCost: materialIssues.unitCost,
      totalCost: materialIssues.totalCost,
      materialName: rawMaterials.name,
      materialCode: rawMaterials.code,
    })
    .from(materialIssues)
    .leftJoin(rawMaterials, eq(materialIssues.rawMaterialId, rawMaterials.id))
    .where(eq(materialIssues.workOrderId, input.workOrderId));

  // Calculate material cost based on actual issues
  const materialCost = materialIssuesData.reduce(
    (total, issue) => total + Number(issue.totalCost),
    0
  );

  // Use provided labor cost or calculate based on work order
  const laborCost = input.laborCost ?? 0;

  // Calculate overhead cost
  let overheadCost = input.overheadCost ?? 0;
  if (input.overheadBasis && input.overheadRate) {
    switch (input.overheadBasis) {
      case 'labor':
        overheadCost = laborCost * (input.overheadRate / 100);
        break;
      case 'material':
        overheadCost = materialCost * (input.overheadRate / 100);
        break;
      case 'units':
        overheadCost = input.batchQuantity * input.overheadRate;
        break;
    }
  }

  const totalCost = materialCost + laborCost + overheadCost;
  const unitCost = input.batchQuantity > 0 ? totalCost / input.batchQuantity : 0;

  // Prepare cost components breakdown
  const costComponents = [
    {
      componentType: 'material' as const,
      description: 'Raw Materials',
      amount: materialCost,
      percentage: totalCost > 0 ? (materialCost / totalCost) * 100 : 0,
    },
    {
      componentType: 'labor' as const,
      description: 'Direct Labor',
      amount: laborCost,
      percentage: totalCost > 0 ? (laborCost / totalCost) * 100 : 0,
    },
    {
      componentType: 'overhead' as const,
      description: 'Manufacturing Overhead',
      amount: overheadCost,
      percentage: totalCost > 0 ? (overheadCost / totalCost) * 100 : 0,
    },
  ];

  return {
    materialCost,
    laborCost,
    overheadCost,
    totalCost,
    unitCost,
    costComponents,
  };
}

/**
 * Save COGS calculation for a production batch
 */
export async function saveCOGSCalculation(
  batchId: string,
  workOrderId: string,
  cogsData: COGSBreakdown,
  batchQuantity: number,
  createdBy?: string
) {
  // Get product info
  const workOrder = await db
    .select({
      productId: workOrders.productId,
    })
    .from(workOrders)
    .where(eq(workOrders.id, workOrderId))
    .limit(1);

  if (workOrder.length === 0) {
    throw new Error(`Work order ${workOrderId} not found`);
  }

  // Save COGS calculation
  const calculation = await db
    .insert(cogsCalculations)
    .values({
      batchId,
      workOrderId,
      productId: workOrder[0].productId,
      batchQuantity: batchQuantity.toString(),
      materialCost: cogsData.materialCost.toString(),
      laborCost: cogsData.laborCost.toString(),
      overheadCost: cogsData.overheadCost.toString(),
      totalCost: cogsData.totalCost.toString(),
      unitCost: cogsData.unitCost.toString(),
      calculationDate: new Date(),
      notes: 'Automatically calculated COGS',
      createdBy,
    })
    .returning();

  return calculation[0];
}

/**
 * Get COGS for a specific batch
 */
export async function getBatchCOGS(batchId: string) {
  const cogsData = await db
    .select({
      id: cogsCalculations.id,
      batchId: cogsCalculations.batchId,
      workOrderId: cogsCalculations.workOrderId,
      productId: cogsCalculations.productId,
      batchQuantity: cogsCalculations.batchQuantity,
      materialCost: cogsCalculations.materialCost,
      laborCost: cogsCalculations.laborCost,
      overheadCost: cogsCalculations.overheadCost,
      totalCost: cogsCalculations.totalCost,
      unitCost: cogsCalculations.unitCost,
      calculationDate: cogsCalculations.calculationDate,
      notes: cogsCalculations.notes,
      productName: finishedProducts.name,
      productCode: finishedProducts.code,
      batchNumber: productionBatches.batchNumber,
    })
    .from(cogsCalculations)
    .leftJoin(productionBatches, eq(cogsCalculations.batchId, productionBatches.id))
    .leftJoin(finishedProducts, eq(cogsCalculations.productId, finishedProducts.id))
    .where(eq(cogsCalculations.batchId, batchId))
    .limit(1);

  if (cogsData.length === 0) {
    return null;
  }

  const data = cogsData[0];

  // Get material breakdown
  const materialBreakdown = await db
    .select({
      materialName: rawMaterials.name,
      materialCode: rawMaterials.code,
      issuedQuantity: materialIssues.issuedQuantity,
      unitCost: materialIssues.unitCost,
      totalCost: materialIssues.totalCost,
      lotNumber: inventoryLots.lotNumber,
    })
    .from(materialIssues)
    .leftJoin(rawMaterials, eq(materialIssues.rawMaterialId, rawMaterials.id))
    .leftJoin(inventoryLots, eq(materialIssues.lotId, inventoryLots.id))
    .where(eq(materialIssues.workOrderId, data.workOrderId));

  return {
    ...data,
    batchQuantity: Number(data.batchQuantity),
    materialCost: Number(data.materialCost),
    laborCost: Number(data.laborCost),
    overheadCost: Number(data.overheadCost),
    totalCost: Number(data.totalCost),
    unitCost: Number(data.unitCost),
    materialBreakdown: materialBreakdown.map(item => ({
      ...item,
      issuedQuantity: Number(item.issuedQuantity),
      unitCost: Number(item.unitCost),
      totalCost: Number(item.totalCost),
    })),
  };
}

/**
 * Create accounting journal entries for COGS
 */
export async function createCOGSJournalEntries(
  batchId: string,
  salesOrderId?: string,
  createdBy?: string
) {
  const cogsData = await getBatchCOGS(batchId);
  if (!cogsData) {
    throw new Error(`COGS data not found for batch ${batchId}`);
  }

  // Get chart of accounts
  const accounts = await db
    .select()
    .from(chartOfAccounts)
    .where(eq(chartOfAccounts.isActive, true));

  const findAccount = (accountNumber: string) =>
    accounts.find(acc => acc.accountNumber === accountNumber);

  // Account mappings - these should be configurable
  const accountsMapping = {
    finishedGoodsInventory: findAccount('1330'), // Finished Goods Inventory
    cogs: findAccount('5000'), // Cost of Goods Sold
    rawMaterialsInventory: findAccount('1310'), // Raw Materials Inventory
    workInProgress: findAccount('1320'), // Work in Process Inventory
  };

  if (!accountsMapping.finishedGoodsInventory || !accountsMapping.cogs) {
    throw new Error('Required chart of accounts not found');
  }

  const entryNumber = await generateJournalEntryNumber();
  const totalAmount = cogsData.totalCost;

  // Create journal entry
  const journalEntry = await db
    .insert(journalEntries)
    .values({
      entryNumber,
      entryDate: new Date(),
      description: `COGS for batch ${cogsData.batchNumber} - ${cogsData.productName}`,
      referenceType: 'production_batch',
      referenceId: batchId,
      totalDebit: totalAmount.toString(),
      totalCredit: totalAmount.toString(),
      status: 'posted',
      postedDate: new Date(),
      createdBy,
    })
    .returning();

  const entryId = journalEntry[0].id;

  // Create journal entry lines
  const entryLines = [
    // Debit COGS
    {
      entryId,
      accountId: accountsMapping.cogs.id,
      debitAmount: totalAmount.toString(),
      creditAmount: '0',
      description: `COGS - ${cogsData.productName} batch ${cogsData.batchNumber}`,
    },
    // Credit Finished Goods Inventory
    {
      entryId,
      accountId: accountsMapping.finishedGoodsInventory.id,
      debitAmount: '0',
      creditAmount: totalAmount.toString(),
      description: `Finished Goods - ${cogsData.productName} batch ${cogsData.batchNumber}`,
    },
  ];

  await db.insert(journalEntryLines).values(entryLines);

  return journalEntry[0];
}

/**
 * Generate journal entry number
 */
async function generateJournalEntryNumber(): Promise<string> {
  const prefix = 'JE';
  const date = new Date();
  const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');

  return `${prefix}${dateStr}${random}`;
}

/**
 * Get COGS analysis by product
 */
export async function getCOGSAnalysisByProduct(productId?: string, startDate?: Date, endDate?: Date) {
  let query = db
    .select({
      productId: cogsCalculations.productId,
      productName: finishedProducts.name,
      productCode: finishedProducts.code,
      totalBatches: cogsCalculations.id, // Will be counted later
      totalQuantity: cogsCalculations.batchQuantity,
      totalMaterialCost: cogsCalculations.materialCost,
      totalLaborCost: cogsCalculations.laborCost,
      totalOverheadCost: cogsCalculations.overheadCost,
      totalCost: cogsCalculations.totalCost,
      averageUnitCost: cogsCalculations.unitCost,
    })
    .from(cogsCalculations)
    .leftJoin(finishedProducts, eq(cogsCalculations.productId, finishedProducts.id));

  if (productId) {
    query = query.where(eq(cogsCalculations.productId, productId));
  }

  if (startDate) {
    query = query.where(and(
      eq(cogsCalculations.productId, cogsCalculations.productId), // This is a placeholder
      // Add date filtering logic here
    ));
  }

  const results = await query;

  // Group by product and calculate totals
  const productMap = new Map();

  results.forEach(row => {
    const key = row.productId;
    if (!productMap.has(key)) {
      productMap.set(key, {
        productId: row.productId,
        productName: row.productName,
        productCode: row.productCode,
        totalBatches: 0,
        totalQuantity: 0,
        totalMaterialCost: 0,
        totalLaborCost: 0,
        totalOverheadCost: 0,
        totalCost: 0,
        averageUnitCost: 0,
      });
    }

    const product = productMap.get(key);
    product.totalBatches += 1;
    product.totalQuantity += Number(row.totalQuantity);
    product.totalMaterialCost += Number(row.totalMaterialCost);
    product.totalLaborCost += Number(row.totalLaborCost);
    product.totalOverheadCost += Number(row.totalOverheadCost);
    product.totalCost += Number(row.totalCost);
  });

  // Calculate averages
  const analysis = Array.from(productMap.values()).map(product => {
    product.averageUnitCost = product.totalQuantity > 0 ? product.totalCost / product.totalQuantity : 0;
    return product;
  });

  return analysis;
}

/**
 * Get COGS trend over time
 */
export async function getCOGSTrend(months: number = 12) {
  const startDate = new Date();
  startDate.setMonth(startDate.getMonth() - months);

  const results = await db
    .select({
      calculationDate: cogsCalculations.calculationDate,
      totalCost: cogsCalculations.totalCost,
      unitCost: cogsCalculations.unitCost,
      productCount: cogsCalculations.productId, // Will be counted later
    })
    .from(cogsCalculations)
    .where(and(
      // Add date filtering logic here when drizzle supports date comparisons better
    ))
    .orderBy(desc(cogsCalculations.calculationDate));

  // Group by month
  const monthlyData = new Map();

  results.forEach(row => {
    const date = new Date(row.calculationDate);
    const monthKey = `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}`;

    if (!monthlyData.has(monthKey)) {
      monthlyData.set(monthKey, {
        month: monthKey,
        totalCost: 0,
        totalQuantity: 0,
        averageUnitCost: 0,
        batchCount: 0,
      });
    }

    const monthData = monthlyData.get(monthKey);
    monthData.totalCost += Number(row.totalCost);
    monthData.batchCount += 1;
  });

  return Array.from(monthlyData.values()).sort((a, b) => a.month.localeCompare(b.month));
}