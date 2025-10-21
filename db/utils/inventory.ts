import { db } from '../index';
import { inventoryLots, inventoryTransactions, rawMaterials, finishedProducts } from '../schema';
import { eq, and, lt, lte, desc, asc } from 'drizzle-orm';

/**
 * FIFO (First-In, First-Out) inventory calculation utilities
 */

export interface FIFOCalculationResult {
  lots: Array<{
    lotId: string;
    lotNumber: string;
    quantity: number;
    unitCost: number;
    totalCost: number;
    remainingQuantity: number;
  }>;
  totalQuantity: number;
  totalCost: number;
  averageCost: number;
  remainingLots: number;
}

/**
 * Calculate FIFO cost for material issue
 */
export async function calculateFIFOCost(
  rawMaterialId: string,
  requiredQuantity: number
): Promise<FIFOCalculationResult> {
  // Get available lots ordered by received date (FIFO)
  const availableLots = await db
    .select({
      id: inventoryLots.id,
      lotNumber: inventoryLots.lotNumber,
      currentQuantity: inventoryLots.currentQuantity,
      unitCost: inventoryLots.unitCost,
      receivedDate: inventoryLots.receivedDate,
    })
    .from(inventoryLots)
    .where(
      and(
        eq(inventoryLots.rawMaterialId, rawMaterialId),
        eq(inventoryLots.status, 'available'),
        // Check if lot has expired or is about to expire
        // Note: You might want to add expiry date checking here
      )
    )
    .orderBy(asc(inventoryLots.receivedDate));

  const result: FIFOCalculationResult = {
    lots: [],
    totalQuantity: 0,
    totalCost: 0,
    averageCost: 0,
    remainingLots: 0,
  };

  let remainingRequiredQuantity = requiredQuantity;

  for (const lot of availableLots) {
    if (remainingRequiredQuantity <= 0) break;

    const availableQuantity = Number(lot.currentQuantity);
    const unitCost = Number(lot.unitCost);

    if (availableQuantity <= 0) continue;

    const quantityToUse = Math.min(remainingRequiredQuantity, availableQuantity);
    const totalCost = quantityToUse * unitCost;

    result.lots.push({
      lotId: lot.id,
      lotNumber: lot.lotNumber,
      quantity: quantityToUse,
      unitCost,
      totalCost,
      remainingQuantity: availableQuantity - quantityToUse,
    });

    result.totalQuantity += quantityToUse;
    result.totalCost += totalCost;

    remainingRequiredQuantity -= quantityToUse;
  }

  // Calculate average cost
  if (result.totalQuantity > 0) {
    result.averageCost = result.totalCost / result.totalQuantity;
  }

  // Count remaining lots
  result.remainingLots = availableLots.length - result.lots.length;

  return result;
}

/**
 * Get material stock status with FIFO valuation
 */
export async function getMaterialStockStatus(rawMaterialId: string) {
  const lots = await db
    .select({
      id: inventoryLots.id,
      lotNumber: inventoryLots.lotNumber,
      currentQuantity: inventoryLots.currentQuantity,
      unitCost: inventoryLots.unitCost,
      receivedDate: inventoryLots.receivedDate,
      expiryDate: inventoryLots.expiryDate,
      status: inventoryLots.status,
    })
    .from(inventoryLots)
    .where(eq(inventoryLots.rawMaterialId, rawMaterialId))
    .orderBy(asc(inventoryLots.receivedDate));

  const material = await db
    .select()
    .from(rawMaterials)
    .where(eq(rawMaterials.id, rawMaterialId))
    .limit(1);

  if (material.length === 0) {
    throw new Error(`Material ${rawMaterialId} not found`);
  }

  const totalQuantity = lots.reduce((sum, lot) => sum + Number(lot.currentQuantity), 0);
  const totalValue = lots.reduce((sum, lot) => sum + (Number(lot.currentQuantity) * Number(lot.unitCost)), 0);
  const averageCost = totalQuantity > 0 ? totalValue / totalQuantity : 0;

  // Check for lots near expiry (within 30 days)
  const thirtyDaysFromNow = new Date();
  thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);

  const nearExpiryLots = lots.filter(lot =>
    lot.expiryDate &&
    new Date(lot.expiryDate) <= thirtyDaysFromNow &&
    Number(lot.currentQuantity) > 0
  );

  const expiredLots = lots.filter(lot =>
    lot.expiryDate &&
    new Date(lot.expiryDate) < new Date() &&
    Number(lot.currentQuantity) > 0
  );

  return {
    material: material[0],
    totalQuantity,
    totalValue,
    averageCost,
    availableLots: lots.filter(lot => Number(lot.currentQuantity) > 0),
    nearExpiryLots,
    expiredLots,
    lowStock: totalQuantity <= Number(material[0].minStock),
    stockStatus: totalQuantity > Number(material[0].minStock) ? 'adequate' :
                  totalQuantity > 0 ? 'low' : 'out_of_stock'
  };
}

/**
 * Record inventory transaction
 */
