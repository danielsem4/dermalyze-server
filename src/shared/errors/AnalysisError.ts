import { AppError } from './AppError';

export class AnalysisError extends AppError {
  public readonly service: string;

  constructor(message: string, service: 'claude' | 'google-vision' | 'parsing') {
    super(message, 503);
    this.service = service;
    Object.setPrototypeOf(this, AnalysisError.prototype);
  }
}
