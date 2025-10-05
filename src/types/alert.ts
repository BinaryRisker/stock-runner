// Alert system types

export type AlertType = 'PRICE_ABOVE' | 'PRICE_BELOW' | 'CHANGE_PERCENT';

export interface Alert {
  id: string;
  userId: string;
  symbol: string;
  market: string;
  type: AlertType;
  condition: number;
  message?: string;
  isActive: boolean;
  isTriggered: boolean;
  triggeredAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateAlertInput {
  symbol: string;
  market: string;
  type: AlertType;
  condition: number;
  message?: string;
}

export interface AlertCheckResult {
  alert: Alert;
  triggered: boolean;
  currentValue: number;
}
