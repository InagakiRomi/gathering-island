import { registerAs } from '@nestjs/config';
import type { JwtModuleOptions } from '@nestjs/jwt';

/** 取得並驗證密鑰 */
function getSecret(key: string): string {
  const secret = process.env[key];

  if (!secret?.trim()) {
    throw new Error(`${key}不可為空`);
  }

  return secret;
}

/** 取得並驗證有效期限（秒） */
function getExpiresIn(key: string, defaultValue: number): number {
  const seconds = Number(process.env[key] ?? defaultValue);

  if (!Number.isSafeInteger(seconds) || seconds <= 0) {
    throw new Error(`${key}必須為正整數秒數`);
  }

  return seconds;
}

export const jwtConfig = registerAs('jwt', () => {
  const accessSecret = getSecret('JWT_ACCESS_SECRET');
  const refreshSecret = getSecret('JWT_REFRESH_SECRET');

  // 檢查兩組密鑰是否相同
  if (accessSecret === refreshSecret) {
    throw new Error('Access Token與Refresh Token密鑰不可相同');
  }

  const algorithm = 'HS256' as const;

  // Access Token設定
  const access = {
    secret: accessSecret,
    signOptions: {
      expiresIn: getExpiresIn('JWT_ACCESS_EXPIRES_IN', 15 * 60),
      algorithm,
    },
    verifyOptions: {
      algorithms: [algorithm],
      ignoreExpiration: false,
    },
  } satisfies JwtModuleOptions;

  // Refresh Token設定
  const refresh = {
    secret: refreshSecret,
    signOptions: {
      expiresIn: getExpiresIn('JWT_REFRESH_EXPIRES_IN', 7 * 24 * 60 * 60),
      algorithm,
    },
    verifyOptions: {
      algorithms: [algorithm],
      ignoreExpiration: false,
    },
  } satisfies JwtModuleOptions;

  return {
    access,
    refresh,
  };
});
