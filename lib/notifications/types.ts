// ─── Shared ───────────────────────────────────────────────────────────────────

export interface UserRef {
    id: string;
    name: string;
    email: string;
}

// ─── Admin Events ─────────────────────────────────────────────────────────────

export interface AdminNewRegistrationEvent {
    type: "admin_new_registration";
    user: UserRef;
    phone?: string;
    country?: string;
    timestamp: Date;
}

export interface AdminKycSubmittedEvent {
    type: "admin_kyc_submitted";
    user: UserRef;
    timestamp: Date;
}

export interface AdminDepositSubmittedEvent {
    type: "admin_deposit_submitted";
    user: UserRef;
    amountUsd: number;
    paymentMethod: "crypto" | "etransfer";
    asset?: string;
    network?: string;
    referenceId?: string;
    txHash?: string;
    timestamp: Date;
}

export interface AdminWithdrawalSubmittedEvent {
    type: "admin_withdrawal_submitted";
    user: UserRef;
    amountUsd: number;
    referenceId: string;
    timestamp: Date;
}

// ─── User Events ──────────────────────────────────────────────────────────────

export interface UserKycApprovedEvent {
    type: "user_kyc_approved";
    user: UserRef;
}

export interface UserKycDeniedEvent {
    type: "user_kyc_denied";
    user: UserRef;
    reason?: string;
}

export interface UserDepositConfirmedEvent {
    type: "user_deposit_confirmed";
    user: UserRef;
    amountUsd: number;
    balanceUsd?: number;
}

export interface UserDepositRejectedEvent {
    type: "user_deposit_rejected";
    user: UserRef;
    amountUsd: number;
}

export interface UserWithdrawalSubmittedEvent {
    type: "user_withdrawal_submitted";
    user: UserRef;
    amountUsd: number;
    referenceId: string;
}

export interface UserWithdrawalApprovedEvent {
    type: "user_withdrawal_approved";
    user: UserRef;
    amountUsd: number;
}

export interface UserWithdrawalRejectedEvent {
    type: "user_withdrawal_rejected";
    user: UserRef;
    amountUsd: number;
    reason?: string;
}

export interface UserWithdrawalCompletedEvent {
    type: "user_withdrawal_completed";
    user: UserRef;
    amountUsd: number;
}

export interface UserProfitAlertEvent {
    type: "user_profit_alert";
    user: UserRef;
    currentValue: number;
    investedCapital: number;
    gainUsd: number;
    gainPct: number;
}

export interface UserAccountSuspendedEvent {
    type: "user_account_suspended";
    user: UserRef;
    reason?: string;
}

export interface UserAccountRestoredEvent {
    type: "user_account_restored";
    user: UserRef;
}

export interface UserAccountDeletedEvent {
    type: "user_account_deleted";
    user: UserRef;
}

export interface UserOtpEvent {
    type: "user_otp";
    user: { email: string; name?: string | null };
    code: string;
}

// ─── Union ────────────────────────────────────────────────────────────────────

export type NotificationEvent =
    | AdminNewRegistrationEvent
    | AdminKycSubmittedEvent
    | AdminDepositSubmittedEvent
    | AdminWithdrawalSubmittedEvent
    | UserKycApprovedEvent
    | UserKycDeniedEvent
    | UserDepositConfirmedEvent
    | UserDepositRejectedEvent
    | UserWithdrawalSubmittedEvent
    | UserWithdrawalApprovedEvent
    | UserWithdrawalRejectedEvent
    | UserWithdrawalCompletedEvent
    | UserProfitAlertEvent
    | UserAccountSuspendedEvent
    | UserAccountRestoredEvent
    | UserAccountDeletedEvent
    | UserOtpEvent;

export type NotificationEventType = NotificationEvent["type"];

// ─── Template output ──────────────────────────────────────────────────────────

export interface RenderedEmail {
    subject: string;
    html: string;
    text: string;
}
