import { db } from '../index';
import { sequences } from '../schema';
import { eq } from 'drizzle-orm';

export interface SequenceOptions {
  prefix: string;
  padding?: number;
  separator?: string;
}

/**
 * Generate the next sequence number for a given sequence name
 */
export async function generateSequenceNumber(
  sequenceName: string,
  options?: Partial<SequenceOptions>
): Promise<string> {
  const result = await db
    .select()
    .from(sequences)
    .where(eq(sequences.sequenceName, sequenceName))
    .limit(1);

  if (result.length === 0) {
    throw new Error(`Sequence ${sequenceName} not found`);
  }

  const sequence = result[0];
  const nextNumber = sequence.currentNumber + 1;

  // Update the sequence
  await db
    .update(sequences)
    .set({
      currentNumber: nextNumber,
      lastUpdated: new Date()
    })
    .where(eq(sequences.id, sequence.id));

  // Generate the formatted number
  const padding = options?.padding ?? sequence.padding;
  const separator = options?.separator ?? sequence.separator;
  const prefix = options?.prefix ?? sequence.prefix;

  const paddedNumber = nextNumber.toString().padStart(padding, '0');

  return `${prefix}${separator}${paddedNumber}`;
}

/**
 * Create a new sequence
 */
export async function createSequence(
  sequenceName: string,
  options: SequenceOptions
): Promise<void> {
  await db.insert(sequences).values({
    sequenceName,
    prefix: options.prefix,
    padding: options.padding ?? 4,
    separator: options.separator ?? '-',
    currentNumber: 0,
    isActive: true
  });
}

/**
 * Reset a sequence to a specific number
 */
export async function resetSequence(
  sequenceName: string,
  newNumber: number = 0
): Promise<void> {
  await db
    .update(sequences)
    .set({
      currentNumber: newNumber,
      lastUpdated: new Date()
    })
    .where(eq(sequences.sequenceName, sequenceName));
}

/**
 * Get current sequence information
 */
export async function getSequenceInfo(sequenceName: string) {
  const result = await db
    .select()
    .from(sequences)
    .where(eq(sequences.sequenceName, sequenceName))
    .limit(1);

  return result[0] || null;
}

// Pre-defined sequence generators for common ERP entities
export const sequenceGenerators = {
  customer: () => generateSequenceNumber('customer'),
  supplier: () => generateSequenceNumber('supplier'),
  rawMaterial: () => generateSequenceNumber('raw_material'),
  finishedProduct: () => generateSequenceNumber('finished_product'),
  salesOrder: () => generateSequenceNumber('sales_order'),
  purchaseOrder: () => generateSequenceNumber('purchase_order'),
  workOrder: () => generateSequenceNumber('work_order'),
  invoice: () => generateSequenceNumber('invoice'),
  lotNumber: () => generateSequenceNumber('lot_number'),
  batchNumber: () => generateSequenceNumber('batch_number'),
} as const;

export type SequenceGeneratorType = keyof typeof sequenceGenerators;