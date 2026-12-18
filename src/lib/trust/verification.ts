import { createClient } from '@/lib/supabase/server';
import { createClient as createBrowserClient } from '@/lib/supabase/client';

export interface VerificationRequest {
  userId: string;
  type: 'phone' | 'email' | 'identity' | 'business';
  documentType?: 'national_id' | 'passport' | 'driving_license' | 'business_license';
  documentFrontUrl?: string;
  documentBackUrl?: string;
  selfieUrl?: string;
  businessName?: string;
  businessRegistrationNumber?: string;
  businessAddress?: string;
}

export interface VerificationStatus {
  id: string;
  userId: string;
  type: string;
  status: 'pending' | 'approved' | 'rejected' | 'expired';
  submittedAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
  rejectionReason?: string;
  documentUrls?: string[];
}

export interface SellerVerificationBadge {
  level: 'none' | 'bronze' | 'silver' | 'gold';
  requirements: {
    phoneVerified: boolean;
    emailVerified: boolean;
    identityVerified: boolean;
    businessVerified: boolean;
    minListings: number;
    minRating: number;
    minTransactions: number;
  };
}

/**
 * Submit a verification request
 */
export async function submitVerificationRequest(
  request: VerificationRequest
): Promise<{ success: boolean; verificationId?: string; error?: string }> {
  const supabase = await createClient();

  try {
    const { data, error } = await supabase
      .from('verification_requests')
      .insert({
        user_id: request.userId,
        type: request.type,
        document_type: request.documentType,
        document_front_url: request.documentFrontUrl,
        document_back_url: request.documentBackUrl,
        selfie_url: request.selfieUrl,
        business_name: request.businessName,
        business_registration_number: request.businessRegistrationNumber,
        business_address: request.businessAddress,
        status: 'pending',
        submitted_at: new Date().toISOString(),
      })
      .select('id')
      .single();

    if (error) throw error;

    // Notify admins
    await notifyAdminsOfNewVerification(data.id);

    return { success: true, verificationId: data.id };
  } catch (error) {
    console.error('Verification submission failed:', error);
    return { success: false, error: 'Failed to submit verification request' };
  }
}

/**
 * Get user's verification status
 */
export async function getUserVerificationStatus(
  userId: string
): Promise<VerificationStatus[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from('verification_requests')
    .select('*')
    .eq('user_id', userId)
    .order('submitted_at', { ascending: false });

  if (error) throw error;

  return data || [];
}

/**
 * Get seller verification badge level
 */
export async function getSellerBadge(userId: string): Promise<SellerVerificationBadge> {
  const supabase = await createClient();

  // Get user profile
  const { data: profile } = await supabase
    .from('profiles')
    .select('verified_phone, verified_email, seller_rating, listing_count, transaction_count')
    .eq('id', userId)
    .single();

  // Get verification statuses
  const verifications = await getUserVerificationStatus(userId);
  const identityVerified = verifications.some(v => v.type === 'identity' && v.status === 'approved');
  const businessVerified = verifications.some(v => v.type === 'business' && v.status === 'approved');

  const requirements = {
    phoneVerified: profile?.verified_phone || false,
    emailVerified: profile?.verified_email || false,
    identityVerified,
    businessVerified,
    minListings: (profile?.listing_count || 0) >= 5,
    minRating: (profile?.seller_rating || 0) >= 4.0,
    minTransactions: (profile?.transaction_count || 0) >= 10,
  };

  // Calculate badge level
  const metRequirements = Object.values(requirements).filter(Boolean).length;
  let level: 'none' | 'bronze' | 'silver' | 'gold' = 'none';

  if (requirements.phoneVerified && requirements.emailVerified) {
    level = 'bronze';
  }
  if (level === 'bronze' && requirements.identityVerified && requirements.minListings) {
    level = 'silver';
  }
  if (level === 'silver' && requirements.businessVerified && requirements.minRating && requirements.minTransactions) {
    level = 'gold';
  }

  return { level, requirements };
}

/**
 * Review verification request (admin only)
 */
