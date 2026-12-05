import { verifyToken } from '../lib/jwt';

export interface AuthUser {
  id: string;
  email: string;
  role: 'admin' | 'author' | 'editor' | 'reader';
}

function extractToken(req: Request): string | null {
  const auth = req.headers.get('authorization');
  if (auth && auth.startsWith('Bearer ')) {
    const token = auth.slice(7).trim();
    if (token) return token;
  }

  const cookieHeader = req.headers.get('cookie');
  if (cookieHeader) {
    const match = cookieHeader
      .split(';')
      .map((part) => part.trim())
      .find((part) => part.startsWith('authToken='));
    if (match) {
      return decodeURIComponent(match.slice('authToken='.length));
    }
  }

  return null;
}

export function authMiddleware(req: Request): AuthUser | null {
  const token = extractToken(req);
  if (!token) return null;

  try {
    const decoded = verifyToken(token) as any;
    if (!decoded || !decoded.id) return null;
    return {
      id: String(decoded.id),
      email: String(decoded.email || ''),
      role: decoded.role || 'author',
    };
  } catch {
    return null;
  }
}

export function hasRole(user: AuthUser | null, allowedRoles: string[]): boolean {
  if (!user) return false;
  return allowedRoles.includes(user.role);
}
