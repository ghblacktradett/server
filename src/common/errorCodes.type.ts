import { SimpleException } from './result.type';

export const ERROR_CODES: Record<string, SimpleException> = {
  DATABASE_ERROR: {
    code: 'DATABASE_ERROR',
    message: 'Error accessing in db',
    statusCode: 500
  },
  VALIDATION_ERROR: {
    code: 'VALIDATION_ERROR',
    message: 'Invalid params',
    statusCode: 400
  },
  PROFILE_NOT_FOUND: {
    code: 'PROFILE_NOT_FOUND',
    message: 'Mortgage profile not found',
    statusCode: 404
  },
  CALCULATION_NOT_READY: {
    code: 'CALCULATION_NOT_READY',
    message: 'Mortgage calculation is precessing',
    statusCode: 409
  },
  WORKER_ERROR: {
    code: 'WORKER_ERROR',
    message: 'Mortgage worker failed',
    statusCode: 500
  },
  CACHE_ERROR: {
    code: 'CACHE_ERROR',
    message: 'Redis cache failed',
    statusCode: 500
  },
  TRANSACTION_ERROR: {
    code: 'TRANSACTION_ERROR',
    message: 'Db transaction failed',
    statusCode: 500
  }
};