export async function reviewVerificationRequest(
  verificationId: string,
  adminId: string,
  decision: 'approved' | 'rejected',
  rejectionReason?: string
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient();

  // Check if admin
  const { data: adminProfile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', adminId)
    .single();

  if (!adminProfile || adminProfile.role !== 'admin') {
    return { success: false, error: 'Unauthorized' };
  }

  try {
    const { error } = await supabase
      .from('verification_requests')
      .update({
        status: decision,
        reviewed_at: new Date().toISOString(),
        reviewed_by: adminId,
        rejection_reason: decision === 'rejected' ? rejectionReason : null,
      })
      .eq('id', verificationId);

    if (error) throw error;

    // If approved, update user profile
    if (decision === 'approved') {
      const { data: verification } = await supabase
        .from('verification_requests')
        .select('user_id, type')
        .eq('id', verificationId)
        .single();

      if (verification) {
        const updateField = verification.type === 'phone' ? 'verified_phone' :
                           verification.type === 'email' ? 'verified_email' :
                           verification.type === 'identity' ? 'identity_verified' :
                           'business_verified';

        await supabase
          .from('profiles')
          .update({ [updateField]: true })
          .eq('id', verification.user_id);
      }
    }

    // Notify user
    await notifyUserOfVerificationDecision(verificationId, decision, rejectionReason);

    return { success: true };
  } catch (error) {
    console.error('Verification review failed:', error);
    return { success: false, error: 'Failed to review verification' };
  }
}

/**
 * Auto-moderation rules for listings
 */
export interface ModerationRule {
  id: string;
  name: string;
  categoryId?: number;
  conditions: ModerationCondition[];
  action: 'flag' | 'hide' | 'remove' | 'notify_admin';
  severity: 'low' | 'medium' | 'high' | 'critical';
  enabled: boolean;
}

export interface ModerationCondition {
  field: 'title' | 'description' | 'price' | 'metadata' | 'photos';
  operator: 'contains' | 'regex' | 'lt' | 'gt' | 'eq' | 'not_eq';
  value: string | number;
  caseSensitive?: boolean;
}

export const DEFAULT_MODERATION_RULES: ModerationRule[] = [
  {
    id: 'prohibited_keywords',
    name: 'Prohibited Keywords',
    conditions: [
      { field: 'title', operator: 'regex', value: '(?i)(drugs|weapons|illegal|stolen|hack|crack|pirate)' },
      { field: 'description', operator: 'regex', value: '(?i)(drugs|weapons|illegal|stolen|hack|crack|pirate)' },
    ],
    action: 'flag',
    severity: 'high',
    enabled: true,
  },
  {
    id: 'suspicious_price',
    name: 'Suspicious Price',
    conditions: [
      { field: 'price', operator: 'lt', value: 100 }, // Too cheap
      { field: 'price', operator: 'gt', value: 1000000000 }, // Too expensive (1B AFN)
    ],
    action: 'flag',
    severity: 'medium',
    enabled: true,
  },
  {
    id: 'duplicate_listing',
    name: 'Potential Duplicate',
    conditions: [
      // Would need more complex logic comparing with existing listings
    ],
    action: 'flag',
    severity: 'medium',
    enabled: true,
  },
  {
    id: 'contact_info_in_description',
    name: 'Contact Info in Description',
    conditions: [
      { field: 'description', operator: 'regex', value: '(?i)(whatsapp|telegram|call me|contact me|\\d{7,})' },
    ],
    action: 'flag',
    severity: 'low',
    enabled: true,
  },
  {
    id: 'empty_description',
    name: 'Empty or Too Short Description',
    conditions: [
      { field: 'description', operator: 'lt', value: 20 },
    ],
    action: 'flag',
    severity: 'low',
    enabled: true,
  },
  {
    id: 'no_photos',
    name: 'Listing Without Photos',
    conditions: [
      // Check photos array length
    ],
    action: 'flag',
    severity: 'medium',
    enabled: true,
  },
];

/**
 * Run auto-moderation on a listing
 */
export async function runAutoModeration(
  listingId: string
): Promise<{ flagged: boolean; rulesTriggered: string[]; action: string }> {
  const supabase = await createClient();

  const { data: listing } = await supabase
    .from('listings')
    .select('*')
    .eq('id', listingId)
    .single();

  if (!listing) {
    return { flagged: false, rulesTriggered: [], action: 'none' };
  }

  const triggeredRules: string[] = [];
  let highestSeverityAction = 'none';
  const severityOrder = { low: 1, medium: 2, high: 3, critical: 4 };

  for (const rule of DEFAULT_MODERATION_RULES) {
    if (!rule.enabled) continue;

    let ruleTriggered = false;

    for (const condition of rule.conditions) {
      const fieldValue = getFieldValue(listing, condition.field);
      if (evaluateCondition(fieldValue, condition)) {
        ruleTriggered = true;
        break;
      }
    }

    if (ruleTriggered) {
      triggeredRules.push(rule.id);
      if (severityOrder[rule.severity] > severityOrder[highestSeverityAction as keyof typeof severityOrder] || highestSeverityAction === 'none') {
        highestSeverityAction = rule.action;
      }
    }
  }

  // If flagged, create moderation record
  if (triggeredRules.length > 0) {
    await supabase.from('moderation_flags').insert({
      listing_id: listingId,
      triggered_rules: triggeredRules,
      action_taken: highestSeverityAction,
      created_at: new Date().toISOString(),
    });

    // If action is hide or remove, update listing status
    if (highestSeverityAction === 'hide') {
      await supabase.from('listings').update({ status: 'hidden' }).eq('id', listingId);
    } else if (highestSeverityAction === 'remove') {
      await supabase.from('listings').update({ status: 'removed', deleted_at: new Date().toISOString() }).eq('id', listingId);
    } else if (highestSeverityAction === 'notify_admin') {
      await notifyAdminsOfFlaggedListing(listingId, triggeredRules);
    }
  }

  return {
    flagged: triggeredRules.length > 0,
    rulesTriggered: triggeredRules,
    action: highestSeverityAction,
  };
}

/**
 * Escrow service preparation
 */
export interface EscrowTransaction {
  id: string;
  listingId: string;
  buyerId: string;
  sellerId: string;
  amount: number;
  currency: string;
  status: 'pending' | 'funded' | 'released' | 'disputed' | 'refunded' | 'cancelled';
  paymentMethod?: string;
  paymentReference?: string;
  releaseConditions?: {
    buyerConfirmed: boolean;
    sellerShipped: boolean;
    daysSinceFunded: number;
  };
  createdAt: string;
  fundedAt?: string;
  releasedAt?: string;
  disputeReason?: string;
  resolvedAt?: string;
}

export interface EscrowConfig {
  platformFeePercent: number;
  minEscrowAmount: number;
  maxEscrowAmount: number;
  autoReleaseDays: number;
  disputeWindowDays: number;
  supportedCurrencies: string[];
}

export const DEFAULT_ESCROW_CONFIG: EscrowConfig = {
  platformFeePercent: 2.5,
  minEscrowAmount: 1000, // 1000 AFN
  maxEscrowAmount: 50000000, // 50M AFN
  autoReleaseDays: 7,
  disputeWindowDays: 14,
  supportedCurrencies: ['AFN', 'USD'],
};

/**
 * Create escrow transaction
 */
export async function createEscrowTransaction(
  listingId: string,
  buyerId: string,
  sellerId: string,
  amount: number,
  currency: string
): Promise<{ success: boolean; escrowId?: string; error?: string }> {
  const supabase = await createClient();

  // Validate amount
  if (amount < DEFAULT_ESCROW_CONFIG.minEscrowAmount) {
    return { success: false, error: 'Amount below minimum escrow amount' };
  }
  if (amount > DEFAULT_ESCROW_CONFIG.maxEscrowAmount) {
    return { success: false, error: 'Amount exceeds maximum escrow amount' };
  }
  if (!DEFAULT_ESCROW_CONFIG.supportedCurrencies.includes(currency)) {
    return { success: false, error: 'Currency not supported for escrow' };
  }

  try {
    const platformFee = amount * (DEFAULT_ESCROW_CONFIG.platformFeePercent / 100);
    const sellerAmount = amount - platformFee;

    const { data, error } = await supabase
      .from('escrow_transactions')
      .insert({
        listing_id: listingId,
        buyer_id: buyerId,
        seller_id: sellerId,
        amount,
        currency,
        platform_fee: platformFee,
        seller_amount: sellerAmount,
        status: 'pending',
        release_conditions: {
          buyer_confirmed: false,
          seller_shipped: false,
          days_since_funded: 0,
        },
        created_at: new Date().toISOString(),
      })
      .select('id')
      .single();

    if (error) throw error;

    return { success: true, escrowId: data.id };
  } catch (error) {
    console.error('Escrow creation failed:', error);
    return { success: false, error: 'Failed to create escrow transaction' };
  }
}

/**
 * Fund escrow (buyer pays)
 */
export async function fundEscrow(
  escrowId: string,
  paymentMethod: string,
  paymentReference: string
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient();

  try {
    const { error } = await supabase
      .from('escrow_transactions')
      .update({
        status: 'funded',
        payment_method: paymentMethod,
        payment_reference: paymentReference,
        funded_at: new Date().toISOString(),
        release_conditions: {
          buyer_confirmed: false,
          seller_shipped: false,
          days_since_funded: 0,
        },
      })
      .eq('id', escrowId)
      .eq('status', 'pending');

    if (error) throw error;

    // Notify seller
    const { data: escrow } = await supabase
      .from('escrow_transactions')
      .select('seller_id, listing_id, amount, currency')
      .eq('id', escrowId)
      .single();

    if (escrow) {
      await notifyUser(escrow.seller_id, {
        type: 'escrow_funded',
        title: 'Escrow Funded',
        body: `Buyer has funded escrow for your listing. Amount: ${escrow.amount} ${escrow.currency}`,
        data: { escrow_id: escrowId },
      });
    }

    return { success: true };
  } catch (error) {
    console.error('Escrow funding failed:', error);
    return { success: false, error: 'Failed to fund escrow' };
  }
}

/**
 * Release escrow to seller
 */
export async function releaseEscrow(
  escrowId: string,
  releasedBy: 'buyer' | 'seller' | 'admin' | 'auto',
  adminId?: string
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient();

  try {
    const { data: escrow } = await supabase
      .from('escrow_transactions')
      .select('*')
      .eq('id', escrowId)
      .single();

    if (!escrow) {
      return { success: false, error: 'Escrow not found' };
    }

    if (escrow.status !== 'funded') {
      return { success: false, error: 'Escrow not in funded state' };
    }

    // Check permissions
    if (releasedBy === 'buyer' && escrow.buyer_id !== adminId) {
      return { success: false, error: 'Unauthorized' };
    }
    if (releasedBy === 'seller' && escrow.seller_id !== adminId) {
      return { success: false, error: 'Unauthorized' };
    }
    if (releasedBy === 'admin') {
      const { data: adminProfile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', adminId)
        .single();
      if (!adminProfile || adminProfile.role !== 'admin') {
        return { success: false, error: 'Unauthorized' };
      }
    }

    // Update escrow
    const { error } = await supabase
      .from('escrow_transactions')
      .update({
        status: 'released',
        released_at: new Date().toISOString(),
        release_conditions: {
          ...escrow.release_conditions,
          buyer_confirmed: true,
        },
      })
      .eq('id', escrowId);

    if (error) throw error;

    // Notify parties
    await notifyUser(escrow.buyer_id, {
      type: 'escrow_released',
      title: 'Escrow Released',
      body: `Funds have been released to the seller.`,
      data: { escrow_id: escrowId },
    });

    await notifyUser(escrow.seller_id, {
      type: 'escrow_released',
      title: 'Funds Received',
      body: `Escrow funds (${escrow.seller_amount} ${escrow.currency}) have been released to you.`,
      data: { escrow_id: escrowId },
    });

    return { success: true };
  } catch (error) {
    console.error('Escrow release failed:', error);
    return { success: false, error: 'Failed to release escrow' };
  }
}

/**
 * Dispute escrow
 */
export async function disputeEscrow(
  escrowId: string,
  userId: string,
  reason: string
): Promise<{ success: boolean; error?: string }> {
  const supabase = await createClient();

  try {
    const { data: escrow } = await supabase
      .from('escrow_transactions')
      .select('*')
      .eq('id', escrowId)
      .single();

    if (!escrow) {
      return { success: false, error: 'Escrow not found' };
    }

    if (escrow.status !== 'funded') {
      return { success: false, error: 'Can only dispute funded escrow' };
    }

    // Check if user is part of transaction
    if (escrow.buyer_id !== userId && escrow.seller_id !== userId) {
      return { success: false, error: 'Unauthorized' };
    }

    // Check dispute window
    const fundedAt = new Date(escrow.funded_at);
    const disputeDeadline = new Date(fundedAt.getTime() + DEFAULT_ESCROW_CONFIG.disputeWindowDays * 24 * 60 * 60 * 1000);
    if (new Date() > disputeDeadline) {
      return { success: false, error: 'Dispute window has expired' };
    }

    const { error } = await supabase
      .from('escrow_transactions')
      .update({
        status: 'disputed',
        dispute_reason: reason,
      })
      .eq('id', escrowId);

    if (error) throw error;

    // Notify other party and admins
    const otherPartyId = escrow.buyer_id === userId ? escrow.seller_id : escrow.buyer_id;
    await notifyUser(otherPartyId, {
      type: 'escrow_disputed',
      title: 'Escrow Disputed',
      body: `The other party has opened a dispute. Reason: ${reason}`,
      data: { escrow_id: escrowId },
    });

    await notifyAdminsOfDispute(escrowId, userId, reason);

    return { success: true };
  } catch (error) {
    console.error('Escrow dispute failed:', error);
    return { success: false, error: 'Failed to dispute escrow' };
  }
}

/**
 * Helper functions
 */
function getFieldValue(obj: any, field: string): any {
  switch (field) {
    case 'metadata':
      return obj.metadata;
    case 'photos':
      return obj.photos;
    default:
      return obj[field];
  }
}

function evaluateCondition(fieldValue: any, condition: any): boolean {
  if (fieldValue === null || fieldValue === undefined) return false;

  const value = condition.value;
  const fieldStr = String(fieldValue).toLowerCase();
  const valueStr = String(value).toLowerCase();

  switch (condition.operator) {
    case 'contains':
      return fieldStr.includes(valueStr);
    case 'regex':
      try {
        const regex = new RegExp(value, condition.caseSensitive ? '' : 'i');
        return regex.test(String(fieldValue));
      } catch {
        return false;
      }
    case 'lt':
      return Number(fieldValue) < Number(value);
    case 'gt':
      return Number(fieldValue) > Number(value);
    case 'eq':
      return fieldStr === valueStr;
    case 'not_eq':
      return fieldStr !== valueStr;
    default:
      return false;
  }
}

async function notifyAdminsOfNewVerification(verificationId: string) {
  const supabase = await createClient();
  const { data: admins } = await supabase
    .from('profiles')
    .select('id')
    .eq('role', 'admin');

  if (admins) {
    const notifications = admins.map(admin => ({
      user_id: admin.id,
      type: 'verification_submitted',
      title: 'New Verification Request',
      body: `A new verification request has been submitted.`,
      data: { verification_id: verificationId },
      created_at: new Date().toISOString(),
    }));

    await supabase.from('notifications').insert(notifications);
  }
}

async function notifyUserOfVerificationDecision(verificationId: string, decision: string, reason?: string) {
  const supabase = await createClient();
  const { data: verification } = await supabase
    .from('verification_requests')
    .select('user_id, type')
    .eq('id', verificationId)
    .single();

  if (verification) {
    await supabase.from('notifications').insert({
      user_id: verification.user_id,
      type: 'verification_decision',
      title: decision === 'approved' ? 'Verification Approved' : 'Verification Rejected',
      body: decision === 'approved'
        ? `Your ${verification.type} verification has been approved.`
        : `Your ${verification.type} verification was rejected. Reason: ${reason || 'Not specified'}`,
      data: { verification_id: verificationId },
      created_at: new Date().toISOString(),
    });
  }
}

async function notifyAdminsOfFlaggedListing(listingId: string, rules: string[]) {
  const supabase = await createClient();
  const { data: admins } = await supabase
    .from('profiles')
    .select('id')
    .eq('role', 'admin');

  if (admins) {
    const notifications = admins.map(admin => ({
      user_id: admin.id,
      type: 'listing_flagged',
      title: 'Listing Flagged by Auto-Moderation',
      body: `Listing has been flagged by rules: ${rules.join(', ')}`,
      data: { listing_id: listingId, rules },
      created_at: new Date().toISOString(),
    }));

    await supabase.from('notifications').insert(notifications);
  }
}

async function notifyUser(userId: string, notification: any) {
  const supabase = await createClient();
  await supabase.from('notifications').insert({
    user_id: userId,
    ...notification,
    created_at: new Date().toISOString(),
  });
}

async function notifyAdminsOfDispute(escrowId: string, userId: string, reason: string) {
  const supabase = await createClient();
  const { data: admins } = await supabase
    .from('profiles')
    .select('id')
    .eq('role', 'admin');

  if (admins) {
    const notifications = admins.map(admin => ({
      user_id: admin.id,
      type: 'escrow_dispute',
      title: 'Escrow Dispute Opened',
      body: `User ${userId} opened a dispute for escrow ${escrowId}. Reason: ${reason}`,
      data: { escrow_id: escrowId, user_id: userId, reason },
      created_at: new Date().toISOString(),
    }));

    await supabase.from('notifications').insert(notifications);
  }
}