import jwt from 'jsonwebtoken';

const getAccessSecret = () =>
  process.env.JWT_ACCESS_SECRET || process.env.JWT_SECRET || 'mern_ecom_jwt_secret_key_2026_secure';

const getRefreshSecret = () =>
  process.env.JWT_REFRESH_SECRET || 'mern_ecom_jwt_refresh_key_2026_secure';

export const generateTokensAndSetCookies = (res, userId) => {
  const accessToken = jwt.sign(
    { userId },
    getAccessSecret(),
    { expiresIn: '30d' }
  );

  const refreshToken = jwt.sign(
    { userId },
    getRefreshSecret(),
    { expiresIn: '30d' }
  );

  // Set Access Token Cookie
  if (res && typeof res.cookie === 'function') {
    res.cookie('accessToken', accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
      maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
    });

    // Set Refresh Token Cookie
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
      maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
    });
  }

  return { accessToken, refreshToken };
};