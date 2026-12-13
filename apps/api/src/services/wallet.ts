import crypto from 'node:crypto';
import { memoryStore, WalletRecord, LedgerEntryRecord } from './store';
import { AuditService } from './audit';

export class WalletService {
  /**
   * Get or create organisation wallet (PAY-01)
   */
  static getOrCreateWallet(organisationId: string): WalletRecord {
    let wallet = memoryStore.wallets.get(organisationId);
    if (!wallet) {
      const walletId = crypto.randomUUID();
      wallet = {
        id: walletId,
        organisationId,
        balanceCredits: 0,
        balanceCurrencyPaise: 0,
        hasFreeGrant: false,
        status: 'ACTIVE',
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      memoryStore.wallets.set(organisationId, wallet);
      memoryStore.ledgerEntries.set(walletId, []);

      AuditService.log({
        actorType: 'SYSTEM',
        action: 'WALLET_CREATED',
        entity: 'Wallet',
        entityId: walletId,
        afterJson: { organisationId },
      });
    }
    return wallet;
  }

  /**
   * Issue free lead credit grant upon initial studio approval (PAY-06, Acceptance Test T9)
   * Guaranteed: exactly one grant per business, non-withdrawable.
   */
  static grantFreeCredit(params: {
    organisationId: string;
    amountCredits?: number;
    description?: string;
  }): { wallet: WalletRecord; entry: LedgerEntryRecord; granted: boolean } {
    const { organisationId, amountCredits = 1, description = 'First Free Lead Grant upon Studio Approval' } = params;
    const wallet = this.getOrCreateWallet(organisationId);

    // One free grant per business rule
    if (wallet.hasFreeGrant) {
      return {
        wallet,
        entry: (memoryStore.ledgerEntries.get(wallet.id) || [])[0],
        granted: false,
      };
    }

    const newCredits = wallet.balanceCredits + amountCredits;
    const entryId = crypto.randomUUID();
    const ledgerEntry: LedgerEntryRecord = {
      id: entryId,
      walletId: wallet.id,
      type: 'CREDIT',
      amountCredits,
      amountCurrencyPaise: 0,
      category: 'FREE_GRANT',
      description,
      balanceAfterCredits: newCredits,
      balanceAfterPaise: wallet.balanceCurrencyPaise,
      createdAt: new Date(),
    };

    wallet.balanceCredits = newCredits;
    wallet.hasFreeGrant = true;
    wallet.updatedAt = new Date();

    const entries = memoryStore.ledgerEntries.get(wallet.id) || [];
    entries.push(ledgerEntry);
    memoryStore.ledgerEntries.set(wallet.id, entries);

    AuditService.log({
      actorType: 'SYSTEM',
      action: 'WALLET_FREE_CREDIT_GRANTED',
      entity: 'Wallet',
      entityId: wallet.id,
      afterJson: { credits: amountCredits, newBalance: newCredits },
    });

    return { wallet, entry: ledgerEntry, granted: true };
  }

  /**
   * Top up wallet credits/funds (PAY-01, PAY-05)
   */
  static topUp(params: {
    organisationId: string;
    amountPaise: number;
    amountCredits: number;
    referenceId?: string;
  }): LedgerEntryRecord {
    const { organisationId, amountPaise, amountCredits, referenceId } = params;
    const wallet = this.getOrCreateWallet(organisationId);

    const newCredits = wallet.balanceCredits + amountCredits;
    const newPaise = wallet.balanceCurrencyPaise + amountPaise;

    const entryId = crypto.randomUUID();
    const entry: LedgerEntryRecord = {
      id: entryId,
      walletId: wallet.id,
      type: 'CREDIT',
      amountCredits,
      amountCurrencyPaise: amountPaise,
      category: 'TOP_UP',
      description: `Wallet top-up (+${amountCredits} lead credits)`,
      referenceId,
      balanceAfterCredits: newCredits,
      balanceAfterPaise: newPaise,
      createdAt: new Date(),
    };

    wallet.balanceCredits = newCredits;
    wallet.balanceCurrencyPaise = newPaise;
    wallet.updatedAt = new Date();

    const entries = memoryStore.ledgerEntries.get(wallet.id) || [];
    entries.push(entry);
    memoryStore.ledgerEntries.set(wallet.id, entries);

    AuditService.log({
      actorType: 'SYSTEM',
      action: 'WALLET_TOPUP_COMPLETED',
      entity: 'Wallet',
      entityId: wallet.id,
      afterJson: { newCredits, newPaise, referenceId },
    });

    return entry;
  }

  /**
   * Get wallet balance and double-entry transaction history
   */
  static getWalletDetails(organisationId: string) {
    const wallet = this.getOrCreateWallet(organisationId);
    const ledger = memoryStore.ledgerEntries.get(wallet.id) || [];
    return {
      wallet,
      ledger: [...ledger].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()),
    };
  }
}