export async function recordInventoryTransaction(
  data: {
    transactionType: 'receipt' | 'issue' | 'adjustment' | 'return' | 'transfer';
    lotId: string;
    rawMaterialId?: string;
    productId?: string;
    referenceId?: string;
    referenceType?: string;
    quantity: number;
    unitCost?: number;
    location?: string;
    reason?: string;
    notes?: string;
    createdBy?: string;
  }
) {
  const transactionNumber = await generateTransactionNumber();

  // Get current lot quantity
  const lot = await db
    .select()
    .from(inventoryLots)
    .where(eq(inventoryLots.id, data.lotId))
    .limit(1);

  if (lot.length === 0) {
    throw new Error(`Lot ${data.lotId} not found`);
  }

  const currentQuantity = Number(lot[0].currentQuantity);
  const unitCost = data.unitCost ?? Number(lot[0].unitCost);
  const totalCost = Math.abs(data.quantity) * unitCost;

  // Calculate balance after transaction
  let balanceAfter: number;
  if (data.transactionType === 'receipt' || data.transactionType === 'return') {
    balanceAfter = currentQuantity + Math.abs(data.quantity);
  } else {
    balanceAfter = currentQuantity - Math.abs(data.quantity);
    if (balanceAfter < 0) {
      throw new Error('Insufficient inventory balance');
    }
  }

  // Record the transaction
  const transaction = await db
    .insert(inventoryTransactions)
    .values({
      transactionNumber,
      transactionType: data.transactionType,
      lotId: data.lotId,
      rawMaterialId: data.rawMaterialId,
      productId: data.productId,
      referenceId: data.referenceId,
      referenceType: data.referenceType,
      quantity: data.quantity,
      uom: lot[0].uom,
      unitCost,
      totalCost,
      balanceAfter,
      location: data.location,
      reason: data.reason,
      notes: data.notes,
      createdBy: data.createdBy,
    })
    .returning();

  // Update lot quantity
  await db
    .update(inventoryLots)
    .set({
      currentQuantity: balanceAfter.toString(),
      updatedAt: new Date(),
    })
    .where(eq(inventoryLots.id, data.lotId));

  return transaction[0];
}

/**
 * Generate transaction number
 */
async function generateTransactionNumber(): Promise<string> {
  const prefix = 'TXN';
  const date = new Date();
  const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');

  return `${prefix}${dateStr}${random}`;
}

/**
 * Get low stock alerts for all materials
 */
export async function getLowStockAlerts() {
  const materials = await db
    .select({
      id: rawMaterials.id,
      code: rawMaterials.code,
      name: rawMaterials.name,
      currentStock: rawMaterials.currentStock,
      minStock: rawMaterials.minStock,
      maxStock: rawMaterials.maxStock,
    })
    .from(rawMaterials)
    .where(eq(rawMaterials.isActive, true));

  const alerts = materials.filter(material =>
    Number(material.currentStock) <= Number(material.minStock)
  );

  return alerts.map(material => ({
    ...material,
    currentStock: Number(material.currentStock),
    minStock: Number(material.minStock),
    maxStock: Number(material.maxStock),
    shortage: Number(material.minStock) - Number(material.currentStock),
    alertLevel: Number(material.currentStock) === 0 ? 'critical' :
                Number(material.currentStock) < Number(material.minStock) * 0.5 ? 'high' : 'medium'
  }));
}

/**
 * Get inventory valuation report
 */
export async function getInventoryValuationReport(materialType?: 'raw' | 'finished') {
  let lots;

  if (materialType === 'raw') {
    lots = await db
      .select({
        id: inventoryLots.id,
        rawMaterialId: inventoryLots.rawMaterialId,
        currentQuantity: inventoryLots.currentQuantity,
        unitCost: inventoryLots.unitCost,
        status: inventoryLots.status,
        materialName: rawMaterials.name,
        materialCode: rawMaterials.code,
        materialCategory: rawMaterials.category,
      })
      .from(inventoryLots)
      .leftJoin(rawMaterials, eq(inventoryLots.rawMaterialId, rawMaterials.id))
      .where(and(
        eq(inventoryLots.rawMaterialId, rawMaterials.id),
        eq(inventoryLots.status, 'available'),
        eq(rawMaterials.isActive, true)
      ));
  } else if (materialType === 'finished') {
    lots = await db
      .select({
        id: inventoryLots.id,
        productId: inventoryLots.productId,
        currentQuantity: inventoryLots.currentQuantity,
        unitCost: inventoryLots.unitCost,
        status: inventoryLots.status,
        productName: finishedProducts.name,
        productCode: finishedProducts.code,
        productCategory: finishedProducts.category,
      })
      .from(inventoryLots)
      .leftJoin(finishedProducts, eq(inventoryLots.productId, finishedProducts.id))
      .where(and(
        eq(inventoryLots.productId, finishedProducts.id),
        eq(inventoryLots.status, 'available'),
        eq(finishedProducts.isActive, true)
      ));
  } else {
    // All inventory
    lots = await db
      .select()
      .from(inventoryLots)
      .where(eq(inventoryLots.status, 'available'));
  }

  const totalQuantity = lots.reduce((sum, lot) => sum + Number(lot.currentQuantity), 0);
  const totalValue = lots.reduce((sum, lot) => sum + (Number(lot.currentQuantity) * Number(lot.unitCost)), 0);

  return {
    totalQuantity,
    totalValue,
    averageUnitCost: totalQuantity > 0 ? totalValue / totalQuantity : 0,
    totalLots: lots.length,
    details: lots.map(lot => ({
      ...lot,
      currentQuantity: Number(lot.currentQuantity),
      unitCost: Number(lot.unitCost),
      totalValue: Number(lot.currentQuantity) * Number(lot.unitCost),
    }))
  };
}