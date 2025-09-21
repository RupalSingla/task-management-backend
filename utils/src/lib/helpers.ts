import { PaginationOptions, PaginatedResponse } from '@task-management/models';

export function createPaginationOptions(page?: number, limit?: number): PaginationOptions {
  const normalizedPage = Math.max(1, page || 1);
  const normalizedLimit = Math.min(100, Math.max(1, limit || 10));
  
  return {
    page: normalizedPage,
    limit: normalizedLimit,
    skip: (normalizedPage - 1) * normalizedLimit,
  };
}

export function createPaginatedResponse<T>(
  data: T[],
  total: number,
  options: PaginationOptions,
): PaginatedResponse<T> {
  return {
    data,
    total,
    page: options.page,
    limit: options.limit,
    totalPages: Math.ceil(total / options.limit),
  };
}

export function calculateCompletionTime(createdAt: Date, completedAt: Date): number {
  const diffInMs = completedAt.getTime() - createdAt.getTime();
  return Math.round(diffInMs / (1000 * 60 * 60)); // Convert to hours
}

export function generateSlug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '') // Remove special characters
    .replace(/[\s_-]+/g, '-') // Replace spaces and underscores with hyphens
    .replace(/^-+|-+$/g, ''); // Remove leading/trailing hyphens
}

export function sanitizeEmail(email: string): string {
  return email.toLowerCase().trim();
}

export function isValidObjectId(id: string): boolean {
  return /^[0-9a-fA-F]{24}$/.test(id);
}
